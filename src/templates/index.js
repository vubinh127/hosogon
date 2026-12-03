import { renderMinimal } from './minimal.js';
import { renderSidebar } from './sidebar.js';
import { renderBold } from './bold.js';
import { SITE_NAME, SITE_URL } from '../config.js';

export const TEMPLATES = [
  { id: 'toi-gian', name: 'Tối giản', note: 'Một cột, dễ đọc. Hợp viết lách, giáo dục, văn phòng.', render: renderMinimal },
  { id: 'hai-cot', name: 'Hai cột', note: 'Thông tin liên hệ luôn ở bên trái. Gần giống CV.', render: renderSidebar },
  { id: 'noi-bat', name: 'Nổi bật', note: 'Tên lớn, dự án lên đầu. Hợp designer, lập trình viên.', render: renderBold },
];

export const ACCENTS = [
  { value: '#2f5d50', name: 'Xanh rêu' },
  { value: '#b4532a', name: 'Gạch' },
  { value: '#2b4c7e', name: 'Xanh đậm' },
  { value: '#7a4b8c', name: 'Mận' },
  { value: '#3a3a3a', name: 'Than' },
];

export function renderPortfolio(data, avatarSrc) {
  const tpl = TEMPLATES.find((t) => t.id === data.template) || TEMPLATES[0];
  return tpl.render(data, { avatarSrc, siteName: SITE_NAME, siteUrl: SITE_URL });
}
