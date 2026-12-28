# Speak English with Hannie

Web học tiếng Anh hằng ngày kiểu Duolingo: từ vựng bấm để nghe phát âm, trò chơi, 10 bài tập về nhà (mỗi bài khoảng 10 câu) cho mỗi buổi học, mục tiêu phút mỗi ngày, chuỗi ngày học và điểm danh.

Mỗi người đăng nhập bằng email + mật khẩu (chạy trên mọi điện thoại) hoặc nút Google (tốt nhất trên laptop), nên tiến độ và điểm danh không bị trùng với người khác. Tiến độ được lưu trên Firebase, học trên máy nào cũng giữ nguyên.

## Các file

| File | Dùng để |
|---|---|
| `index.html` | Toàn bộ web. Nội dung bài học nằm trong mảng `LESSONS` |
| `firebase-config.js` | Cấu hình Firebase (đăng nhập và lưu tiến độ) |
| `firestore.rules` | Luật bảo mật: mỗi người chỉ đọc/ghi dữ liệu của mình |

## Cài đặt lần đầu (khoảng 10 phút)

### 1. Bật GitHub Pages
1. Vào **Settings → General → Danger Zone → Change visibility** → chọn **Public**. (GitHub Pages miễn phí chỉ chạy với repo công khai.)
2. Vào **Settings → Pages** → mục *Build and deployment* chọn **Deploy from a branch**, branch **main**, thư mục **/ (root)** → **Save**.
3. Sau 1–2 phút, web có ở: `https://thinhhuong.github.io/thanh-hoc-tieng-anh/`

### 2. Tạo Firebase (miễn phí)
1. Vào https://console.firebase.google.com → **Create a project** (ví dụ tên `thanh-hoc-tieng-anh`). Có thể tắt Google Analytics.
2. **Build → Authentication → Get started** → tab **Sign-in method** → chọn **Google** → bật **Enable** → chọn email hỗ trợ → **Save**.
3. **Authentication → Settings → Authorized domains → Add domain** → thêm `thinhhuong.github.io`.
4. **Build → Firestore Database → Create database** → chọn vùng `asia-southeast1 (Singapore)` → **Start in production mode**.
5. Trong Firestore, mở tab **Rules**, xoá hết rồi dán nội dung file `firestore.rules` → **Publish**.
6. Bấm bánh răng **Project settings** → kéo xuống *Your apps* → bấm biểu tượng **</>** (Web) → đặt tên → **Register app** → copy đoạn `firebaseConfig = { ... }`.
7. Dán đoạn đó vào `firebase-config.js` (thay `null`), hoặc gửi cho Claude để Claude cập nhật giúp.

## Trang quản lý (admin)
Đăng nhập bằng email admin sẽ thấy nút **Quản lý** ở đầu trang: danh sách học viên, chuỗi ngày, điểm danh hôm nay, số phút học, điểm từng bài tập về nhà và lịch điểm danh 5 tuần.
Danh sách email admin nằm ở 2 chỗ, phải sửa cả hai: biến `ADMINS` trong `index.html` và luật trong `firestore.rules` (dán lại vào Firestore → Rules → Publish).

## Nhắc học 21:00
Học viên bấm **Bật nhắc học** ở trang chủ trên thiết bị của mình (iPhone/iPad phải thêm trang vào màn hình chính trước). Mỗi tối, `.github/workflows/nhac-hoc.yml` chạy `scripts/nhac-hoc.mjs`: ai đã bật mà hôm đó chưa học (chưa điểm danh, chưa có XP, học dưới 1 phút) sẽ nhận thông báo.

Cài một lần:
1. Firebase → **Project settings → Service accounts → Generate new private key** → tải file JSON. File này là chìa khoá bí mật: không gửi cho ai, không đưa lên GitHub dưới dạng file.
2. GitHub → repo → **Settings → Secrets and variables → Actions → New repository secret** → tên `FIREBASE_SERVICE_ACCOUNT`, dán toàn bộ nội dung file JSON → **Add secret**, rồi xoá file đã tải.
3. Thử: tab **Actions → Nhắc học 21:00 → Run workflow**.

GitHub tự tắt lịch chạy nếu repo công khai không có cập nhật nào trong 60 ngày; khi đó vào tab Actions bấm **Enable workflow**.

Lời nhắc nằm ở hàm `message` trong `scripts/nhac-hoc.mjs`, đổi theo chuỗi ngày và số ngày nghỉ.

## Đề thi thử B1
Nội dung nằm trong `b1-data.js` (mảng `B1_TESTS`): Writing Task 1 (viết thư), Task 2 (bài luận), Speaking 3 phần, kèm bài mẫu và mẫu câu. Bài viết học viên nộp được lưu theo tài khoản và hiện trong trang Quản lý. Thêm đề mới: thêm phần tử vào cuối mảng, giữ nguyên `id` các đề cũ.

## Thêm bài học mới
Thêm một phần tử vào cuối mảng `LESSONS` trong `index.html` (cùng cấu trúc các bài có sẵn: `vocab`, `nv` từ mới, `grammar`, `g` mẫu ngữ pháp để tự sinh bài tập, `ex` bài tập soạn sẵn). 10 bài tập về nhà của mỗi buổi được tạo tự động từ các phần này.
