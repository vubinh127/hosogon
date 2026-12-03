// Tiện ích dùng chung cho các template. Mọi dữ liệu người dùng nhập
// đều phải đi qua esc() hoặc safeUrl() trước khi chèn vào HTML.

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Chỉ cho phép http(s), mailto, tel. Thiếu giao thức thì tự thêm https://
export function safeUrl(raw) {
  const url = String(raw ?? '').trim();
  if (!url) return '';
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return ''; // javascript:, data:, ...
  return 'https://' + url.replace(/^\/+/, '');
}

// Hiển thị link gọn: bỏ https://, www. và dấu / cuối
export function prettyUrl(raw) {
  return String(raw ?? '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/$/, '');
}

// Đoạn văn: mỗi dòng trống tách một đoạn, xuống dòng đơn giữ nguyên
export function paragraphs(text) {
  return String(text ?? '')
    .trim()
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('');
}

export function dateRange(start, end) {
  const s = String(start ?? '').trim();
  const e = String(end ?? '').trim();
  if (s && e) return `${esc(s)} – ${esc(e)}`;
  return esc(s || e);
}

export function skillList(skills) {
  return String(skills ?? '')
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function filled(list, key) {
  return (list || []).filter((item) => String(item?.[key] ?? '').trim());
}

export function initials(name) {
  const parts = String(name ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  const last = parts[parts.length - 1][0];
  return (parts.length > 1 ? parts[0][0] + last : last).toUpperCase();
}

export function contactLinks(basics, links) {
  const out = [];
  if (basics.email) out.push({ label: basics.email, href: 'mailto:' + basics.email.trim() });
  if (basics.phone) out.push({ label: basics.phone, href: 'tel:' + basics.phone.replace(/[^\d+]/g, '') });
  for (const l of filled(links, 'url')) {
    const href = safeUrl(l.url);
    if (href) out.push({ label: l.label?.trim() || prettyUrl(l.url), href });
  }
  return out;
}

export function head(data, { fonts, css }) {
  const b = data.basics;
  const title = b.name ? `${b.name}${b.title ? ' – ' + b.title : ''}` : 'Portfolio';
  const desc = String(b.summary || b.title || '').replace(/\s+/g, ' ').slice(0, 160);
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="profile">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?${fonts}&display=swap" rel="stylesheet">
<style>${css}</style>
</head>`;
}

export function credit(data, siteName, siteUrl) {
  if (!data.showCredit) return '';
  return `<p class="credit">Trang này được tạo bằng <a href="${esc(siteUrl)}">${esc(siteName)}</a></p>`;
}
