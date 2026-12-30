# Bài 08 – Lịch lặp bị đặt trùng phòng

## A. Tóm tắt sự cố

Lễ tân báo Phòng Sen thứ Hai 29/03/2027 có hai nhóm cùng đến lúc 09:00, cả hai đều có lịch đã đặt trên web. Anh Minh đặt lịch lẻ ngày 29/03 trước. Sau đó chị Hà đặt lịch lặp hằng tuần từ 22/03, chuỗi này có một buổi rơi vào 29/03, nhưng web không hỏi gì.

Nguyên nhân là hệ thống chỉ kiểm tra tuần đầu của lịch lặp. Lỗi đã được sửa. Cặp lịch trùng đã lưu vẫn còn và cần lễ tân xử lý (phần F và G).

## B. Kết quả tái hiện

Cả hai bước làm trên giao diện web, Phòng Sen, 09:00–10:00:

1. Đặt lịch đơn ngày 29/03/2027: HTTP 201, web báo "Đã đặt phòng".
2. Đặt lịch lặp hằng tuần từ 22/03/2027, 4 tuần: HTTP 201, web báo "Đã đặt 4 buổi hằng tuần", không hiện hộp thoại báo trùng.

Sau đó `node scripts/find-overlaps.js` báo `1 overlapping pair(s)`: id 4 (lịch đơn) và id 6 (buổi 29/03 của lịch lặp).

Incident không ghi giờ kết thúc và số tuần lặp, nên dùng giá trị mặc định của form (10:00 và 4 tuần).

Bằng chứng: `evidence/01-tai-hien-incident/`.

## C. Thử đảo ngược thứ tự

| Kịch bản | Thứ tự đặt | Kết quả thực tế | Có phát hiện trùng? |
|---|---|---|---|
| 1 | Theo incident.md: lịch đơn 29/03 trước, lịch lặp từ 22/03 sau | Cả hai đều đặt được (HTTP 201). Phòng Sen ngày 29/03 có hai lịch 09:00–10:00; `find-overlaps.js` báo 1 cặp | Không |
| 2 | Lặp trước, đơn sau (cùng phòng, ngày, giờ) | Lịch lặp đặt được 4 buổi (HTTP 201). Lịch đơn bị từ chối (HTTP 409), web báo "Phòng đã có người đặt trong giờ này"; `find-overlaps.js` báo 0 cặp | Có |

1. Lịch lặp tạo thành công: đủ 4 buổi 22/03, 29/03, 05/04, 12/04.
2. Khi đặt lịch đơn, hệ thống phát hiện trùng.
3. Thông báo: "Phòng đã có người đặt trong giờ này".
4. Dữ liệu không bị ghi sai: lịch đơn bị từ chối không được lưu, ngày 29/03 chỉ có một lịch.
5. Kết quả khác với incident: cùng hai lịch đó, chỉ đổi thứ tự đặt thì hệ thống chặn được.

Kịch bản 2 chạy cùng code nhưng trên database riêng, để không lẫn với dữ liệu tái hiện incident trong `server/data.db`.

Bằng chứng: `evidence/02-dao-thu-tu/`.

## D. Phân tích nguyên nhân

**Nguyên nhân gốc:** `server/index.js` dòng 156, trong vòng lặp kiểm tra từng tuần của lịch lặp.

```js
for (const candidateDate of candidateDates) {
  if (clashStmt.get(roomId, date, endTime, startTime)) {   // date = ngày bắt đầu, không phải candidateDate
```

Vòng lặp chạy qua từng tuần (`candidateDate`) nhưng câu truy vấn luôn nhận `date`, tức ngày bắt đầu. Tuần nào cũng nhận kết quả của tuần đầu, nên các tuần từ thứ hai trở đi không hề được kiểm tra.

Trong incident, chuỗi bắt đầu 22/03. Ngày 22/03 trống nên cả 4 tuần đều bị coi là trống, kể cả 29/03 đã có lịch đơn. API không trả `partialConflict`, vì vậy hộp thoại cảnh báo có sẵn trên web không hiện.

**Kiểm chứng** (trên database riêng):

