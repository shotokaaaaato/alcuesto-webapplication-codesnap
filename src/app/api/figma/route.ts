import { NextRequest, NextResponse } from 'next/server';
import { checkConnection, getSelectionInfo } from '@/lib/figma';

// GET /api/figma              → 接続確認のみ（レートリミット対象外）
// GET /api/figma?detail=true  → 接続確認 + 選択情報取得（手動時のみ）
export const GET = async (request: NextRequest) => {
  const detail = request.nextUrl.searchParams.get('detail') === 'true';

  try {
    const status = await checkConnection();

    if (status.connected && detail) {
      const selection = await getSelectionInfo();
      if (selection) {
        status.selectedFrame = selection.frameName;
        status.fileName = selection.fileName;
        status.pageName = selection.pageName;
        status.nodeType = selection.nodeType;
        status.nodeSize = selection.nodeSize;
      } else {
        // getSelectionInfo returned null - could be rate limit or no selection
        status.error = 'フレーム情報を取得できませんでした。レートリミットの場合は時間をおいて再試行してください。';
      }
    }

    return NextResponse.json(status);
  } catch {
    return NextResponse.json(
      {
        connected: false,
        selectedFrame: null,
        fileName: null,
        pageName: null,
        nodeType: null,
        nodeSize: null,
        availableTools: [],
        error: 'Figma MCP接続の確認中にエラーが発生しました',
      },
      { status: 500 }
    );
  }
};
