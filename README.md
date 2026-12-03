# Hồ sơ gọn – công cụ tạo portfolio

Người dùng điền thông tin, xem trước, tải về file ZIP chứa trang portfolio,
sau đó được hướng dẫn đưa lên mạng (link giới thiệu HostVN). Kiếm tiền thêm bằng AdSense.

## Chạy thử

```
npm install
npm run dev      # mở http://localhost:5173
npm run build    # xuất trang tĩnh ra thư mục dist/
```

## Cấu hình

- `.env`: `VITE_SITE_URL` (tên miền) và `VITE_ADSENSE_CLIENT` (mã AdSense, để trống để tắt).
  Canonical, thẻ chia sẻ mạng xã hội, sitemap.xml, robots.txt tự cập nhật khi build.
  AdSense chỉ được chèn khi build, không chạy lúc `npm run dev`.
- `.env` còn có `VITE_GTM_ID` (Google Tag Manager, chỉ chèn khi build) và
  `VITE_GOOGLE_SITE_VERIFICATION` (thẻ xác minh Google Search Console).
- `public/ads.txt`: khai báo nhà xuất bản AdSense. Đổi nếu đổi mã AdSense.
- `src/config.js`: tên site, link giới thiệu hosting.
- `partials/`: header, footer, danh sách bài hướng dẫn, khối kêu gọi hành động dùng chung.

## Thêm bài hướng dẫn mới

1. Chép một thư mục trong `huong-dan/` làm mẫu, sửa nội dung, title, description, JSON-LD.
2. Thêm trang vào `pages` trong `vite.config.js` (sitemap tự cập nhật).
3. Thêm thẻ bài vào `partials/guides.html` và link trong `partials/footer.html`.
4. Thêm một dòng vào `scripts/og-pages.json`, rồi tạo ảnh chia sẻ:
   `powershell -ExecutionPolicy Bypass -File scripts\make-images.ps1`

## Cấu trúc

- `src/templates/`: 3 giao diện portfolio (hàm nhận dữ liệu, trả về HTML).
- `src/builder/`: trang tạo (React): form, lưu nháp localStorage, xuất ZIP.
- `src/page.js`: hiệu ứng khi cuộn, mục lục tự động, thanh tiến độ đọc.
- `src/landing.js`: ảnh xem trước mẫu và trình chiếu ở trang chủ.
- `scripts/`: tạo ảnh chia sẻ (`public/og/`) và icon PNG từ logo bằng Edge.

## Deploy (Netlify)

Đã có `netlify.toml`: build `npm run build`, thư mục `dist`, Node 20, header cache.
Đặt tên site trên Netlify là `hosogon` để có `hosogon.netlify.app`. Nếu tên khác, sửa `.env`
và chạy lại `scripts\make-images.ps1` (tên miền in trên ảnh chia sẻ).
