import { esc, safeUrl, prettyUrl, paragraphs, dateRange, skillList, filled, contactLinks, head, credit } from './util.js';

// Template "Tối giản": một cột, chữ có chân cho tên và tiêu đề mục.
export function renderMinimal(data, { avatarSrc, siteName, siteUrl }) {
  const { basics, accent } = data;
  const contacts = contactLinks(basics, data.links);
  const skills = skillList(data.skills);
  const exp = filled(data.experience, 'role');
  const projects = filled(data.projects, 'name');
  const edu = filled(data.education, 'school');

  const css = `
:root{--ink:#22201c;--muted:#6b665e;--line:#e4dfd6;--bg:#fbfaf7;--accent:${accent}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 "Be Vietnam Pro",system-ui,sans-serif}
a{color:inherit;text-decoration-color:var(--accent);text-underline-offset:3px}
a:hover{color:var(--accent)}
.wrap{max-width:700px;margin:0 auto;padding:72px 24px 48px}
header{display:flex;gap:24px;align-items:center;margin-bottom:40px}
.avatar{width:96px;height:96px;border-radius:50%;object-fit:cover;flex:none}
h1{font:600 2.4rem/1.15 "Lora",Georgia,serif;margin:0;letter-spacing:-.01em}
.role{margin:.35rem 0 0;color:var(--muted);font-size:1.05rem}
.loc{margin:.15rem 0 0;color:var(--muted);font-size:.9rem}
.summary{font-size:1.08rem}
.summary p{margin:0 0 1em}
.contacts{list-style:none;padding:0;margin:24px 0 0;display:flex;flex-wrap:wrap;gap:6px 20px;font-size:.92rem}
section{margin-top:52px}
h2{font:600 .78rem/1 "Be Vietnam Pro",sans-serif;text-transform:uppercase;letter-spacing:.14em;color:var(--accent);margin:0 0 20px;padding-bottom:10px;border-bottom:1px solid var(--line)}
.item{display:grid;grid-template-columns:140px 1fr;gap:4px 24px;margin-bottom:28px}
.when{color:var(--muted);font-size:.88rem;padding-top:3px}
.item h3{font:600 1.08rem/1.35 "Lora",Georgia,serif;margin:0}
.org{color:var(--muted);margin:2px 0 6px}
.item p{margin:0 0 .6em}
.tags{display:flex;flex-wrap:wrap;gap:8px;list-style:none;padding:0;margin:0}
.tags li{border:1px solid var(--line);border-radius:4px;padding:3px 10px;font-size:.9rem;background:#fff}
.plink{font-size:.9rem;color:var(--muted)}
.credit{margin-top:72px;font-size:.8rem;color:var(--muted);text-align:center}
@media (max-width:560px){
 .wrap{padding-top:40px}
 header{flex-direction:column;align-items:flex-start;gap:16px}
 h1{font-size:2rem}
 .item{grid-template-columns:1fr}
}`;

  return `${head(data, { fonts: 'family=Be+Vietnam+Pro:wght@400;500;600&family=Lora:wght@600', css })}
<body>
<main class="wrap">
<header>
${avatarSrc ? `<img class="avatar" src="${esc(avatarSrc)}" alt="${esc(basics.name)}">` : ''}
<div>
<h1>${esc(basics.name || 'Tên của bạn')}</h1>
${basics.title ? `<p class="role">${esc(basics.title)}</p>` : ''}
${basics.location ? `<p class="loc">${esc(basics.location)}</p>` : ''}
</div>
</header>
${basics.summary ? `<div class="summary">${paragraphs(basics.summary)}</div>` : ''}
${contacts.length ? `<ul class="contacts">${contacts.map((c) => `<li><a href="${esc(c.href)}">${esc(c.label)}</a></li>`).join('')}</ul>` : ''}

${exp.length ? `<section><h2>Kinh nghiệm</h2>
${exp.map((e) => `<div class="item"><div class="when">${dateRange(e.start, e.end)}</div><div>
<h3>${esc(e.role)}</h3>${e.org ? `<p class="org">${esc(e.org)}</p>` : ''}${paragraphs(e.desc)}</div></div>`).join('')}
</section>` : ''}

${projects.length ? `<section><h2>Dự án</h2>
${projects.map((p) => `<div class="item"><div class="when">${esc(p.year || '')}</div><div>
<h3>${esc(p.name)}</h3>${paragraphs(p.desc)}
${safeUrl(p.url) ? `<a class="plink" href="${esc(safeUrl(p.url))}">${esc(prettyUrl(p.url))}</a>` : ''}</div></div>`).join('')}
</section>` : ''}

${skills.length ? `<section><h2>Kỹ năng</h2><ul class="tags">${skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></section>` : ''}

${edu.length ? `<section><h2>Học vấn</h2>
${edu.map((e) => `<div class="item"><div class="when">${dateRange(e.start, e.end)}</div><div>
<h3>${esc(e.school)}</h3>${e.degree ? `<p class="org">${esc(e.degree)}</p>` : ''}</div></div>`).join('')}
</section>` : ''}
${credit(data, siteName, siteUrl)}
</main>
</body>
</html>`;
}
