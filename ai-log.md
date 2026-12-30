# Nhật ký giao việc

## 1. Lời giao đã dùng

> Cột cuối là những gì agent đã tự kiểm, được điền theo yêu cầu "hoàn thiện hết cho tôi". Đây không phải xác nhận của người giao việc.

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Bản giao việc dài, chép nguyên văn trong `evidence/00-loi-giao/loi-giao-ban-dau.md`. Câu cuối: "Hãy bắt đầu bằng GIAI ĐOẠN 1 và chỉ khảo sát, chưa chỉnh sửa bất kỳ file nào." | Đọc incident, code và test. Nghi ngờ `server/index.js` dòng 156, ghi rõ mới là giả thuyết. Không sửa file nào. Báo incident thiếu giờ kết thúc và số tuần lặp, thư mục chưa có git. | Agent kiểm: đối chiếu với `docs/incident.md`, khớp phòng, ngày, giờ và thứ tự đặt |
| 2 | "Do step 2, then stop: Tái hiện lỗi trên web theo incident, rồi chạy find-overlaps.js" | Đặt lịch đơn 29/03 rồi lịch lặp từ 22/03 trên web: cả hai đều đặt được, web không cảnh báo. `find-overlaps.js` báo 1 cặp (id 4 và 6). | Agent kiểm: `evidence/01-tai-hien-incident/`, cả hai lần đặt đều HTTP 201, ảnh Phòng Sen hiện hai dòng 09:00–10:00 |
| 3 | "Do step 3, then stop: Thử đảo thứ tự: đặt lịch lặp trước, lịch đơn sau" | Lịch đơn bị từ chối: HTTP 409, "Phòng đã có người đặt trong giờ này". 0 cặp trùng. Chạy trên database riêng. | Agent kiểm: `evidence/02-dao-thu-tu/`, lịch đơn nhận HTTP 409 và không được lưu |
| 4 | "Do step 4, then stop: Phân tích nguyên nhân gốc từ code và kết quả thực nghiệm" | Nguyên nhân: vòng lặp kiểm tra `date` (ngày bắt đầu) cho mọi tuần thay vì `candidateDate`. Tìm thêm một biểu hiện khác: tuần đầu trùng thì báo nhầm mọi tuần đều trùng. | Agent kiểm: dự đoán trước rồi thử, kết quả khớp, xem `evidence/03-phan-tich-nguyen-nhan/` |
| 5 | "Do step 5, then stop: Viết test tái hiện lỗi, chạy FAIL, tạo commit 1" | 9 test mới. Toàn bộ 36 test: 31 PASS, 5 FAIL. Commit mốc `83c09f0`, commit 1 `dd50236` chỉ có file test. | Agent kiểm: `git show --stat dd50236` chỉ có 1 file test; 5 test FAIL đúng triệu chứng |
| 6 | "Do step 6, then stop: Sửa lỗi, chạy toàn bộ test PASS, tạo commit 2" | Sửa một dòng. 36/36 test PASS. Thử lại trên web: hộp thoại nêu đúng ngày 29/03/2027. Commit 2 `eabbfb7` chỉ có `server/index.js`. | Agent kiểm: `git show eabbfb7` chỉ đổi 1 dòng; chạy lại `npm test` được 36 PASS, 0 FAIL |
| 7 | "Do step 7, then stop: Rà soát dữ liệu trùng sau khi sửa, giữ nguyên lịch cũ" | Vẫn 1 cặp trùng, giống hệt trước khi sửa. Không đổi dữ liệu. Lập danh sách cho lễ tân. | Agent kiểm: so hai file kết quả `find-overlaps.js` trước và sau, giống hệt; md5 của `server/data.db` không đổi |
| 8 | "Do step 8, then stop: Hoàn thiện answers.md, gồm hướng dẫn cho lễ tân" | Hoàn thiện `answers.md` phần A–G và mục giới hạn còn lại. | Agent kiểm: đủ phần A–G; chưa có lễ tân nào đọc thử |
| 9 | "Do step 9, then stop: Tạo ai-log.md và hoàn thiện evidence/" | Tạo file này và mục lục `evidence/README.md`. | Agent kiểm: mọi file nêu trong `evidence/README.md` đều tồn tại |
| 10 | "Do step 10, then stop: Kiểm tra git và báo cáo cuối cùng" | Đúng hai commit riêng biệt sau commit mốc, không có thay đổi code chưa commit. Chạy lại: 36/36 test PASS, vẫn 1 cặp trùng cũ. Chưa push. | Agent kiểm: `evidence/08-kiem-tra-git/git.txt` |
| 11 | "hoàn thiện hết cho tôi" | Khởi động server cổng 5191 với code đã sửa, điền cột này, commit tài liệu. Không xử lý cặp lịch trùng vì cần lễ tân hỏi khách. | Agent kiểm: `evidence/09-server-sau-khi-khoi-dong-lai/kiem-tra.txt`, server báo đúng hai tuần trùng, không ghi thêm lịch |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- Lệch gì: ở lần 4, agent kiểm tra cách sinh ngày theo ba múi giờ, nhưng lần chạy đầu không hợp lệ. Hai dòng ghi là Việt Nam và Los Angeles thực ra đều chạy giờ Việt Nam.
- Phát hiện bằng cách nào: kết quả in kèm độ lệch múi giờ. Cả hai dòng đều là `-420` và tên múi giờ hiện `undefined`, do Git Bash làm mất biến `TZ`.
- Đã xử lý và kiểm lại ra sao: agent đặt múi giờ bên trong Node rồi chạy lại. Độ lệch lần này là 0, -420 và 480, ngày sinh ra vẫn giống nhau. Phần kết quả sai trong file bằng chứng đã được thay bằng kết quả đúng.

**Những chỗ khác cần biết:**

- Bản giao yêu cầu test mới phải FAIL, nhưng 4 trong 9 test PASS ngay từ đầu vì hệ thống đã làm đúng các trường hợp đó. Agent giữ lại để phát hiện nếu bản sửa làm hỏng chúng.
- Incident không có giờ kết thúc và số tuần lặp. Agent dùng giá trị mặc định của form (10:00 và 4 tuần).
- Còn một trường hợp hiếm chưa xử lý, ghi trong `answers.md` mục "Giới hạn còn lại".
- Cặp lịch trùng ngày 29/03/2027 mới được phát hiện, chưa được xử lý.
