// Hành vi dùng chung cho mọi trang tĩnh.
import './styles/site.css';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Hiện dần khi cuộn tới
export function initReveal(root = document) {
  const items = root.querySelectorAll('.reveal:not(.in)');
  if (!('IntersectionObserver' in window) || reduceMotion) {
    items.forEach((el) => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  );
  items.forEach((el) => io.observe(el));
}

// Header có viền khi đã cuộn
function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const update = () => header.classList.toggle('scrolled', scrollY > 8);
  update();
  addEventListener('scroll', update, { passive: true });
}

function slug(text) {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Mục lục từ các thẻ h2 của bài viết
function initToc() {
  const slot = document.querySelector('[data-toc]');
  const article = document.querySelector('.article');
  if (!slot || !article) return;
  const heads = [...article.querySelectorAll('h2')];
  if (heads.length < 3) return;
  const used = new Set();
  const items = heads.map((h) => {
    let id = h.id || slug(h.textContent);
    while (used.has(id)) id += '-2';
    used.add(id);
    h.id = id;
    // Bỏ số thứ tự có sẵn trong tiêu đề ("1. Phần mở đầu") vì danh sách đã tự đánh số
    return `<li><a href="#${id}">${h.textContent.replace(/^\d+\.\s*/, '')}</a></li>`;
  });
  slot.outerHTML = `<nav class="toc" aria-label="Mục lục"><strong>Trong bài này</strong><ol>${items.join('')}</ol></nav>`;
}

// Thanh tiến độ đọc
function initProgress() {
  if (!document.querySelector('.article')) return;
  const bar = document.createElement('div');
  bar.className = 'progress';
  document.body.appendChild(bar);
  const update = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  update();
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
}

// Ẩn thẻ của chính bài đang đọc trong mục "Bài hướng dẫn khác"
function markCurrentGuide() {
  document.querySelectorAll('.related .guide-card').forEach((a) => {
    if (a.getAttribute('href') === location.pathname) a.classList.add('current');
  });
}

initHeader();
initToc();
initProgress();
markCurrentGuide();
initReveal();
