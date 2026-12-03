import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const SITE_NAME = 'Hồ sơ gọn';

// Các trang của site. Thêm bài viết mới thì thêm một dòng ở đây
// (sitemap.xml được sinh tự động từ danh sách này, trừ trang trong NO_SITEMAP).
const pages = {
  main: 'index.html',
  tao: 'tao/index.html',
  huongDan: 'huong-dan/index.html',
  canGi: 'huong-dan/portfolio-can-nhung-gi/index.html',
  gioiThieuBanThan: 'huong-dan/viet-gioi-thieu-ban-than/index.html',
  sinhVien: 'huong-dan/portfolio-cho-sinh-vien/index.html',
  lapTrinh: 'huong-dan/portfolio-lap-trinh-vien/index.html',
  lenMang: 'huong-dan/dua-portfolio-len-mang/index.html',
  gioiThieu: 'gioi-thieu/index.html',
  baoMat: 'chinh-sach-bao-mat/index.html',
  ungHo: 'ung-ho/index.html',
  notFound: '404.html',
};
const NO_SITEMAP = new Set(['notFound']);

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

// Ghép header/footer dùng chung: viết <!-- @include header --> trong file HTML.
function includePartials() {
  const include = (html) =>
    html.replace(/<!--\s*@include\s+([\w-]+)\s*-->/g, (_, name) =>
      include(readFileSync(resolve(root, 'partials', `${name}.html`), 'utf8'))
    );
  return { name: 'include-partials', transformIndexHtml: { order: 'pre', handler: include } };
}

// Tự thêm thẻ SEO/mạng xã hội, font, manifest và AdSense vào mọi trang,
// dựa trên <title>, meta description và canonical có sẵn trong trang.
// Trang có thể khai báo thêm:
//   <meta name="x-og-image" content="/og/ten-anh.jpg">   ảnh chia sẻ riêng
//   <meta name="x-og-type" content="article">            loại nội dung
function seoHead(siteUrl, { adsClient, gtmId, siteVerification }) {
  return {
    name: 'seo-head',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        html = html.replaceAll('%VITE_SITE_URL%', siteUrl);
        const pick = (re) => (html.match(re) || [])[1] || '';
        const title = pick(/<title>([\s\S]*?)<\/title>/);
        const desc = pick(/<meta name="description" content="([^"]*)"/);
        const url = pick(/<link rel="canonical" href="([^"]*)"/);
        const image = siteUrl + (pick(/<meta name="x-og-image" content="([^"]*)"/) || '/og/default.jpg');
        const type = pick(/<meta name="x-og-type" content="([^"]*)"/) || 'website';
        html = html.replace(/\s*<meta name="x-og-(image|type)"[^>]*>/g, '');

        // Google Tag Manager: đoạn mã chính thức, đặt càng cao trong <head> càng tốt.
        // Chỉ chèn khi build để không ghi nhận lượt xem lúc dev.
        const useGtm = gtmId && !ctx.server;
        if (useGtm) {
          const id = escAttr(gtmId);
          html = html.replace(
            /<head>/,
            `<head>\n  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${id}');</script>`
          );
          html = html.replace(
            /<body([^>]*)>/,
            `<body$1>\n  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${id}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`
          );
        }

        const tags = [
          siteVerification && `<meta name="google-site-verification" content="${escAttr(siteVerification)}">`,
          `<script>document.documentElement.classList.add('js')</script>`,
          `<meta name="theme-color" content="#2b54e8">`,
          `<link rel="manifest" href="/site.webmanifest">`,
          `<link rel="apple-touch-icon" href="/apple-touch-icon.png">`,
          `<link rel="preconnect" href="https://fonts.googleapis.com">`,
          `<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>`,
          `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap">`,
          `<meta property="og:site_name" content="${SITE_NAME}">`,
          `<meta property="og:locale" content="vi_VN">`,
          `<meta property="og:type" content="${escAttr(type)}">`,
          `<meta property="og:title" content="${title}">`,
          `<meta property="og:description" content="${desc}">`,
          url && `<meta property="og:url" content="${url}">`,
          `<meta property="og:image" content="${escAttr(image)}">`,
          `<meta property="og:image:width" content="1200">`,
          `<meta property="og:image:height" content="630">`,
          `<meta name="twitter:card" content="summary_large_image">`,
          `<meta name="twitter:title" content="${title}">`,
          `<meta name="twitter:description" content="${desc}">`,
          `<meta name="twitter:image" content="${escAttr(image)}">`,
          // Quảng cáo chỉ chèn khi build, không chạy lúc dev trên localhost
          adsClient && !ctx.server &&
            `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${escAttr(adsClient)}" crossorigin="anonymous"></script>`,
        ].filter(Boolean);
        return html.replace('</head>', `  ${tags.join('\n  ')}\n</head>`);
      },
    },
  };
}

// Sinh sitemap.xml và robots.txt theo tên miền trong .env
function seoFiles(siteUrl) {
  return {
    name: 'seo-files',
    apply: 'build',
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      const urls = Object.entries(pages)
        .filter(([k]) => !NO_SITEMAP.has(k))
        .map(([, p]) => '/' + p.replace(/index\.html$/, ''))
        .map((path) => `  <url><loc>${siteUrl}${path}</loc><lastmod>${today}</lastmod></url>`)
        .join('\n');
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, 'VITE_');
  const siteUrl = (env.VITE_SITE_URL || '').replace(/\/+$/, '');
  if (!siteUrl) throw new Error('Thiếu VITE_SITE_URL trong file .env');

  return {
    plugins: [
      react(),
      includePartials(),
      seoHead(siteUrl, {
        adsClient: env.VITE_ADSENSE_CLIENT,
        gtmId: env.VITE_GTM_ID,
        siteVerification: env.VITE_GOOGLE_SITE_VERIFICATION,
      }),
      seoFiles(siteUrl),
    ],
    build: {
      rollupOptions: {
        input: Object.fromEntries(Object.entries(pages).map(([k, p]) => [k, resolve(root, p)])),
      },
    },
  };
});
