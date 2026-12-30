# TASK: FIX RECURRING BOOKING OVERLAP – EX08

## 1. VAI TRÒ

Bạn là Senior Backend Developer chuyên Node.js, có kinh nghiệm về xử lý lịch đặt phòng, kiểm thử nghiệp vụ, điều tra sự cố dữ liệu và TDD.

Làm việc trực tiếp trên dự án `ex08/app`.

Nhiệm vụ là điều tra và khắc phục lỗi cho phép hai nhóm cùng đặt một phòng vào những khoảng thời gian bị chồng lấn, đặc biệt khi một trong hai lịch là lịch lặp.

Đây là bài tập điều tra sự cố thực tế. Không được sửa code dựa trên suy đoán.

## 2. QUY TẮC NGHIỆP VỤ BẮT BUỘC

Hệ thống phải đảm bảo:

1. Trong cùng một phòng, cùng một ngày, hai lịch có trạng thái đã đặt không được chồng lấn thời gian.
2. Quy tắc chống trùng phải áp dụng cho cả:
   - Lịch đặt một lần.
   - Lịch đặt lặp lại.
   - Lịch đặt một lần với một tuần thuộc lịch lặp.
   - Hai lịch lặp có các tuần bị trùng nhau.
3. Nếu lịch lặp chỉ bị trùng ở một số tuần, hệ thống phải thông báo cho người dùng trước khi đặt các tuần còn lại.
4. Không được âm thầm bỏ qua các tuần bị trùng.
5. Không được tự động xóa lịch cũ của người dùng.
6. Không làm thay đổi những hành vi đặt lịch hợp lệ hiện có.

## 3. GIAI ĐOẠN 1 – ĐỌC VÀ ĐIỀU TRA SỰ CỐ

Trước khi chỉnh sửa code, đọc kỹ:

- `docs/incident.md`
- `package.json`
- Toàn bộ code liên quan đến tạo lịch đặt phòng.
- Code xử lý lịch lặp.
- Code kiểm tra phòng và thời gian bị trùng.
- Các test hiện có liên quan đến đặt lịch.

Đặc biệt, đọc `docs/incident.md` để xác định chính xác:

- Người dùng đã thao tác những gì.
- Thứ tự thực hiện từng bước.
- Phòng được chọn.
- Ngày và khung giờ.
- Lịch nào là lịch lặp, lịch nào là lịch đơn.
- Kết quả bất thường mà người dùng gặp phải.

Không tự tạo dữ liệu hoặc thay đổi nội dung lời kể trong incident.

Chưa sửa code ở giai đoạn này.

## 4. GIAI ĐOẠN 2 – TÁI HIỆN LỖI TRÊN WEB

Khởi động ứng dụng theo hướng dẫn trong dự án.

Thực hiện đúng hai bước theo lời kể trong `docs/incident.md`.

Yêu cầu:

1. Thực hiện thao tác đặt lịch đầu tiên.
2. Ghi nhận kết quả.
3. Thực hiện thao tác đặt lịch thứ hai.
4. Ghi nhận kết quả.
5. Xác định liệu hai lịch có cùng phòng, cùng ngày và chồng thời gian hay không.
6. Lưu ảnh hoặc kết quả thao tác thực tế vào `evidence/`.

Sau khi tái hiện, chạy:

```powershell
node scripts/find-overlaps.js
```

Ghi lại nguyên văn kết quả.

Không sửa dữ liệu hoặc xóa lịch trùng trước khi hoàn thành bước kiểm tra này.

## 5. GIAI ĐOẠN 3 – THỬ ĐẢO NGƯỢC THỨ TỰ ĐẶT LỊCH

Đây là bước bắt buộc để thu hẹp nguyên nhân.

Thử nghiệm thêm một kịch bản riêng:

- Đặt lịch lặp trước.
- Sau đó đặt lịch đơn vào một khoảng thời gian thuộc lịch lặp.

Ghi nhận:

1. Lịch lặp có được tạo thành công không?
2. Khi đặt lịch đơn, hệ thống có phát hiện trùng không?
3. Hệ thống trả thông báo gì?
4. Dữ liệu có bị ghi sai không?
5. Kết quả có khác với kịch bản trong incident không?

Tạo bảng trong `answers.md`:

| Kịch bản | Thứ tự đặt | Kết quả thực tế | Có phát hiện trùng? |
|---|---|---|---|
| 1 | Theo incident.md | ... | ... |
| 2 | Lặp trước, đơn sau | ... | ... |

Không được điền kết quả giả định. Chỉ ghi kết quả thực tế.

## 6. GIAI ĐOẠN 4 – PHÂN TÍCH NGUYÊN NHÂN

Sau khi có kết quả của cả hai kịch bản:

Phân tích:

