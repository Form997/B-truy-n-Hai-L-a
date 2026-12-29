# BỘ TRUYỆN HAI LÚA

> **V2.0 Preview — bản phát hành sớm, tiếp tục hoàn thiện.**

Dự án lưu giữ và tổ chức bộ truyện Hai Lúa theo từng phần nhỏ, chuẩn bị dữ liệu phân vai cho hệ thống đọc truyện AI giọng Nam Bộ.

## Trạng thái

- Bản thảo gốc: đã có bản sao làm việc ngoài GitHub.
- Phân tách: 228 phần nội dung trong gói V1.
- Phân vai tự động: gói V2, có nhãn cần rà soát thủ công.
- Âm thanh WAV/MP3: **chưa sản xuất và chưa kiểm định**.
- Giao diện đọc và đối chiếu cục bộ đã có bản thử trong nhánh này.

## Tải dữ liệu

Gói V1/V2 hiện được cung cấp trong cuộc trò chuyện ChatGPT của chủ dự án; **chưa được tải lên repository hoặc GitHub Releases**. Không coi repository này là kho lưu trữ đầy đủ cho tới khi tệp nguồn được tải lên và đối chiếu.

## Quy trình cập nhật

1. Bảo tồn nguyên văn bản thảo gốc.
2. Rà soát từng phần, nhãn thoại và nhân vật.
3. Thử nghiệm giọng đọc Nam Bộ trầm ấm, tránh chói/đanh/méo tiếng.
4. Nghe đối chứng và ghi kết quả kiểm định.
5. Phát hành V3.0 sau khi có đủ bằng chứng nghiệm thu.

## Quy tắc phiên bản

- `V2.0 Preview`: công bố trạng thái dự án, **không tuyên bố hoàn thiện**.
- `V3.0.0`: chỉ gắn tag/release sau khi đã kiểm thử và nghiệm thu.

## Lưu ý

Không tự ý công bố bản thảo gốc, giọng nhân vật hoặc tài liệu chưa được xác nhận quyền phát hành. Chỉ sử dụng âm thanh, hình ảnh, nhạc có quyền sử dụng phù hợp.

## Thực hành biên tập ngoại tuyến

Mở `index.html` cạnh `reader.js`. Không cần máy chủ. Chọn TXT UTF-8 cho một phần hoặc JSON UTF-8 cho nhiều phần. Dùng bản sao làm việc. Mẫu sau minh họa định dạng nhập, không chứa truyện gốc.

```json
{"format":"hai-lua/review-1","parts":[
  {"id":"001","title":"Thử âm","role":"Người kể","text":"Câu thử do phòng đọc soạn.","note":"","status":"pending"}
]}
```

1. Tìm tên vai không dấu. Đối chiếu từng câu với nguồn. Trường lời giữ nguyên, mọi nhận xét viết trong ghi chú.
2. Mở bản thu cục bộ cho phần hiện tại hoặc chọn giọng Việt do thiết bị cung cấp. Nếu thiếu giọng cục bộ, nút đọc thử bị khóa. Không có dịch vụ chuyển giọng trên mạng.
3. Ghi thời điểm, chữ cần sửa, cách đọc và người kiểm tra. Chọn Chưa duyệt, Cần sửa hoặc Đã đối chiếu. Lọc lại các phần cần sửa.
4. Tải bản duyệt JSON, mở lại và so khớp tổng số phần, ID, nguyên văn và ghi chú. Lưu bản thu riêng. Liên kết âm thanh hết hiệu lực khi đóng trang.

Giới hạn 12 MiB và 1.500 phần mỗi lần mở. Bản xuất chỉ gồm các trường trong mẫu. Mã phần được chuẩn hóa thành chuỗi. Nếu gói khác cấu trúc, giữ bản gốc để chuyển đổi riêng. Chưa kiểm tra trên gói V1/V2 thật.

Chạy `python test_reader.py` sau khi cài Playwright và Chromium. Có thể đặt CHROMIUM_PATH trỏ tới trình duyệt đã cài. Kiểm thử dùng 228 phần giả lập. Nghiệm thu giọng và quyền phát hành là bước riêng.