| Phép thử | Đúng ra | Thực tế |
|---|---|---|
| Đơn ở tuần 3, rồi đặt lặp | Báo trùng tuần 3 | Đặt cả 4 tuần, tạo 1 cặp trùng |
| Hai lịch lặp lệch nhau một tuần | Báo trùng 3 tuần | Đặt cả 4 tuần, tạo 3 cặp trùng |
| Đơn ở tuần 1, rồi đặt lặp | Báo trùng tuần 1, còn 3 tuần trống | Báo nhầm "Tất cả các tuần được chọn đều đã có lịch đặt" |

Phép thử cuối cho thấy cùng một dòng code gây ra cả lỗi ngược lại: từ chối nhầm các tuần còn trống.

**Trả lời các câu hỏi phân tích:**

- **Logic kiểm tra nằm ở đâu?** Câu truy vấn `clashStmt` ở dòng 135–137, trong `POST /api/bookings`.
- **Lịch đơn và lịch lặp có dùng chung không?** Có, chung API và chung `clashStmt`. Khác nhau ở ngày truyền vào: lịch đơn (dòng 140) truyền đúng ngày của nó, lịch lặp (dòng 156) truyền sai.
- **Có phụ thuộc thứ tự đặt không?** Có. Mỗi buổi lặp được lưu thành một dòng riêng có ngày cụ thể, nên lịch đơn đặt sau vẫn bị phát hiện. Lịch lặp đặt sau thì chỉ tuần đầu được kiểm tra.
- **Có kiểm tra từng tuần không?** Có lặp qua từng tuần, nhưng lần nào cũng kiểm tra ngày bắt đầu.
- **So sánh giờ có đúng không?** Đúng. Điều kiện `start_time < giờ kết thúc mới AND end_time > giờ bắt đầu mới` chặn được 09:30–10:30 khi đã có 09:00–10:00, và vẫn cho đặt sát giờ 10:00–11:00.
- **Trạng thái, ngày, múi giờ?** Không phải nguyên nhân. Lịch đã hủy không giữ phòng, đúng quy định số 7 trong `AGENTS.md`. Ngày sinh ra đúng và giống nhau ở ba múi giờ đã thử.

**Vì sao test cũ không bắt được:** các test lịch lặp hiện có chỉ đặt vào những tuần còn trống.

Bằng chứng: `evidence/03-phan-tich-nguyen-nhan/kiem-chung-gia-thuyet.txt`.

## E. TDD

**Test mới:** `tests/recurring-overlap.api.test.js`, 9 test. Mỗi test chạy trên server và database tạm riêng.

| Test | Trước khi sửa |
|---|---|
| Lịch đơn ở tuần 2, đặt lặp sau: báo trùng đúng tuần đó và chưa đặt gì | FAIL (nhận 201, cần 409) |
| Chỉ tuần đầu bị trùng: báo đúng một tuần | FAIL (không có `partialConflict`) |
| Tuần sau chỉ giao một phần khung giờ: vẫn báo trùng | FAIL (nhận 201, cần 409) |
| Hai lịch lặp có tuần chung: báo đúng các tuần chung | FAIL (nhận 201, cần 409) |
| Người dùng đồng ý đặt phần còn lại: chỉ đặt tuần trống, giữ lịch cũ | FAIL (đặt 4 buổi, cần 3) |
| Mọi tuần đều trùng: từ chối cả chuỗi | PASS |
| Lặp trước, đơn sau: từ chối ở mọi tuần | PASS |
| Lịch sát giờ, khác phòng, khác ngày: vẫn đặt đủ các tuần | PASS |
| Lịch đã hủy không giữ phòng | PASS |

4 test PASS sẵn để giữ những hành vi đang đúng, tránh bị hỏng khi sửa.

**Kết quả trước khi sửa:** 36 test, 31 PASS, 5 FAIL. Cả 27 test cũ đều PASS.

**Commit 1:** `dd50236` – `test: reproduce recurring booking overlap`, chỉ có file test. Trước đó có commit mốc `83c09f0` – `chore: starting point`, vì thư mục ban đầu chưa có git.

Bằng chứng: `evidence/04-test-truoc-khi-sua/`.

**Bản sửa:** `server/index.js` dòng 156, truyền `candidateDate` thay cho `date`. Giao diện không cần sửa vì hộp thoại cảnh báo đã có sẵn.

**Kết quả sau khi sửa:** 36 test, 36 PASS, 0 FAIL. 5 test FAIL trước đó đều PASS; không sửa test nào.

**Commit 2:** `eabbfb7` – `fix: prevent recurring booking overlaps`, chỉ có `server/index.js`.