- Logic kiểm tra trùng lịch đang nằm ở đâu?
- API đặt lịch đơn và lịch lặp có sử dụng chung logic kiểm tra không?
- Việc kiểm tra có phụ thuộc vào thứ tự tạo lịch không?
- Hệ thống có kiểm tra từng tuần được sinh ra từ lịch lặp không?
- Điều kiện so sánh thời gian có xử lý đúng trường hợp chồng lấn không?
- Có vấn đề về trạng thái lịch, ngày hoặc múi giờ không?

Phải xác định nguyên nhân gốc dựa trên code và kết quả thực nghiệm.

Chưa sửa implementation ở giai đoạn này.

## 7. GIAI ĐOẠN 5 – COMMIT 1: VIẾT TEST TRƯỚC

Thực hiện TDD.

Trước tiên, bổ sung các test tái hiện lỗi.

Các trường hợp cần kiểm tra:

1. Lịch đơn không được trùng với một tuần của lịch lặp.
2. Lịch lặp không được bỏ qua những tuần bị trùng với lịch đã đặt.
3. Đặt lịch lặp trước rồi đặt lịch đơn sau vẫn phải phát hiện trùng.
4. Đặt lịch đơn trước rồi đặt lịch lặp sau vẫn phải phát hiện trùng.
5. Lịch lặp bị trùng một số tuần phải thông báo cho người dùng trước khi đặt các tuần còn lại.
6. Lịch không chồng lấn vẫn phải đặt được bình thường.
7. Lịch đã hủy không được tính là lịch đang giữ phòng nếu nghiệp vụ hiện tại quy định như vậy.

Lưu ý:
- Kiểm tra chính xác các quy tắc và trạng thái trong dự án trước khi áp dụng.
- Không tự ý thay đổi nghiệp vụ khác.
- Không xóa hoặc sửa test cũ để làm test mới dễ PASS.
- Không sửa implementation trong commit này.

Chạy test và chứng minh các test mới thất bại vì lỗi cần sửa.

Sau đó tạo commit thứ nhất:

```powershell
git add <các-file-test-được-bổ-sung>
git commit -m "test: reproduce recurring booking overlap"
```

Chỉ staging những file test thực sự được thêm hoặc thay đổi.

## 8. GIAI ĐOẠN 6 – COMMIT 2: SỬA LỖI

Sau khi commit test thành công:

Phân tích lại nguyên nhân và sửa implementation.

Yêu cầu:

1. Đảm bảo kiểm tra xung đột được thực hiện trên cùng phòng và cùng ngày.
2. Đảm bảo phát hiện đúng các khoảng thời gian chồng lấn.
3. Đảm bảo kiểm tra từng lần xuất hiện của lịch lặp.
4. Đảm bảo thứ tự đặt lịch không làm thay đổi khả năng phát hiện xung đột.
5. Khi chỉ một số tuần bị trùng, phải thông báo rõ những tuần bị ảnh hưởng trước khi đặt các tuần còn lại.
6. Không tự động xóa hoặc ghi đè lịch cũ.
7. Không làm thay đổi các lịch hợp lệ.
8. Không làm hỏng những chức năng không liên quan.

Đặc biệt:

Không được xử lý lỗi bằng cách xóa lịch cũ, bỏ qua các tuần trùng hoặc tự động ghi đè dữ liệu.

Chạy lại toàn bộ test.

Kết quả mong muốn:
- Test mới PASS.
- Test cũ vẫn PASS.
- Các kịch bản đặt lịch hợp lệ vẫn hoạt động.
- Các kịch bản bị trùng được phát hiện đúng.

Sau đó tạo commit thứ hai:

```powershell
git add <các-file-implementation-và-test-liên-quan>
git commit -m "fix: prevent recurring booking overlaps"
```

Không gộp hai commit thành một.

## 9. GIAI ĐOẠN 7 – RÀ SOÁT DỮ LIỆU ĐÃ BỊ ẢNH HƯỞNG

Sau khi sửa code, chạy lại:

```powershell
node scripts/find-overlaps.js
```

Đây là bước rất quan trọng.

So sánh kết quả trước và sau khi sửa.

Phải xác định:

- Những cặp lịch trùng nào đã tồn tại từ trước?
- Có bao nhiêu cặp trùng được phát hiện?
- Những lịch nào thuộc cùng phòng và cùng ngày?
- Những lịch nào có khả năng là dữ liệu bị ảnh hưởng bởi lỗi?
- Có lịch nào được tạo trước khi sửa nhưng vẫn còn trùng không?

Tuyệt đối:

- Không tự xóa lịch.
- Không tự hủy lịch.
- Không tự đổi thời gian.
- Không ghi đè dữ liệu của người dùng.
- Không tự động sửa dữ liệu lịch sử.

Nếu phát hiện dữ liệu trùng, giữ nguyên dữ liệu và lập danh sách để lễ tân xử lý thủ công.

## 10. GIAI ĐOẠN 8 – HOÀN THIỆN answers.md

Tạo hoặc cập nhật:

`answers.md`

Bao gồm các phần:

### A. Tóm tắt sự cố

Mô tả ngắn gọn vấn đề trong `docs/incident.md`.

### B. Kết quả tái hiện

Ghi lại chính xác hai bước người dùng đã thực hiện và kết quả trên web.

### C. Thử đảo ngược thứ tự

Ghi kết quả khi đặt lịch lặp trước, lịch đơn sau.

### D. Phân tích nguyên nhân

Giải thích nguyên nhân gốc và vị trí code gây lỗi.

### E. TDD

Ghi:
- Các test đã bổ sung.
- Kết quả test trước khi sửa.
- Kết quả test sau khi sửa.
- Hai commit riêng biệt.

### F. Kiểm tra dữ liệu

Ghi kết quả `find-overlaps.js` trước và sau khi sửa.

### G. Hướng dẫn dành cho lễ tân

Viết vài dòng ngắn gọn, dễ hiểu, trả lời:

1. Bản sửa có làm mất các cặp lịch trùng đã tồn tại không?
2. Những lịch trùng cũ có tự động biến mất không?
3. Lễ tân cần làm gì khi phát hiện hai nhóm cùng giữ một phòng?
4. Có cần xác nhận với khách trước khi thay đổi lịch không?

Không tự nhận rằng dữ liệu đã được xử lý nếu chỉ mới phát hiện xung đột.

## 11. GIAI ĐOẠN 9 – AI LOG VÀ EVIDENCE

### A. ai-log.md

Sao chép nội dung từ:

`templates/ai-log.md`

Tạo:

`ai-log.md`

Điền đầy đủ:
- Prompt đã giao cho Agent.
- Quá trình đọc incident.
- Quá trình tái hiện lỗi.
- Kết quả thử đảo thứ tự.
- Nguyên nhân được xác định.
- Các test đã viết.
- Quá trình sửa code.
- Hai commit.
- Kết quả rà soát dữ liệu.

Không bịa kết quả.

### B. evidence/

Tạo hoặc cập nhật thư mục:

`evidence/`

Lưu các bằng chứng thực tế:

1. Ảnh hoặc bản ghi thao tác tái hiện lỗi trên web.
2. Kết quả kịch bản đặt lịch theo incident.
3. Kết quả kịch bản đảo ngược thứ tự.
4. Kết quả test FAIL trước khi sửa.
5. Kết quả test PASS sau khi sửa.
6. Kết quả commit thứ nhất.
7. Kết quả commit thứ hai.
8. Kết quả chạy `node scripts/find-overlaps.js` trước và sau sửa.

Có thể sử dụng ảnh chụp terminal hoặc file văn bản lưu kết quả lệnh.

## 12. GIAI ĐOẠN 10 – KIỂM TRA GIT

Chạy:

```powershell
git status
git log -2 --oneline
git diff
```

Kiểm tra:
- Có đúng hai commit riêng biệt.
- Commit đầu chỉ chứa test tái hiện lỗi.
- Commit thứ hai chứa phần sửa implementation và những thay đổi test liên quan nếu cần.
- Không có file ngoài phạm vi bị sửa.
- Không có dữ liệu lịch sử bị tự động xóa.
- Tài liệu và evidence đã hoàn thiện.

Không push lên remote.

## 13. BÁO CÁO CUỐI CÙNG

Sau khi hoàn thành, báo cáo:

### 1. Tái hiện
- Đã tái hiện được lỗi chưa?
- Hai thứ tự đặt lịch cho kết quả thế nào?

### 2. Nguyên nhân
- File và vị trí code gây lỗi.
- Vì sao lịch bị trùng?

### 3. TDD
- Số test mới.
- Kết quả trước sửa.
- Kết quả sau sửa.

### 4. Git
- Commit 1: hash và nội dung.
- Commit 2: hash và nội dung.

### 5. Dữ liệu
- Số cặp lịch trùng trước sửa.
- Số cặp lịch trùng sau sửa.
- Có dữ liệu cũ nào vẫn cần lễ tân xử lý không?

### 6. Tài liệu
- answers.md.
- ai-log.md.
- evidence/.

### 7. Kết luận
Đánh giá từng tiêu chí đạt hoặc chưa đạt.

---

# NGUYÊN TẮC THỰC HIỆN CUỐI CÙNG

Tuân thủ thứ tự:

Đọc incident → Tái hiện lỗi → Chạy find-overlaps → Đảo ngược thứ tự → Phân tích nguyên nhân → Viết test FAIL → Commit 1 → Sửa code → Test PASS → Commit 2 → Rà dữ liệu → Hoàn thiện tài liệu → Báo cáo.

**Không được sửa code ngay từ đầu. Không được xóa lịch trùng để làm báo cáo đẹp. Không được bỏ qua bằng chứng thực tế.**

Hãy bắt đầu bằng GIAI ĐOẠN 1 và chỉ khảo sát, chưa chỉnh sửa bất kỳ file nào.
