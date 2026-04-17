import { NextResponse } from 'next/server';

const FIGMA_MCP_URL = process.env.FIGMA_MCP_URL || 'http://127.0.0.1:3845/mcp';

let debugSessionId: string | null = null;

const rawMcpFetch = async (body: Record<string, unknown>): Promise<unknown> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream',
  };
  if (debugSessionId) {
    headers['Mcp-Session-Id'] = debugSessionId;
  }

  const response = await fetch(FIGMA_MCP_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  const newSessionId = response.headers.get('Mcp-Session-Id');
  if (newSessionId) {
    debugSessionId = newSessionId;
  }

  const contentType = response.headers.get('content-type') || '';

  if (contentType.includes('text/event-stream')) {
    const text = await response.text();
    return { _sse: true, raw: text };
  }

  return response.json();
};

export const GET = async () => {
  try {
    // Step 1: Initialize
    const initResult = await rawMcpFetch({
      jsonrpc: '2.0',
      id: 0,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'codesnap-debug', version: '1.0.0' },
      },
    });

    // Send initialized notification
    await fetch(FIGMA_MCP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(debugSessionId ? { 'Mcp-Session-Id': debugSessionId } : {}),
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'notifications/initialized',
      }),
    });

    // Step 2: Call each tool and capture raw responses
    const [metadataResult, contextResult, codeResult] = await Promise.all([
      rawMcpFetch({
        jsonrpc: '2.0',
        id: 10,
        method: 'tools/call',
        params: { name: 'get_metadata', arguments: {} },
      }).catch((e: Error) => ({ _error: e.message })),
      rawMcpFetch({
        jsonrpc: '2.0',
        id: 11,
        method: 'tools/call',
        params: { name: 'get_design_context', arguments: {} },
      }).catch((e: Error) => ({ _error: e.message })),
      rawMcpFetch({
        jsonrpc: '2.0',
        id: 12,
        method: 'tools/call',
        params: { name: 'get_code', arguments: {} },
      }).catch((e: Error) => ({ _error: e.message })),
    ]);

    // Reset session for next call
    debugSessionId = null;

    return NextResponse.json({
      initResult,
      metadataResult,
      contextResult,
      codeResult,
    }, { status: 200 });
  } catch (error) {
    debugSessionId = null;
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 });
  }
};
