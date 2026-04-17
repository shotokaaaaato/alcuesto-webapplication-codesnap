import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile } from 'fs/promises';
import { join } from 'path';

const ENV_PATH = join(process.cwd(), '.env.local');

const readEnvFile = async (): Promise<Record<string, string>> => {
  try {
    const content = await readFile(ENV_PATH, 'utf-8');
    const env: Record<string, string> = {};
    for (const line of content.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIndex = trimmed.indexOf('=');
      if (eqIndex === -1) continue;
      const key = trimmed.slice(0, eqIndex).trim();
      const value = trimmed.slice(eqIndex + 1).trim();
      env[key] = value;
    }
    return env;
  } catch {
    return {};
  }
};

const writeEnvFile = async (env: Record<string, string>): Promise<void> => {
  const lines = Object.entries(env).map(([key, value]) => `${key}=${value}`);
  await writeFile(ENV_PATH, lines.join('\n') + '\n', 'utf-8');
};

// GET: Check if API key is set (return masked version)
export const GET = async () => {
  const env = await readEnvFile();
  const key = env.ANTHROPIC_API_KEY || '';

  if (!key) {
    return NextResponse.json({ hasKey: false, maskedKey: null });
  }

  // Mask the key: show first 7 chars + last 4 chars
  const masked = key.length > 15
    ? `${key.slice(0, 7)}...${key.slice(-4)}`
    : '***設定済み***';

  return NextResponse.json({ hasKey: true, maskedKey: masked });
};

// POST: Save API key
export const POST = async (request: NextRequest) => {
  try {
    const { apiKey } = await request.json();

    if (!apiKey || typeof apiKey !== 'string') {
      return NextResponse.json({ error: 'APIキーが必要です' }, { status: 400 });
    }

    if (!apiKey.startsWith('sk-ant-')) {
      return NextResponse.json({ error: 'Anthropic APIキーは sk-ant- で始まります' }, { status: 400 });
    }

    // Validate the key by making a test request
    try {
      const testRes = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-6',
          max_tokens: 1,
          messages: [{ role: 'user', content: 'hi' }],
        }),
      });

      if (testRes.status === 401) {
        return NextResponse.json({ error: 'APIキーが無効です。正しいキーを入力してください。' }, { status: 400 });
      }
      // 200 or 429 (rate limit) means the key is valid
    } catch {
      // Network error - save anyway, user can test later
    }

    // Save to .env.local
    const env = await readEnvFile();
    env.ANTHROPIC_API_KEY = apiKey;
    if (!env.FIGMA_MCP_URL) {
      env.FIGMA_MCP_URL = 'http://127.0.0.1:3845/mcp';
    }
    await writeEnvFile(env);

    // Update process.env so it takes effect immediately
    process.env.ANTHROPIC_API_KEY = apiKey;

    const masked = `${apiKey.slice(0, 7)}...${apiKey.slice(-4)}`;

    return NextResponse.json({ success: true, maskedKey: masked });
  } catch (error) {
    const message = error instanceof Error ? error.message : '保存に失敗しました';
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
