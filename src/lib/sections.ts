export interface SectionCode {
  html: string;
  css: string;
  js: string;
}

export interface SectionFigma {
  frameName: string;
  fileName: string | null;
  pageName: string | null;
  nodeType: string | null;
  nodeSize: { width: number; height: number } | null;
  designData: string;
  variables: string;
  screenshot: string | null; // base64 PNG
}

export interface Section {
  id: string;
  name: string;
  memo: string;
  status: 'idle' | 'generating' | 'done' | 'error';
  figma: SectionFigma | null;
  code: SectionCode | null;
  error: string | null;
  progress: number;
}

export const createSection = (name: string = '', memo: string = ''): Section => ({
  id: crypto.randomUUID(),
  name,
  memo,
  status: 'idle',
  figma: null,
  code: null,
  error: null,
  progress: 0,
});

// Combine all sections into a single HTML/CSS/JS bundle
export const combineSections = (sections: Section[]): { html: string; css: string; js: string; reset_css: string } => {
  const doneSections = sections.filter((s) => s.status === 'done' && s.code);

  // Combine CSS
  const allCss = doneSections
    .map((s) => `/* ========== ${s.name} ========== */\n${s.code!.css}`)
    .join('\n\n');

  // Combine JS
  const allJs = doneSections
    .map((s) => s.code!.js)
    .filter(Boolean)
    .join('\n\n');

  // Combine HTML body content (extract content inside <body> or use as-is for section HTML)
  const allBodyHtml = doneSections
    .map((s) => {
      const html = s.code!.html;
      // If section HTML is a full document, extract body content
      const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
      if (bodyMatch) return `  <!-- ${s.name} -->\n${bodyMatch[1].trim()}`;
      // Otherwise treat as section fragment
      return `  <!-- ${s.name} -->\n  ${html}`;
    })
    .join('\n\n');

  const html = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="format-detection" content="telephone=no">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css">
  <link rel="stylesheet" href="css/reset.css">
  <link rel="stylesheet" href="css/style.css">
  <title>サイトタイトル</title>
</head>
<body>
${allBodyHtml}

  <script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js"></script>
  <script src="js/script.js"></script>
</body>
</html>`;

  const meyerReset = `/* Meyer Reset v2.0 */
html,body,div,span,applet,object,iframe,h1,h2,h3,h4,h5,h6,p,blockquote,pre,a,abbr,acronym,address,big,cite,code,del,dfn,em,img,ins,kbd,q,s,samp,small,strike,strong,sub,sup,tt,var,b,u,i,center,dl,dt,dd,ol,ul,li,fieldset,form,label,legend,table,caption,tbody,tfoot,thead,tr,th,td,article,aside,canvas,details,embed,figure,figcaption,footer,header,hgroup,menu,nav,output,ruby,section,summary,time,mark,audio,video{margin:0;padding:0;border:0;font-size:100%;font:inherit;vertical-align:baseline}article,aside,details,figcaption,figure,footer,header,hgroup,menu,nav,section{display:block}body{line-height:1}ol,ul{list-style:none}blockquote,q{quotes:none}blockquote:before,blockquote:after,q:before,q:after{content:'';content:none}table{border-collapse:collapse;border-spacing:0}`;

  return { html, css: allCss, js: allJs, reset_css: meyerReset };
};
