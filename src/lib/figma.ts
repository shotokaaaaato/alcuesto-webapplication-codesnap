const FIGMA_MCP_URL = process.env.FIGMA_MCP_URL || 'http://127.0.0.1:3845/mcp';

export interface FigmaConnectionStatus {
  connected: boolean;
  selectedFrame: string | null;
  fileName: string | null;
  pageName: string | null;
  nodeType: string | null;
  nodeSize: { width: number; height: number } | null;
  availableTools: string[];
  error: string | null;
}

export interface FigmaDesignData {
  code: string;
  variables: Record<string, unknown>;
  screenshot: string | null; // base64 PNG
}

interface McpContent {
  type: string;
  text?: string;
}

interface McpResponse {
  jsonrpc: string;
  id: number;
  result?: {
    content?: McpContent[];
    tools?: { name: string }[];
  };
  error?: {
    code: number;
    message: string;
  };
}

let sessionId: string | null = null;

const mcpFetch = async (body: Record<string, unknown>): Promise<McpResponse> => {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'application/json, text/event-stream',
  };
  if (sessionId) {
    headers['Mcp-Session-Id'] = sessionId;
  }

  const response = await fetch(FIGMA_MCP_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });

  // Capture session ID from response headers
  const newSessionId = response.headers.get('Mcp-Session-Id');
  if (newSessionId) {
    sessionId = newSessionId;
  }

  const contentType = response.headers.get('content-type') || '';

  // Handle SSE responses
  if (contentType.includes('text/event-stream')) {
    const text = await response.text();
    const lines = text.split('\n');
    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6).trim();
        if (data) {
          return JSON.parse(data);
        }
      }
    }
    throw new Error('SSEレスポンスにデータがありません');
  }

  if (!response.ok) {
    throw new Error(`MCP request failed: ${response.status}`);
  }

  return response.json();
};

const ensureInitialized = async (): Promise<void> => {
  if (sessionId) return;

  await mcpFetch({
    jsonrpc: '2.0',
    id: 0,
    method: 'initialize',
    params: {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'codesnap', version: '1.0.0' },
    },
  });

  // Send initialized notification
  await fetch(FIGMA_MCP_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(sessionId ? { 'Mcp-Session-Id': sessionId } : {}),
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    }),
  });
};

const emptyStatus = (error: string): FigmaConnectionStatus => ({
  connected: false,
  selectedFrame: null,
  fileName: null,
  pageName: null,
  nodeType: null,
  nodeSize: null,
  availableTools: [],
  error,
});

export const checkConnection = async (): Promise<FigmaConnectionStatus> => {
  try {
    await ensureInitialized();

    const result = await mcpFetch({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list',
      params: {},
    });

    if (result.error) {
      sessionId = null;
      return emptyStatus('Figmaデスクトップを起動してDev ModeのMCPをONにしてください');
    }

    const toolNames = result.result?.tools?.map((t) => t.name) || [];

    return {
      connected: true,
      selectedFrame: null,
      fileName: null,
      pageName: null,
      nodeType: null,
      nodeSize: null,
      availableTools: toolNames,
      error: null,
    };
  } catch {
    sessionId = null;
    return emptyStatus('Figmaデスクトップを起動してDev ModeのMCPをONにしてください');
  }
};

export interface FigmaSelectionInfo {
  frameName: string;
  fileName: string | null;
  pageName: string | null;
  nodeType: string | null;
  nodeSize: { width: number; height: number } | null;
  figmaUrl: string | null;
}

// Helper: extract text from MCP tool call result
// Returns null if error/rate-limited, the text content otherwise
const extractText = (result: McpResponse): string | null => {
  if (result.error) return null;
  const content = result.result?.content;
  if (!content || content.length === 0) return null;

  // Check for isError flag (rate limit etc.)
  const isError = (result.result as Record<string, unknown>)?.isError;
  if (isError) return null;

  const textContent = content.find((c) => c.type === 'text');
  if (!textContent?.text) return null;

  // Check for known error messages in text
  if (textContent.text.includes('Rate limit exceeded')) return null;

  return textContent.text;
};

