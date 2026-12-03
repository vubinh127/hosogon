// Trang chủ: hiển thị ảnh thu nhỏ thật của từng giao diện bằng dữ liệu mẫu,
// và tự chuyển qua lại các mẫu trong khung trình duyệt ở phần đầu trang.
import './page.js';
import { renderPortfolio } from './templates/index.js';
import { sampleDraft } from './builder/data.js';

const BASE_WIDTH = 1200;
const frames = [];

function fit(frame) {
  const box = frame.parentElement;
  const scale = box.clientWidth / BASE_WIDTH;
  frame.style.transform = `scale(${scale})`;
  frame.style.height = `${box.clientHeight / scale}px`;
}

function mount(box) {
  const data = { ...sampleDraft(), template: box.dataset.template, accent: box.dataset.accent || '#2b4c7e' };
  const frame = document.createElement('iframe');
  frame.title = box.dataset.label || 'Mẫu portfolio';
  frame.setAttribute('sandbox', '');
  frame.setAttribute('tabindex', '-1');
  frame.setAttribute('aria-hidden', 'true');
  frame.srcdoc = renderPortfolio(data, '');
  // position:absolute để iframe 1200px không chiếm chỗ trong bố cục (transform không làm co layout)
  Object.assign(frame.style, {
    position: 'absolute', top: '0', left: '0',
    width: BASE_WIDTH + 'px', border: '0', transformOrigin: '0 0', pointerEvents: 'none', display: 'block',
  });
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  box.style.overflow = 'hidden';
  box.appendChild(frame);
  frames.push(frame);
  fit(frame);
}

document.querySelectorAll('[data-template]').forEach(mount);
addEventListener('resize', () => frames.forEach(fit));

// Trình chiếu ở hero
const shots = [...document.querySelectorAll('.screens .shot')];
const tabs = [...document.querySelectorAll('.stage-tabs button')];
let current = 0;
let timer = null;

function show(i) {
  current = i;
  shots.forEach((s, k) => s.classList.toggle('on', k === i));
  tabs.forEach((t, k) => t.setAttribute('aria-pressed', String(k === i)));
}

if (shots.length) {
  show(0);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    timer = setInterval(() => show((current + 1) % shots.length), 3800);
  }
  tabs.forEach((t, i) =>
    t.addEventListener('click', () => {
      clearInterval(timer);
      show(i);
    })
  );
}
