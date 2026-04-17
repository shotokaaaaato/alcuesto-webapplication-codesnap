import JSZip from 'jszip';
import type { GeneratedCode } from './claude';

export const createZip = async (
  code: GeneratedCode,
  projectName: string = 'codesnap-export'
): Promise<Blob> => {
  const zip = new JSZip();
  const folder = zip.folder(projectName);

  if (!folder) {
    throw new Error('ZIPフォルダの作成に失敗しました');
  }

  folder.file('index.html', code.html);

  const cssFolder = folder.folder('css');
  if (cssFolder) {
    cssFolder.file('reset.css', code.reset_css || '');
    cssFolder.file('style.css', code.css);
  }

  if (code.js) {
    const jsFolder = folder.folder('js');
    if (jsFolder) {
      jsFolder.file('script.js', code.js);
    }
  }

  const imgFolder = folder.folder('img');
  if (imgFolder) {
    imgFolder.file('.gitkeep', '');
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  return blob;
};
