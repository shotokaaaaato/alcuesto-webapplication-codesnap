import { NextResponse } from 'next/server';
import { checkConnection, getSelectionInfo, getDesignData } from '@/lib/figma';

export const GET = async () => {
  try {
    const status = await checkConnection();
    if (!status.connected) {
      return NextResponse.json(
        { error: 'Figma MCPに接続できません。Figmaデスクトップを確認してください。' },
        { status: 400 }
      );
    }

    const [selection, designData] = await Promise.all([
      getSelectionInfo(),
      getDesignData(),
    ]);

    if (!designData) {
      return NextResponse.json(
        { error: 'デザインデータを取得できませんでした。Figmaでフレームを選択してください。' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      frameName: selection?.frameName || '選択中の要素',
      fileName: selection?.fileName || null,
      pageName: selection?.pageName || null,
      nodeType: selection?.nodeType || null,
      nodeSize: selection?.nodeSize || null,
      designData: designData.code,
      variables: JSON.stringify(designData.variables, null, 2),
      screenshot: designData.screenshot || null,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Figmaデータ取得中にエラーが発生しました';
    return NextResponse.json({ error: message }, { status: 500 });
  }
};
