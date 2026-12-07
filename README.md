# Tra cứu căn hộ

Trang web tra cứu danh sách căn hộ. Dữ liệu nằm trong Google Sheets, trang web đưa lên GitHub Pages. Không cần mua tên miền, không mất phí.

Link cuối cùng có dạng `https://TEN-GITHUB-CUA-BAN.github.io/can-ho-web/`.

## Cách hoạt động

- **Google Sheets** lưu danh sách. Cả nhóm có thể sửa trực tiếp trên bảng tính.
- **Google Apps Script** (file `apps-script/Code.gs`) là cầu nối: trang web đọc và ghi danh sách qua nó.
- **GitHub Pages** là nơi đặt trang web (`index.html`).

Ai có link trang web đều xem được danh sách. Chỉ người có **mã nhóm** mới thêm, nhập Excel và xóa được.

## Bước 1. Tạo Google Sheets và Apps Script (khoảng 4 phút)

1. Vào https://sheets.google.com, tạo một bảng tính trống, đặt tên tùy ý (ví dụ "Danh sách căn hộ").
2. Trên thanh menu chọn **Tiện ích mở rộng** (Extensions) rồi **Apps Script**.
3. Xóa hết code có sẵn, mở file `apps-script/Code.gs` trong thư mục này, copy toàn bộ nội dung dán vào.
4. Ở dòng đầu, đổi `doi-ma-nay` thành mã nhóm của bạn, ví dụ `const CODE = "nhom-2026";`. Đây là mã cả nhóm sẽ gõ khi thêm hoặc xóa căn.
5. Bấm biểu tượng đĩa mềm để lưu.
6. Bấm **Triển khai** (Deploy) rồi **Tùy chọn triển khai mới** (New deployment).
7. Bấm bánh răng cạnh "Chọn loại" và chọn **Ứng dụng web** (Web app), rồi điền:
   - **Thực thi dưới dạng** (Execute as): **Tôi** (Me)
   - **Người có quyền truy cập** (Who has access): **Bất kỳ ai** (Anyone)
8. Bấm **Triển khai**. Google hỏi cấp quyền: chọn tài khoản của bạn, nếu hiện cảnh báo "Google hasn't verified this app" thì bấm **Advanced** rồi **Go to ... (unsafe)** và **Allow**. Cảnh báo này bình thường vì script do chính bạn tạo.
9. Copy **URL ứng dụng web** (kết thúc bằng `/exec`).

Lần chạy đầu, script tự tạo sheet "Dữ liệu" với các cột tiêu đề.

## Bước 2. Dán link vào trang web

Mở file `config.js`, dán URL vừa copy vào giữa hai dấu nháy:

```js
window.CONFIG = {
  API_URL: "https://script.google.com/macros/s/xxxxxxxx/exec"
};
```

Muốn thử trước trên máy: mở file `index.html` bằng trình duyệt. Nếu chưa dán link, trang chạy chế độ xem thử với dữ liệu mẫu.

## Bước 3. Đưa lên GitHub Pages (khoảng 4 phút)

Cách dễ nhất, không cần cài gì:

1. Đăng ký hoặc đăng nhập https://github.com.
2. Bấm dấu **+** góc trên phải, chọn **New repository**. Đặt tên `can-ho-web`, chọn **Public**, bấm **Create repository**.
3. Bấm **uploading an existing file**, kéo vào 2 file `index.html` và `config.js` (không cần upload thư mục `apps-script` và `README.md`, nhưng upload cũng không sao), rồi bấm **Commit changes**.
4. Vào **Settings** rồi **Pages**. Ở mục **Build and deployment**, chọn **Deploy from a branch**, nhánh **main**, thư mục **/ (root)**, bấm **Save**.
5. Đợi 1 đến 2 phút, tải lại trang Pages sẽ hiện link của bạn: `https://TEN-GITHUB.github.io/can-ho-web/`. Gửi link này cho cả nhóm.

Nếu bạn quen dùng git:

```bash
git init
git add .
git commit -m "Tra cuu can ho"
git branch -M main
git remote add origin https://github.com/TEN-GITHUB/can-ho-web.git
git push -u origin main
```

Sau đó bật Pages như bước 4 ở trên.

## Dùng hằng ngày

- **Xem, tìm, lọc:** ai có link cũng dùng được.
- **Thêm, nhập Excel, xóa:** gõ mã nhóm vào ô "Mã nhóm" trên cùng (trang nhớ mã trên trình duyệt đó).
- **Nhập danh sách cũ:** bấm "Nhập từ Excel" và chọn file theo mẫu. Căn trùng tên và địa điểm với căn đã có sẽ được bỏ qua.
- **Sao lưu:** bấm "Xuất Excel" để tải toàn bộ danh sách về máy.
- **Sửa trực tiếp trong Google Sheets:** được. Mở sheet "Dữ liệu", sửa ô như bình thường, trang web cập nhật trong vòng 1 phút. Không xóa hai cột cuối (ID, Ngày thêm).

## Đổi mã nhóm hoặc sửa script

Sau khi sửa `Code.gs`, phải triển khai lại thì thay đổi mới có hiệu lực: **Triển khai** rồi **Quản lý bản triển khai** rồi biểu tượng bút chì rồi **Phiên bản mới** rồi **Triển khai**. Link `/exec` giữ nguyên.

## Lưu ý bảo mật

- Link trang web và link Apps Script đều công khai: ai có link đều đọc được toàn bộ danh sách, kể cả số liên hệ. Chỉ dùng cho dữ liệu bạn đồng ý chia sẻ với người có link.
- Mã nhóm chỉ ngăn người lạ thêm hoặc xóa dữ liệu, không phải bảo mật mạnh. Đừng dùng mật khẩu quan trọng làm mã nhóm. Nếu mã bị lộ, đổi mã trong `Code.gs` và triển khai lại.
- Không đưa dữ liệu nhạy cảm (số CCCD, thông tin tài chính cá nhân) vào danh sách.

## Sự cố thường gặp

| Hiện tượng | Cách xử lý |
| --- | --- |
| "Không đọc được Google Sheets" | Kiểm tra link trong `config.js` đã đúng và kết thúc bằng `/exec`. Kiểm tra bản triển khai đặt quyền "Bất kỳ ai". |
| "Mã nhóm không đúng" | Gõ lại mã đúng như trong `Code.gs` (phân biệt chữ hoa, chữ thường). |
| Sửa `Code.gs` rồi mà không đổi | Chưa triển khai phiên bản mới, xem mục trên. |
| Số điện thoại mất số 0 đầu | Trong sheet, chọn cột Liên hệ (cột J), vào **Định dạng** rồi **Số** rồi **Văn bản thuần túy**. |
| Trang GitHub Pages báo 404 | Đợi vài phút sau khi bật Pages, và kiểm tra file tên đúng là `index.html` nằm ngoài cùng của repo. |