**Thử lại incident trên web** (code đã sửa, database tạm): đặt lịch lặp sau lịch đơn thì hộp thoại "Trùng lịch một số tuần" hiện ngày 29/03/2027 và hỏi có đặt 3 tuần còn trống không. Bấm đồng ý thì đặt đúng 3 buổi 22/03, 05/04, 12/04; lịch đơn giữ nguyên, 0 cặp trùng.

Bằng chứng: `evidence/05-test-sau-khi-sua/`, `evidence/06-web-sau-khi-sua/`.

## F. Kiểm tra dữ liệu

Chạy `node scripts/find-overlaps.js` trên `server/data.db`:

| Thời điểm | Số cặp trùng |
|---|---|
| Trước khi tái hiện incident | 0 |
| Sau khi tái hiện, trước khi sửa code | 1 |
| Sau khi sửa code | 1 (kết quả giống hệt, vẫn là cặp id 4 và 6) |

Bản sửa chỉ chặn lịch trùng mới, không đụng tới dữ liệu đã lưu. File `server/data.db` có mã md5 giống nhau trước và sau khi sửa, không có lịch nào bị xóa, hủy hay đổi giờ.

**Danh sách cần lễ tân xử lý thủ công:**

| Phòng | Ngày | Lịch thứ nhất | Lịch thứ hai |
|---|---|---|---|
| Phòng Sen | 29/03/2027 | id 4 – "Lịch đơn của anh Minh", 09:00–10:00, đặt trước | id 6 – "Lịch lặp của chị Hà", 09:00–10:00, đặt sau |

- Lịch bị ghi sai do lỗi là id 6: khi đặt chuỗi lặp, đáng lẽ hệ thống phải cảnh báo tuần 29/03.
- Ba buổi còn lại của chuỗi (22/03, 05/04, 12/04) không trùng với lịch nào.
- Cặp này do bước tái hiện ở phần B tạo ra. File dữ liệu của bài tập ban đầu chỉ có 3 lịch mẫu, không có sẵn cặp trùng thật nào.

**Trạng thái:** mới phát hiện, chưa xử lý.

Bằng chứng: `evidence/07-ra-soat-du-lieu/`.

## G. Hướng dẫn dành cho lễ tân

1. **Bản sửa có làm mất các cặp lịch trùng đã có không?** Không. Bản sửa chỉ ngăn việc đặt trùng từ nay về sau.
2. **Lịch trùng cũ có tự biến mất không?** Không. Cả hai lịch vẫn ở trạng thái "Đã đặt" cho đến khi có người xử lý.
3. **Cần làm gì khi hai nhóm cùng giữ một phòng?**
   - Mở màn `Phòng họp`, chọn ngày để xem phòng nào còn trống.
   - Liên hệ cả hai nhóm, thống nhất nhóm nào giữ phòng, nhóm nào chuyển. Lịch đặt trước là căn cứ tham khảo, không phải lý do để tự hủy lịch đặt sau.
   - Đặt chỗ mới cho nhóm chuyển trước, rồi mới hủy lịch cũ của họ trong `Lịch của tôi`.
   - Nếu lịch cần hủy là lịch lặp, chọn **"Chỉ hủy buổi này"**. Nút "Hủy các buổi còn lại" sẽ hủy luôn các tuần sau.
   - `Lịch của tôi` chỉ hiện lịch đặt dưới tên `Nam`. Nếu không thấy lịch cần hủy, báo kỹ thuật hỗ trợ, đừng hủy lịch khác thay thế.
4. **Có cần xác nhận với khách trước khi đổi lịch không?** Có, luôn luôn. Chưa có đồng ý của khách thì giữ nguyên cả hai lịch.

**Việc cần làm ngay:** Phòng Sen, 29/03/2027, 09:00–10:00, lịch của anh Minh và của chị Hà. Cặp này **chưa được xử lý**.

Danh sách lịch trùng do kỹ thuật cung cấp bằng `node scripts/find-overlaps.js`; lệnh này chỉ đọc, không thay đổi lịch.

## Giới hạn còn lại

Khi hộp thoại cảnh báo đang mở mà có người khác vừa đặt thêm một tuần trong chuỗi, bấm "Đặt các tuần còn trống" sẽ bỏ qua cả tuần đó, và web chỉ báo số buổi đã đặt. Trường hợp này không gây trùng phòng, có từ trước và chưa được xử lý trong bản sửa này.