export const getSelectionInfo = async (): Promise<FigmaSelectionInfo | null> => {
  try {
    await ensureInitialized();

    // Use only get_design_context (1 call) to minimize rate limit usage
    const result = await mcpFetch({
      jsonrpc: '2.0',
      id: 10,
      method: 'tools/call',
      params: { name: 'get_design_context', arguments: {} },
    });

    const text = extractText(result);
    if (!text) return null;

    let fileName: string | null = null;
    let pageName: string | null = null;
    let frameName: string | null = null;
    let nodeType: string | null = null;
    let nodeSize: { width: number; height: number } | null = null;
    let figmaUrl: string | null = null;

    // Try JSON parse
    try {
      const ctx = JSON.parse(text);
      const sel = ctx.selection?.[0] || ctx.selectedNode || ctx.currentNode || ctx;
      frameName = sel.name || sel.nodeName || null;
      nodeType = sel.type || sel.nodeType || null;
      if (sel.width && sel.height) {
        nodeSize = { width: Math.round(parseFloat(sel.width)), height: Math.round(parseFloat(sel.height)) };
      } else if (sel.absoluteBoundingBox || sel.size) {
        const box = sel.absoluteBoundingBox || sel.size;
        nodeSize = { width: Math.round(parseFloat(box.width)), height: Math.round(parseFloat(box.height)) };
      }
      fileName = ctx.fileName || ctx.file?.name || null;
      pageName = ctx.pageName || ctx.currentPage?.name || null;
      figmaUrl = ctx.figmaUrl || ctx.url || sel.figmaUrl || null;
    } catch {
      // Fallback: regex extraction from plain text
      const nameMatch = text.match(/"name"\s*:\s*"([^"]+)"/);
      if (nameMatch) frameName = nameMatch[1];
      const typeMatch = text.match(/"type"\s*:\s*"([^"]+)"/);
      if (typeMatch) nodeType = typeMatch[1];
      const wMatch = text.match(/"width"\s*:\s*([\d.]+)/);
      const hMatch = text.match(/"height"\s*:\s*([\d.]+)/);
      if (wMatch && hMatch) {
        nodeSize = { width: Math.round(parseFloat(wMatch[1])), height: Math.round(parseFloat(hMatch[1])) };
      }
      const urlMatch = text.match(/https:\/\/www\.figma\.com\/[^\s"]+/);
      if (urlMatch) figmaUrl = urlMatch[0];
      const fnMatch = text.match(/(?:fileName)\s*:\s*"([^"]+)"/);
      if (fnMatch) fileName = fnMatch[1];
      const pgMatch = text.match(/(?:pageName|currentPage)\s*:\s*"([^"]+)"/);
      if (pgMatch) pageName = pgMatch[1];
    }

    if (!frameName && !fileName) return null;

    return {
      frameName: frameName || '選択中の要素',
      fileName,
      pageName,
      nodeType,
      nodeSize,
      figmaUrl,
    };
  } catch {
    return null;
  }
};

export const getDesignData = async (): Promise<FigmaDesignData | null> => {
  try {
    await ensureInitialized();

    const [codeResult, varResult, screenshotResult] = await Promise.all([
      mcpFetch({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'get_code', arguments: {} },
      }),
      mcpFetch({
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: { name: 'get_variable_defs', arguments: {} },
      }).catch(() => null),
      mcpFetch({
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: { name: 'get_screenshot', arguments: {} },
      }).catch(() => null),
    ]);

    if (codeResult.error) return null;

    const codeContent = codeResult.result?.content?.find((c) => c.type === 'text');
    if (!codeContent?.text) return null;

    let variables: Record<string, unknown> = {};
    if (varResult && !varResult.error) {
      const varContent = varResult.result?.content?.find((c) => c.type === 'text');
      if (varContent?.text) {
        try {
          variables = JSON.parse(varContent.text);
        } catch {
          variables = { raw: varContent.text };
        }
      }
    }

    // Extract screenshot (base64 image from MCP)
    let screenshot: string | null = null;
    if (screenshotResult && !screenshotResult.error) {
      const imgContent = screenshotResult.result?.content?.find(
        (c) => c.type === 'image'
      ) as { type: string; data?: string; mimeType?: string } | undefined;
      if (imgContent?.data) {
        screenshot = imgContent.data; // base64 string
      } else {
        // Some MCP versions return screenshot as text with base64
        const textContent = screenshotResult.result?.content?.find((c) => c.type === 'text');
        if (textContent?.text?.startsWith('data:image')) {
          screenshot = textContent.text.replace(/^data:image\/\w+;base64,/, '');
        }
      }
    }

    return {
      code: codeContent.text,
      variables,
      screenshot,
    };
  } catch {
    return null;
  }
};
