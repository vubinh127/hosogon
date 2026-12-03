// Cấu hình chung. Tên miền đặt trong file .env (VITE_SITE_URL).
export const SITE_NAME = 'Hồ sơ gọn';
export const SITE_URL = (import.meta.env?.VITE_SITE_URL || 'https://hosogon.netlify.app').replace(/\/+$/, '');
export const HOSTING_AFF_URL = 'https://khachhang.hostvn.net/aff/5350';
