import JSZip from 'jszip';
import { renderPortfolio } from '../templates/index.js';
import { slugify } from './data.js';
import { SITE_NAME, SITE_URL } from '../config.js';

const AVATAR_FILE = 'anh-dai-dien.jpg';

function readme(name) {
  return `PORTFOLIO CỦA ${name.toUpperCase()}
Tạo bằng ${SITE_NAME} (${SITE_URL})

Trong thư mục này có:
- index.html        Trang portfolio. Mở bằng trình duyệt để xem.
- ${AVATAR_FILE}  Ảnh đại diện (nếu bạn có tải lên).
- ho-so.json        Bản nháp. Muốn sửa lại, vào ${SITE_URL}/tao/ và bấm "Mở bản nháp".

ĐƯA LÊN MẠNG VỚI TÊN MIỀN RIÊNG
1. Mua tên miền và gói hosting (gói rẻ nhất là đủ cho portfolio).
2. Đăng nhập trình quản lý hosting (cPanel / DirectAdmin), mở File Manager.
3. Vào thư mục public_html, tải lên toàn bộ file trong thư mục này.
4. Đợi tên miền nhận (thường vài phút đến vài giờ), rồi mở tên miền để kiểm tra.

Hướng dẫn chi tiết có hình: ${SITE_URL}/huong-dan/dua-portfolio-len-mang/
`;
}

export async function downloadZip(draft) {
  const hasAvatar = draft.basics.avatar.startsWith('data:image/');
  const html = renderPortfolio(draft, hasAvatar ? AVATAR_FILE : '');

  const zip = new JSZip();
  zip.file('index.html', html);
  if (hasAvatar) zip.file(AVATAR_FILE, draft.basics.avatar.split(',')[1], { base64: true });
  zip.file('ho-so.json', JSON.stringify({ ...draft, isSample: false }, null, 2));
  zip.file('DOC-TRUOC.txt', readme(draft.basics.name || 'bạn'));

  const blob = await zip.generateAsync({ type: 'blob' });
  saveBlob(blob, `portfolio-${slugify(draft.basics.name)}.zip`);
}

export function downloadDraft(draft) {
  const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
  saveBlob(blob, `ban-nhap-${slugify(draft.basics.name)}.json`);
}

function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
