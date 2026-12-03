import { esc, safeUrl, prettyUrl, paragraphs, dateRange, skillList, filled, contactLinks, head, credit, initials } from './util.js';

// Template "Hai cột": cột trái chứa ảnh, liên hệ, kỹ năng; cột phải là nội dung chính.
export function renderSidebar(data, { avatarSrc, siteName, siteUrl }) {
  const { basics, accent } = data;
  const contacts = contactLinks(basics, data.links);
  const skills = skillList(data.skills);
  const exp = filled(data.experience, 'role');
  const projects = filled(data.projects, 'name');
  const edu = filled(data.education, 'school');

  const css = `
:root{--ink:#1d2125;--muted:#5f6670;--line:#e3e6ea;--side:#f3f4f2;--accent:${accent}}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);font:15.5px/1.65 "Be Vietnam Pro",system-ui,sans-serif;background:#fff}
a{color:var(--accent)}
.page{display:grid;grid-template-columns:300px 1fr;min-height:100vh}
aside{background:var(--side);padding:56px 32px;border-right:1px solid var(--line)}
.avatar{width:132px;height:132px;border-radius:12px;object-fit:cover;display:block;margin-bottom:24px}
.mono{width:132px;height:132px;border-radius:12px;background:var(--accent);color:#fff;display:grid;place-items:center;font-size:2.6rem;font-weight:600;margin-bottom:24px}
aside h1{font-size:1.55rem;line-height:1.25;margin:0}
.role{margin:6px 0 0;color:var(--muted)}
.loc{margin:2px 0 0;color:var(--muted);font-size:.9rem}
aside h2{font-size:.75rem;text-transform:uppercase;letter-spacing:.12em;color:var(--muted);margin:36px 0 12px}
.contacts{list-style:none;padding:0;margin:0;font-size:.9rem;word-break:break-word}
.contacts li{margin-bottom:6px}
.skills{list-style:none;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:6px}
.skills li{background:#fff;border:1px solid var(--line);border-radius:999px;padding:2px 11px;font-size:.85rem}
main{padding:56px 56px 40px;max-width:820px}
main h2{font-size:1.15rem;margin:0 0 18px;display:flex;align-items:center;gap:10px}
main h2::before{content:"";width:18px;height:3px;background:var(--accent);border-radius:2px}
main section+section{margin-top:44px}
.summary{font-size:1.05rem;color:#30363c}
.summary p{margin:0 0 1em}
.item{padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid var(--line)}
.item:last-child{border-bottom:0}
.top{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
.item h3{font-size:1.02rem;margin:0}
.when{color:var(--muted);font-size:.88rem;white-space:nowrap}
.org{color:var(--muted);margin:2px 0 8px}
.item p{margin:0 0 .5em}
.projects{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px}
.card{border:1px solid var(--line);border-radius:10px;padding:18px}
.card h3{font-size:1rem;margin:0 0 6px}
.card p{margin:0 0 .5em;font-size:.93rem;color:#3a4047}
.card a{font-size:.88rem}
.credit{margin-top:56px;font-size:.8rem;color:var(--muted)}
@media (max-width:820px){
 .page{grid-template-columns:1fr}
 aside{border-right:0;border-bottom:1px solid var(--line);padding:40px 24px}
 main{padding:40px 24px}
}`;

  return `${head(data, { fonts: 'family=Be+Vietnam+Pro:wght@400;500;600;700', css })}
<body>
<div class="page">
<aside>
${avatarSrc ? `<img class="avatar" src="${esc(avatarSrc)}" alt="${esc(basics.name)}">` : `<div class="mono" aria-hidden="true">${esc(initials(basics.name))}</div>`}
<h1>${esc(basics.name || 'Tên của bạn')}</h1>
${basics.title ? `<p class="role">${esc(basics.title)}</p>` : ''}
${basics.location ? `<p class="loc">${esc(basics.location)}</p>` : ''}
${contacts.length ? `<h2>Liên hệ</h2><ul class="contacts">${contacts.map((c) => `<li><a href="${esc(c.href)}">${esc(c.label)}</a></li>`).join('')}</ul>` : ''}
${skills.length ? `<h2>Kỹ năng</h2><ul class="skills">${skills.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}
</aside>
<main>
${basics.summary ? `<section><h2>Giới thiệu</h2><div class="summary">${paragraphs(basics.summary)}</div></section>` : ''}

${exp.length ? `<section><h2>Kinh nghiệm</h2>
${exp.map((e) => `<div class="item"><div class="top"><h3>${esc(e.role)}</h3><span class="when">${dateRange(e.start, e.end)}</span></div>
${e.org ? `<p class="org">${esc(e.org)}</p>` : ''}${paragraphs(e.desc)}</div>`).join('')}
</section>` : ''}

${projects.length ? `<section><h2>Dự án</h2><div class="projects">
${projects.map((p) => `<div class="card"><h3>${esc(p.name)}</h3>${paragraphs(p.desc)}
${safeUrl(p.url) ? `<a href="${esc(safeUrl(p.url))}">${esc(prettyUrl(p.url))}</a>` : ''}</div>`).join('')}
</div></section>` : ''}

${edu.length ? `<section><h2>Học vấn</h2>
${edu.map((e) => `<div class="item"><div class="top"><h3>${esc(e.school)}</h3><span class="when">${dateRange(e.start, e.end)}</span></div>
${e.degree ? `<p class="org">${esc(e.degree)}</p>` : ''}</div>`).join('')}
</section>` : ''}
${credit(data, siteName, siteUrl)}
</main>
</div>
</body>
</html>`;
}
