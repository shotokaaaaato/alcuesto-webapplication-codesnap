import Anthropic from '@anthropic-ai/sdk';
import { CSS_RULES_PROMPT } from './prompt';
import { CODE_EXAMPLES } from './examples';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export interface GenerateRequest {
  figmaData: string;
  additionalInstructions?: string;
  referenceUrl?: string;
  useExamples: boolean;
}

export interface GeneratedCode {
  html: string;
  css: string;
  js: string;
  reset_css: string;
}

const buildPrompts = (request: GenerateRequest): { system: string; user: string } => {
  const system = request.useExamples
    ? `${CSS_RULES_PROMPT}\n\n${CODE_EXAMPLES}`
    : CSS_RULES_PROMPT;

  let user = `以下のFigmaデザインをコーディングしてください。\n`;

  if (request.additionalInstructions) {
    user += `\n## 追加指示\n${request.additionalInstructions}\n`;
  }

  if (request.referenceUrl) {
    user += `\n## 参考URL\n${request.referenceUrl}\nこのサイトのデザイン・動きを参考にしてください。\n`;
  }

  user += `
## Figmaデザインデータ
${request.figmaData}

## 出力形式（JSON）
\`\`\`json
{
  "html": "index.htmlの完全な内容",
  "css": "css/style.cssの完全な内容",
  "js": "js/script.jsの内容（必要な場合のみ、不要なら空文字）",
  "reset_css": "Meyer Reset v2.0の内容"
}
\`\`\`
JSON以外のテキストは出力しないこと。コードブロックで囲まないこと。JSONのみ出力。`;

  return { system, user };
};

export const generateCodeStream = (
  request: GenerateRequest
): ReadableStream<Uint8Array> => {
  const { system, user } = buildPrompts(request);
  const encoder = new TextEncoder();

  return new ReadableStream({
    async start(controller) {
      try {
        const stream = anthropic.messages.stream({
          model: 'claude-sonnet-4-6',
          max_tokens: 16000,
          system,
          messages: [{ role: 'user', content: user }],
        });

        let fullText = '';
        let charCount = 0;

        stream.on('text', (text) => {
          fullText += text;
          charCount += text.length;

          // Send progress updates every 200 chars
          if (charCount >= 200) {
            const progressEvent = `data: ${JSON.stringify({ type: 'progress', chars: fullText.length })}\n\n`;
            controller.enqueue(encoder.encode(progressEvent));
            charCount = 0;
          }
        });

        await stream.finalMessage();

        // Parse the completed JSON
        const jsonMatch = fullText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          const errorEvent = `data: ${JSON.stringify({ type: 'error', message: 'JSONの解析に失敗しました' })}\n\n`;
          controller.enqueue(encoder.encode(errorEvent));
          controller.close();
          return;
        }

        const parsed: GeneratedCode = JSON.parse(jsonMatch[0]);
        const doneEvent = `data: ${JSON.stringify({ type: 'done', code: parsed })}\n\n`;
        controller.enqueue(encoder.encode(doneEvent));
        controller.close();
      } catch (error) {
        const message = error instanceof Error ? error.message : 'コード生成中にエラーが発生しました';
        const errorEvent = `data: ${JSON.stringify({ type: 'error', message })}\n\n`;
        controller.enqueue(encoder.encode(errorEvent));
        controller.close();
      }
    },
  });
};

// Non-streaming fallback
export const generateCode = async (request: GenerateRequest): Promise<GeneratedCode> => {
  const { system, user } = buildPrompts(request);

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 16000,
    system,
    messages: [{ role: 'user', content: user }],
  });

  const textContent = message.content.find((c) => c.type === 'text');
  if (!textContent || textContent.type !== 'text') {
    throw new Error('Claude APIからテキスト応答がありませんでした');
  }

  const jsonMatch = textContent.text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('JSONの解析に失敗しました');
  }

  return JSON.parse(jsonMatch[0]);
};
