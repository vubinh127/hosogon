import { esc, safeUrl, prettyUrl, paragraphs, dateRange, skillList, filled, contactLinks, head, credit } from './util.js';

// Template "Nổi bật": tên cỡ lớn, dự án đặt lên đầu. Hợp với designer, dev làm sản phẩm.
export function renderBold(data, { avatarSrc, siteName, siteUrl }) {
  const { basics, accent } = data;
  const contacts = contactLinks(basics, data.links);
  const skills = skillList(data.skills);
  const exp = filled(data.experience, 'role');
  const projects = filled(data.projects, 'name');
  const edu = filled(data.education, 'school');

  const css = `
:root{--ink:#141414;--muted:#6a6a6a;--line:#e6e6e6;--accent:${accent}}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);font:16px/1.6 "Be Vietnam Pro",system-ui,sans-serif;background:#fff}
a{color:inherit}
.wrap{max-width:1040px;margin:0 auto;padding:0 28px}
.hero{padding:88px 0 64px;border-bottom:1px solid var(--line)}
.hero-row{display:flex;justify-content:space-between;align-items:flex-start;gap:32px}
.kicker{font-size:.95rem;color:var(--accent);font-weight:600;margin:0 0 14px}
h1{font-size:clamp(2.6rem,7vw,5rem);line-height:1;letter-spacing:-.035em;margin:0;font-weight:700}
.avatar{width:120px;height:120px;border-radius:50%;object-fit:cover;flex:none}
.summary{max-width:640px;font-size:1.15rem;color:#333;margin-top:28px}
.summary p{margin:0 0 1em}
.contacts{list-style:none;padding:0;margin:28px 0 0;display:flex;flex-wrap:wrap;gap:10px}
.contacts a{display:inline-block;border:1.5px solid var(--ink);border-radius:999px;padding:6px 16px;font-size:.9rem;text-decoration:none;font-weight:500}
.contacts a:hover{background:var(--ink);color:#fff}
section{padding:56px 0;border-bottom:1px solid var(--line)}
section:last-of-type{border-bottom:0}
h2{font-size:.85rem;text-transform:uppercase;letter-spacing:.12em;margin:0 0 28px;color:var(--muted);font-weight:600}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:20px}
.proj{background:#f6f6f4;border-radius:14px;padding:28px;display:flex;flex-direction:column;border-top:4px solid var(--accent)}
.proj h3{font-size:1.35rem;margin:0 0 4px;letter-spacing:-.01em}
.proj .yr{color:var(--muted);font-size:.85rem;margin-bottom:10px}
.proj p{margin:0 0 .6em;color:#333}
.proj a{margin-top:auto;padding-top:8px;font-weight:600;font-size:.92rem;color:var(--accent)}
.rows .row{display:grid;grid-template-columns:200px 1fr;gap:24px;padding:18px 0;border-top:1px solid var(--line)}
.rows .row:first-child{border-top:0;padding-top:0}
.when{color:var(--muted);font-size:.92rem}
.row h3{font-size:1.1rem;margin:0}
.org{color:var(--muted);margin:2px 0 8px}
.row p{margin:0 0 .5em}
.skills{font-size:1.25rem;line-height:1.7;margin:0;max-width:820px}
.skills span+span::before{content:" · ";color:var(--accent)}
.credit{padding:32px 0 48px;font-size:.8rem;color:var(--muted)}
@media (max-width:720px){
 .hero{padding-top:56px}
 .hero-row{flex-direction:column-reverse}
 .avatar{width:88px;height:88px}
 .grid{grid-template-columns:1fr}
 .rows .row{grid-template-columns:1fr;gap:4px}
}`;

  return `${head(data, { fonts: 'family=Be+Vietnam+Pro:wght@400;500;600;700', css })}
<body>
<div class="wrap">
<header class="hero">
<div class="hero-row">
<div>
${basics.title ? `<p class="kicker">${esc(basics.title)}${basics.location ? ' · ' + esc(basics.location) : ''}</p>` : ''}
<h1>${esc(basics.name || 'Tên của bạn')}</h1>
</div>
${avatarSrc ? `<img class="avatar" src="${esc(avatarSrc)}" alt="${esc(basics.name)}">` : ''}
</div>
${basics.summary ? `<div class="summary">${paragraphs(basics.summary)}</div>` : ''}
${contacts.length ? `<ul class="contacts">${contacts.map((c) => `<li><a href="${esc(c.href)}">${esc(c.label)}</a></li>`).join('')}</ul>` : ''}
</header>

${projects.length ? `<section><h2>Dự án tiêu biểu</h2><div class="grid">
${projects.map((p) => `<article class="proj"><h3>${esc(p.name)}</h3>${p.year ? `<div class="yr">${esc(p.year)}</div>` : ''}${paragraphs(p.desc)}
${safeUrl(p.url) ? `<a href="${esc(safeUrl(p.url))}">${esc(prettyUrl(p.url))} →</a>` : ''}</article>`).join('')}
</div></section>` : ''}

${exp.length ? `<section><h2>Kinh nghiệm</h2><div class="rows">
${exp.map((e) => `<div class="row"><div class="when">${dateRange(e.start, e.end)}</div><div>
<h3>${esc(e.role)}</h3>${e.org ? `<p class="org">${esc(e.org)}</p>` : ''}${paragraphs(e.desc)}</div></div>`).join('')}
</div></section>` : ''}

${skills.length ? `<section><h2>Kỹ năng</h2><p class="skills">${skills.map((s) => `<span>${esc(s)}</span>`).join('')}</p></section>` : ''}

${edu.length ? `<section><h2>Học vấn</h2><div class="rows">
${edu.map((e) => `<div class="row"><div class="when">${dateRange(e.start, e.end)}</div><div>
<h3>${esc(e.school)}</h3>${e.degree ? `<p class="org">${esc(e.degree)}</p>` : ''}</div></div>`).join('')}
</div></section>` : ''}
${data.showCredit ? `<footer>${credit(data, siteName, siteUrl)}</footer>` : ''}
</div>
</body>
</html>`;
}
