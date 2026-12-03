// Cấu trúc dữ liệu hồ sơ, dữ liệu mẫu, và lưu/mở bản nháp.

export const DRAFT_VERSION = 1;
const STORAGE_KEY = 'hosogon:draft:v1';

export const emptyItem = {
  experience: () => ({ role: '', org: '', start: '', end: '', desc: '' }),
  projects: () => ({ name: '', year: '', url: '', desc: '' }),
  education: () => ({ school: '', degree: '', start: '', end: '' }),
  links: () => ({ label: '', url: '' }),
};

export function emptyDraft() {
  return {
    version: DRAFT_VERSION,
    isSample: false,
    template: 'toi-gian',
    accent: '#2f5d50',
    showCredit: true,
    basics: { name: '', title: '', location: '', summary: '', email: '', phone: '', avatar: '' },
    links: [emptyItem.links()],
    skills: '',
    experience: [emptyItem.experience()],
    projects: [emptyItem.projects()],
    education: [emptyItem.education()],
  };
}

export function sampleDraft() {
  return {
    ...emptyDraft(),
    isSample: true,
    basics: {
      name: 'Trần Thu Hà',
      title: 'Thiết kế UI/UX',
      location: 'Đà Nẵng',
      summary:
        'Mình làm thiết kế giao diện được 4 năm, chủ yếu cho ứng dụng đặt lịch và thương mại điện tử nhỏ.\n\nMình thích những sản phẩm mà người lớn tuổi cũng dùng được, nên thường bắt đầu bằng việc ngồi xem người dùng thật thao tác.',
      email: 'thuha.design@example.com',
      phone: '',
      avatar: '',
    },
    links: [
      { label: 'Behance', url: 'behance.net/thuha-example' },
      { label: 'LinkedIn', url: 'linkedin.com/in/thuha-example' },
    ],
    skills: 'Figma, Nghiên cứu người dùng, Wireframe, Design system, Prototype, HTML/CSS cơ bản',
    experience: [
      {
        role: 'UI/UX Designer',
        org: 'Công ty phần mềm (ví dụ)',
        start: '03/2022',
        end: 'nay',
        desc: 'Thiết kế lại luồng đặt lịch khám, giảm số bước từ 7 xuống 4.\nXây bộ thành phần giao diện dùng chung cho 3 ứng dụng.',
      },
      {
        role: 'Thiết kế đồ hoạ',
        org: 'Studio quảng cáo (ví dụ)',
        start: '2020',
        end: '2022',
        desc: 'Làm banner, bộ nhận diện cho khách hàng F&B và bán lẻ.',
      },
    ],
    projects: [
      { name: 'Ứng dụng đặt lịch spa', year: '2024', url: '', desc: 'Thiết kế từ đầu, khoảng 40 màn hình. Thử nghiệm với 12 người dùng trước khi bàn giao.' },
      { name: 'Trang bán hàng nông sản', year: '2023', url: '', desc: 'Làm lại trang sản phẩm và giỏ hàng cho một hợp tác xã, tối ưu cho điện thoại cấu hình thấp.' },
    ],
    education: [{ school: 'Đại học Kiến trúc Đà Nẵng', degree: 'Thiết kế đồ hoạ', start: '2016', end: '2020' }],
  };
}

// Ghép dữ liệu đọc từ file/localStorage vào khung chuẩn, bỏ mọi thứ lạ.
export function normalize(raw) {
  const base = emptyDraft();
  if (!raw || typeof raw !== 'object') return base;
  const str = (v) => (typeof v === 'string' ? v : '');
  const list = (v, make) => {
    if (!Array.isArray(v) || !v.length) return [make()];
    return v.slice(0, 30).map((item) => {
      const tpl = make();
      for (const k of Object.keys(tpl)) tpl[k] = str(item?.[k]);
      return tpl;
    });
  };
  const b = raw.basics || {};
  return {
    ...base,
    isSample: !!raw.isSample,
    template: str(raw.template) || base.template,
    accent: /^#[0-9a-f]{6}$/i.test(raw.accent) ? raw.accent : base.accent,
    showCredit: raw.showCredit !== false,
    basics: Object.fromEntries(Object.keys(base.basics).map((k) => [k, str(b[k])])),
    links: list(raw.links, emptyItem.links),
    skills: str(raw.skills),
    experience: list(raw.experience, emptyItem.experience),
    projects: list(raw.projects, emptyItem.projects),
    education: list(raw.education, emptyItem.education),
  };
}

export function loadLocal() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? normalize(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function saveLocal(draft) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false; // hết dung lượng hoặc trình duyệt chặn
  }
}

export function clearLocal() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* bỏ qua */
  }
}

// "Trần Thu Hà" -> "tran-thu-ha"
export function slugify(text) {
  return (
    String(text || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'portfolio'
  );
}

// Thu nhỏ ảnh và cắt vuông, trả về data URL JPEG để lưu gọn trong nháp.
export function resizeImage(file, size = 480) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Không đọc được ảnh'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('File không phải ảnh hợp lệ'));
      img.onload = () => {
        const side = Math.min(img.width, img.height);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = Math.min(size, side);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
