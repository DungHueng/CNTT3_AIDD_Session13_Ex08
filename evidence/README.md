# Mục lục bằng chứng

| Yêu cầu | Nơi lưu |
|---|---|
| Lời giao ban đầu, nguyên văn | `00-loi-giao/loi-giao-ban-dau.md` |
| 1–2. Tái hiện lỗi trên web theo incident | `01-tai-hien-incident/` (ảnh và `thao-tac-web.txt`) |
| 3. Kịch bản đảo ngược thứ tự | `02-dao-thu-tu/` |
| Kiểm chứng nguyên nhân gốc | `03-phan-tich-nguyen-nhan/kiem-chung-gia-thuyet.txt` |
| 4. Test FAIL trước khi sửa | `04-test-truoc-khi-sua/npm-test-FAIL.txt` |
| 5. Test PASS sau khi sửa | `05-test-sau-khi-sua/npm-test-PASS.txt` |
| 6. Commit thứ nhất | `04-test-truoc-khi-sua/commit-1.txt` |
| 7. Commit thứ hai | `05-test-sau-khi-sua/commit-2.txt` |
| Thử lại incident trên web sau khi sửa | `06-web-sau-khi-sua/` |
| 8. `find-overlaps.js` trước khi sửa | `01-tai-hien-incident/find-overlaps-sau-khi-tai-hien.txt` |
| 8. `find-overlaps.js` sau khi sửa | `07-ra-soat-du-lieu/find-overlaps-sau-khi-sua.txt` |
| Kiểm tra git (trước khi commit tài liệu) | `08-kiem-tra-git/git.txt` |
| Server cổng 5191 sau khi khởi động lại | `09-server-sau-khi-khoi-dong-lai/kiem-tra.txt` |

Ảnh được chụp bằng script điều khiển Edge trên giao diện thật. Thư mục 02, 03 và 06 dùng database tạm; 01, 07 và 09 dùng `server/data.db`.

Mã commit trong tài liệu và bằng chứng đã được cập nhật sau khi lịch sử git được viết lại để bỏ dòng đồng tác giả trong nội dung commit. Nội dung code và ngày giờ của các commit không đổi.
