export const CODE_EXAMPLES = `
## 自社過去案件のコーディング規約（この書き方に合わせること）

### HTML基本構造
- section > {セクション名}_inner > コンテンツの3層構造
- innerにmax-widthを持たせてセンタリング
- picture + source media でSP/PC画像切り替え

### class命名規則
snake_case: {セクション名}_{要素名}
例: kv_inner, kv_title, about_container, faq_item, cta_btn
状態: .is-active, .is-open, .is-show
表示切替: .sp（SPのみ）, .pc（PCのみ）

### コンテンツ幅ラッパー
\`\`\`css
.{section}_inner {
  width: 90%;
  max-width: 1200px;
  margin: 0 auto;
}
\`\`\`

### KVセクション例（smiletakara参考）
\`\`\`html
<section class="hero_section" id="hero">
  <div class="hero_wrap">
    <div class="hero_copy">
      <span class="hero_copy_txt">キャッチコピー</span>
    </div>
    <div class="hero_slide">
      <div class="hero_slide_inner swiper" id="hero-slider">
        <div class="swiper-wrapper">
          <div class="hero_slide_item swiper-slide">
            <picture class="hero_slide_fig">
              <source srcset="img/hero-sp.webp" media="(max-width: 768px)">
              <img src="img/hero-pc.webp" alt="" width="1920" height="1080" loading="eager">
            </picture>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>
\`\`\`

### セクション一般例（smiletakara / kaitori参考）
\`\`\`html
<section class="work_section" id="work">
  <div class="work_section_inner">
    <div class="work_section_text">
      <h2 class="work_section_title">見出し</h2>
      <p class="work_section_txt">説明テキスト</p>
    </div>
    <div class="work_section_media">
      <figure class="work_section_fig">
        <picture>
          <source srcset="img/work-sp.webp" media="(max-width: 768px)">
          <img src="img/work-pc.webp" alt="" loading="lazy" decoding="async">
        </picture>
      </figure>
    </div>
  </div>
</section>
\`\`\`

### カード型リスト例（kaitori参考）
\`\`\`html
<section class="service_section">
  <div class="service_section_inner">
    <h2 class="service_section_title">SERVICE</h2>
    <h3 class="service_section_subtitle">サービス内容</h3>
    <div class="service_section_cards">
      <div class="service_card">
        <div class="service_card_badge">
          <img src="img/number01.png" alt="01">
        </div>
        <h3 class="service_card_title">カードタイトル</h3>
        <div class="service_card_img">
          <img src="img/service01.webp" alt="">
        </div>
        <p class="service_card_text">説明テキスト</p>
      </div>
    </div>
  </div>
</section>
\`\`\`

### CTAセクション例（smiletakara参考）
\`\`\`html
<section class="cta_section" id="cta">
  <div class="cta_inner">
    <h2 class="cta_title">お問い合わせ</h2>
    <p class="cta_lead">お気軽にご相談ください</p>
    <div class="cta_btns">
      <a href="tel:0000000000" class="cta_btn cta_btn_tel">
        <span class="cta_btn_icon">TEL</span>
        <span class="cta_btn_num">000-0000-0000</span>
      </a>
      <a href="contact/" class="cta_btn cta_btn_mail">お問い合わせフォーム</a>
    </div>
  </div>
</section>
\`\`\`

### FAQセクション例
\`\`\`html
<section class="faq_section" id="faq">
  <div class="faq_section_inner">
    <h2 class="faq_section_title">FAQ</h2>
    <div class="faq_list">
      <div class="faq_item">
        <button class="faq_question">質問テキスト</button>
        <div class="faq_answer">
          <p class="faq_answer_text">回答テキスト</p>
        </div>
      </div>
    </div>
  </div>
</section>
\`\`\`

### ヘッダー例（smiletakara参考）
\`\`\`html
<header class="header" id="header">
  <a href="index.html" class="header_logo">
    <img src="img/logo.svg" alt="サイト名">
  </a>
  <div class="header_fixed">
    <div class="header_fixed_inner">
      <nav class="header_nav">
        <ul class="header_nav_list">
          <li class="header_nav_item"><a href="#about">About</a></li>
          <li class="header_nav_item"><a href="#work">Work</a></li>
          <li class="header_nav_item"><a href="#contact">Contact</a></li>
        </ul>
      </nav>
      <div class="header_side">
        <a href="contact/" class="header_side_btn">お問い合わせ</a>
      </div>
      <button class="header_hamburger" id="js-hamburger" aria-label="メニュー">
        <span></span><span></span><span></span>
      </button>
    </div>
  </div>
</header>
\`\`\`

### フッター例（masuda-theater参考）
\`\`\`html
<footer class="footer">
  <div class="footer_inner">
    <div class="footer_logo">
      <img src="img/logo.svg" alt="サイト名">
    </div>
    <address class="footer_address">
      〒000-0000 住所テキスト
    </address>
    <nav class="footer_nav">
      <ul class="footer_nav_list">
        <li><a href="#about">About</a></li>
        <li><a href="#work">Work</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
    <div class="footer_sns">
      <a href="#" aria-label="Instagram"><img src="img/icon-instagram.svg" alt=""></a>
    </div>
    <small class="footer_copyright">&copy; 2026 サイト名</small>
  </div>
</footer>
\`\`\`

### CSS基本設定（全案件共通パターン）
\`\`\`css
html {
  scroll-behavior: smooth;
}
body {
  font-family: "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Hiragino Sans", sans-serif;
  font-size: clamp(1.4rem, 1.2rem + 0.5vw, 1.6rem);
  line-height: 1.8;
  letter-spacing: 0.05em;
  color: #333;
}
img {
  width: 100%;
  height: auto;
  display: block;
}
a {
  text-decoration: none;
  color: inherit;
  transition: opacity 0.3s;
}
a:hover { opacity: 0.7; }

/* SP/PC切替 */
.sp { display: block; }
.pc { display: none; }
@media screen and (min-width: 960px) {
  .sp { display: none; }
  .pc { display: block; }
}

/* コンテンツ幅 */
.inner {
  width: 90%;
  max-width: 1200px;
  margin: 0 auto;
}
\`\`\`

### レスポンシブ
- SP: max-width: 959px
- PC: min-width: 960px
- SP/PC画像切替: picture + source media="(max-width: 768px)"
- コンテナ: max-width: 1200px; margin: 0 auto;

### 使用ライブラリ
- Swiper 11.x（スライダー）
- GSAP 3.12.5 + ScrollTrigger（アニメーション）
- Google Fonts: Noto Sans JP
`;
