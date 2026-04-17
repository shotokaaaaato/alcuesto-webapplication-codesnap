import { NextRequest } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { CSS_RULES_PROMPT } from '@/lib/prompt';
import { CODE_EXAMPLES } from '@/lib/examples';

export const maxDuration = 120;

export const POST = async (request: NextRequest) => {
  try {
    const body = await request.json();
    const {
      sectionName,
      sectionMemo,
      additionalInstructions,
      referenceUrl,
      useExamples,
      figmaDesignData,
      figmaVariables,
      figmaScreenshot,
    }: {
      sectionName?: string;
      sectionMemo?: string;
      additionalInstructions?: string;
      referenceUrl?: string;
      useExamples: boolean;
      figmaDesignData?: string;
      figmaVariables?: string;
      figmaScreenshot?: string;
    } = body;

    if (!figmaDesignData) {
      return new Response(
        JSON.stringify({ error: 'Figmaデータがありません。セクションカードの「Figmaフレームを取得」を先に押してください。' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const systemPrompt = useExamples
      ? `${CSS_RULES_PROMPT}\n\n${CODE_EXAMPLES}`
      : CSS_RULES_PROMPT;

    let textPrompt = '';

    if (sectionName) {
      textPrompt += `添付画像はFigmaデザインの「${sectionName}」セクションのスクリーンショットです。\n`;
      textPrompt += `この画像を忠実にHTML/CSSで再現してください。テキスト・色・レイアウト・サイズを正確に再現すること。\n`;
      textPrompt += `<section>要素として出力してください（完全なHTMLドキュメントではなく、セクションフラグメント）。\n`;
    } else {
      textPrompt += `添付画像はFigmaデザインのスクリーンショットです。この画像を忠実にHTML/CSSで再現してください。\n`;
    }

    if (sectionMemo) {
      textPrompt += `\n## セクションメモ\n${sectionMemo}\n`;
    }

    if (additionalInstructions) {
      textPrompt += `\n## 追加指示\n${additionalInstructions}\n`;
    }

    if (referenceUrl) {
      textPrompt += `\n## 参考URL\n${referenceUrl}\nこのサイトのデザイン・動きを参考にしてください。\n`;
    }

    textPrompt += `
## Figma構造データ（参考）
${figmaDesignData}

## Variables（カラー・フォント等）
${figmaVariables || '{}'}

## 重要
- 画像に表示されているテキスト・色・配置を正確に再現すること
- テキストを創作しないこと。画像に見えるテキストをそのまま使うこと
- 画像パスは img/ フォルダ参照にすること

## 出力形式（JSON）
{
  "html": "${sectionName ? `<section>要素のHTMLフラグメント（<section class=\\"${(sectionName || '').toLowerCase().replace(/[^a-z0-9]/g, '_')}\\">で始まる）` : 'index.htmlの完全な内容'}",
  "css": "このセクションのCSSのみ",
  "js": "このセクションのJSのみ（不要なら空文字）"
}
JSON以外のテキストは出力しないこと。コードブロックで囲まないこと。JSONのみ出力。`;

    // Build message content: image (if available) + text
    const userContent: Anthropic.MessageCreateParams['messages'][0]['content'] = [];

    if (figmaScreenshot) {
      userContent.push({
        type: 'image',
        source: {
          type: 'base64',
          media_type: 'image/png',
          data: figmaScreenshot,
        },
      });
    }

    userContent.push({ type: 'text', text: textPrompt });

    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const messageStream = anthropic.messages.stream({
            model: 'claude-sonnet-4-6',
            max_tokens: 16000,
            system: systemPrompt,
            messages: [{ role: 'user', content: userContent }],
          });

          let fullText = '';
          let charCount = 0;

          messageStream.on('text', (text) => {
            fullText += text;
            charCount += text.length;
            if (charCount >= 200) {
              controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'progress', chars: fullText.length })}\n\n`));
              charCount = 0;
            }
          });

          await messageStream.finalMessage();

          const jsonMatch = fullText.match(/\{[\s\S]*\}/);
          if (!jsonMatch) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', message: 'JSONの解析に失敗しました' })}\n\n`));
            controller.close();
            return;
          }

          const parsed = JSON.parse(jsonMatch[0]);
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'done', code: parsed })}\n\n`));
          controller.close();
        } catch (error) {
          const message = error instanceof Error ? error.message : 'コード生成中にエラーが発生しました';
          controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'error', message })}\n\n`));
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'コード生成中にエラーが発生しました';
    return new Response(
      JSON.stringify({ error: message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
