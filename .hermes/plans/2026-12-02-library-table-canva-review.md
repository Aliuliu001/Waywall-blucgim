# Vocabulary Library and Canva ZIP Implementation Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Nhập và kiểm tra từ bằng bảng; dùng nhanh lượt vừa nạp; xóa an toàn; nối ZIP Canva với ảnh công khai mà không tự phát sinh phí.

**Architecture:** Giữ ứng dụng HTML/JS hiện tại và luồng tra thư viện → xuất Wayground. Tách các hàm thuần về nhập bảng, quản lý thư viện và ghép ZIP khỏi DOM. Việc xuất bản ảnh là một phần riêng, chỉ triển khai sau khi xác minh nơi lưu, quyền truy cập và giới hạn miễn phí.

**Tech Stack:** Vanilla HTML/CSS/ES modules, localStorage, SheetJS hiện có; thư viện đọc ZIP sẽ được chọn và ghim phiên bản khi triển khai.

## Status and scope
- Planning only. Chưa sửa ứng dụng, chưa triển khai hoặc xác minh kết quả mới.
- Đây là kế hoạch hợp nhất cho 4 yêu cầu trong cuộc trao đổi; khi bắt đầu triển khai mới đồng bộ checklist sang `task.md` và ghi lỗi vào `bug.md`.
- Không bỏ các chức năng nhập, tra cứu, chỉnh sửa, sao lưu, chọn nghĩa hoặc xuất hiện có.

## Review of actual source
Inspected: `index.html`, `src/app.js`, `src/model.js`, `src/paste-import.js`, `src/library-match.js`, `src/vocabulary-output.js`, `package.json`, `task.md`.
- `index.html` chỉ có lời nhắc Canva; không có input ZIP hoặc bộ xuất bản ảnh.
- `src/app.js` nhập Excel thư viện rồi merge ngay, chưa có bảng nháp cho người dùng kiểm tra.
- Input thư viện là textarea theo English/IPA/Vietnamese/Image URL; chưa hỗ trợ hợp đồng STT/English/IPA/Vietnamese rõ ràng tại UI này.
- Thư viện có bảng sửa trực tiếp nhưng chưa có STT, tab lượt gần nhất hoặc xóa hàng loạt có xác nhận. Xóa từng dòng hiện không có xác nhận/hoàn tác.
- Chỉ hai khóa lưu library/output session; chưa lưu draft, latest IDs hoặc undo.
- Sao lưu hiện chỉ tải mảng thư viện; chưa có nút khôi phục. Hàm download revoke URL đồng bộ, có rủi ro tải không hoàn tất.
- Merge và inline edit chưa có cùng một cơ chế kiểm tra trùng; dữ liệu rỗng có thể ghi đè thông tin đã có. Chuẩn hóa hiện không gom khoảng trắng bên trong.
- Matcher đánh dấu ready dựa vào imageUrl, chưa yêu cầu nghĩa và URL hợp lệ. Cần thêm chặn xuất thay vì tuyên bố đủ dữ liệu khi thiếu nghĩa.
- Chưa xác minh hosting ảnh miễn phí, quyền upload hay giới hạn; không hứa ZIP tự tạo URL khi phần này chưa có.

## Settled rules
- Phân biệt apple / an apple / apples. Không tự bỏ mạo từ, số nhiều, hoặc thêm nhãn bat 1/bat 2.
- Khớp English + nghĩa sau chuẩn hóa hoa/thường và khoảng trắng; các nghĩa khác nhau vẫn là bản ghi riêng, cần chọn khi tạo bài.
- IPA không bắt buộc. Danh sách English-only được phép nhập, nhưng chưa có nghĩa/ảnh thì chưa đủ điều kiện xuất bài hoàn chỉnh.
- Thứ tự và dòng lặp của bài đang tạo được giữ nguyên, không dùng dedupe thư viện để cắt dòng bài.
- Thư viện hiện tại lưu trong trình duyệt, chưa phải dữ liệu chia sẻ đa máy. URL ảnh công khai không đồng nghĩa dữ liệu từ tự đồng bộ đa máy.

## Consolidated checklist / implementation sequence

### T1 — Bảng nhập có thể chỉnh trước khi lưu
**Files:** modify `index.html`, `styles.css`, `src/app.js`; create `src/library-import.js`, `tests/library-import.test.js`.
- [ ] Viết test đỏ cho English-only, TSV từ Excel, header aliases, STT/English/Vietnamese, STT/English/IPA/Vietnamese và URL ảnh tùy chọn.
- [ ] Tách parser, nhận tiêu đề VN/EN: STT, English/English word/Từ tiếng Anh, IPA, Vietnamese/Nghĩa/Nghĩa tiếng Việt, Image URL/URL ảnh.
- [ ] Bảng nháp chung: STT · English · IPA · Nghĩa tiếng Việt · URL ảnh; thêm dòng, xóa dòng, dán nhiều ô tại ô đang chọn.
- [ ] Cả Tạo đầu ra và Quản lý thư viện đều có bảng nhập rõ ràng theo mục đích; bài chỉ cần English thì chỉ bắt buộc English. Bổ sung từ thiếu cũng chuyển thành bảng, không popup từng trường.
- [ ] Excel nạp vào nháp, không lưu vào kho ngay; hiển thị số dòng hợp lệ/lỗi, chỉ lưu sau khi bấm Nạp vào thư viện.
- [ ] Nếu dữ liệu không có tiêu đề và số cột mơ hồ, yêu cầu chọn mẫu cột ngay trên bảng; không đoán nhầm IPA thành nghĩa.
- [ ] Nháp tự lưu và phục hồi sau refresh. Lỗi đọc file có thông báo tại đúng tab; giữ nháp cũ.
**Acceptance:** 20 dòng English thành đúng 20 dòng bảng; thêm IPA/nghĩa trực tiếp; Excel có STT không bị nhập STT thành English.

### T2 — Merge nhất quán và hai tab thư viện
**Files:** create `src/library-store.js`, `tests/library-store.test.js`; modify `src/app.js`, `index.html`.
- [ ] Test đỏ rồi triển khai normalization và merge theo ID/English+nghĩa, không xóa giá trị cũ chỉ vì ô nhập mới để trống.
- [ ] English-only không tự chọn một nghĩa trong nhiều nghĩa. Khi bổ sung nghĩa cho bản ghi chưa có nghĩa, dùng ID gốc hoặc yêu cầu chọn, không tạo bản sao âm thầm.
- [ ] Lưu `latestImportIds` có thứ tự và thời điểm; gồm cả từ mới lẫn từ được cập nhật của lượt nạp, mỗi ID chỉ xuất hiện một lần trong tab này.
- [ ] Hiện hai tab Vừa nạp gần nhất (N) / Toàn bộ thư viện (M), tự mở lượt gần nhất sau nạp thành công; lượt nạp rỗng/lỗi không làm mất lượt cũ.
- [ ] Tìm kiếm giới hạn trong tab đang xem, hiển thị số đang thấy/tổng của tab.
- [ ] Checkbox chọn từ + chọn tất cả trong phạm vi đang xem; nút Dùng các từ đã chọn để tạo bài; không tự thay bài đang làm nếu chưa xác nhận.
- [ ] STT gốc theo thứ tự toàn thư viện, không đổi do tìm kiếm. Nạp lại giữ ID/thứ tự cũ; từ mới nối cuối.
- [ ] Inline edit không được tạo xung đột trùng English+nghĩa; thông báo tại dòng. Sửa không đổi danh sách IDs của lượt vừa nạp.
**Acceptance:** kho có 100, nạp 20 gồm 5 trùng → kho 115, tab vừa nạp 20; refresh vẫn đúng; chọn 20 chỉ tạo bài 20 từ.

### T3 — Xóa an toàn và hoàn tác
**Files:** `src/library-store.js`, `tests/library-store.test.js`, `src/app.js`, `index.html`, `styles.css`.
- [ ] Dropdown Xóa theo khoảng STT / Xóa toàn bộ. Kiểm tra số nguyên, x≤y, trong phạm vi kho.
- [ ] Cố định danh sách ứng viên bằng IDs khi mở xem trước; hiển thị từ, nghĩa, checkbox và số được chọn. Không xóa khi mới đổi dropdown.
- [ ] Xác nhận lần cuối ghi rõ số từ; áp dụng cùng cơ chế an toàn cho xóa từng dòng.
- [ ] Lưu một snapshot hoàn tác trước xóa, có nút Hoàn tác lần xóa gần nhất tồn tại qua refresh. Xóa tiếp thay snapshot, cần nói rõ.
- [ ] Xóa chỉ bản ghi thư viện; KHÔNG xóa file ảnh công khai vì bài cũ có thể còn dùng URL.
- [ ] Xóa cập nhật latest IDs, bộ đếm, lựa chọn và tra lại bài đang làm; bài thiếu sau xóa phải hiển thị thiếu, không giữ trạng thái ready cũ.
**Acceptance:** tìm kiếm không đổi ý nghĩa STT 5–10; bỏ chọn một dòng thì chỉ xóa 5; hoàn tác khôi phục bản ghi/ID/thứ tự và lượt nạp trước xóa.

### T4 — Hợp đồng ghép ZIP Canva và bảng xem trước
**Files:** create `src/canva-zip.js`, `tests/canva-zip.test.js`; modify `src/app.js`, `index.html`, `styles.css`; add pinned local ZIP dependency.
- [ ] Chọn nguồn ghép: các từ vừa nạp, các từ đã chọn, hoặc danh sách thiếu của bài hiện tại. Chụp cố định danh sách ghép và thứ tự; không chạy theo bảng đang sắp xếp/tìm kiếm.
- [ ] Xuất bảng làm Canva: STT · English · Vietnamese · placeholder URL. STT trong bảng Canva là số ảnh của lượt xuất này, khác STT toàn kho nếu cần.
- [ ] Giữ manifest ghép STT ảnh → record ID + English + nghĩa; khi ảnh về không yêu cầu nạp lại từ.
- [ ] Đọc ZIP tại máy người dùng; bỏ thư mục/metadata; kiểm tra số đầu tên file theo thứ tự số, không theo thứ tự chữ hoặc vị trí file trong ZIP.
- [ ] Xem trước ảnh → từ/nghĩa; báo số thiếu, thừa, trùng số, tên không nhận diện; không tự dịch chuyển ghép khi thiếu 2.png.
- [ ] Chỉ chấp nhận raster được trình duyệt hỗ trợ sau decode; đặt giới hạn kích thước file, số ảnh và tổng giải nén trước triển khai; không render SVG/HTML không tin cậy.
- [ ] Tên lưu dùng English dễ đọc + ID ổn định để tránh trùng số/từ cùng English khác nghĩa. ZIP độc lập đổi tên chỉ là tiện ích phụ, không bắt buộc trong luồng chính.
**Acceptance:** ZIP 1.png,2.jpg,10.png ghép theo số; thiếu 2 phải báo; hai nghĩa bat không ghi đè nhau; đổi tab/refresh vẫn giữ manifest.

### T5 — Quyết định nơi lưu ảnh, sau đó mới nối xuất bản
**Files:** proposed `src/image-publisher.js`, `tests/image-publisher.test.js`, integration in `src/app.js`; backend paths TBD only after hosting decision.
- [ ] Xác minh tài khoản/kho đang có, kích thước trung bình và tổng ảnh; đọc giới hạn dung lượng, băng thông, file/repo và chính sách sử dụng của lựa chọn hosting.
- [ ] Đề xuất ưu tiên kho public miễn phí dùng URL ổn định nếu đáp ứng giới hạn; GitHub Pages là ứng viên chứ chưa kết luận thích hợp cho toàn kho.
- [ ] Không gắn PAT/key bí mật vào HTML/JS hoặc thư viện công khai. Nếu cần backend cấp quyền upload, phải có thiết kế xác thực trước; không mở endpoint upload công khai vô hạn.
- [ ] Không kích hoạt thẻ, R2 billing/overage hay gói trả phí. Nếu chưa có giải pháp tự upload an toàn và miễn phí, ghi blocker và đề xuất luồng hỗ trợ xuất bản ZIP thay vì nút Lưu giả thành công.
- [ ] Anh duyệt nơi lưu và cách cấp quyền trước khi nối upload thực tế.
- [ ] Nút Lưu ảnh vào thư viện chỉ ghi URL của ảnh đã xuất bản thành công; lưu theo ID, không theo chỉ số bảng hiện tại. Có tiến độ, retry phần lỗi; không báo xong toàn bộ nếu lỗi một phần.
- [ ] Kiểm tra URL mở không đăng nhập, đúng MIME và ảnh thật; thử import Wayground thực tế nếu có quyền. Không đồng nhất test URL HTTP với kiểm chứng Wayground.
**Gate:** Chưa đủ dữ liệu để hứa nạp ZIP tự động tạo URL lâu dài. T1–T4 có thể làm độc lập; T5 chỉ hoàn tất khi có bằng chứng hosting và upload.

### T6 — Sao lưu/khôi phục và kiểm thử hồi quy
**Files:** create `src/library-backup.js`, `tests/library-backup.test.js`; modify `src/app.js`, `index.html`, `src/library-match.js`, `tests/library-match.test.js` (use actual existing test names at execution), `package.json`, docs `task.md`, `bug.md`.
- [ ] Backup versioned bao gồm library, session, latest IDs, draft và manifest liên quan; hỗ trợ đọc backup mảng cũ. Không nhét Blob preview/base64 ảnh vào localStorage.
- [ ] Nút Khôi phục backup có preview + merge an toàn, không tự xóa kho hiện có. Tải backup trì hoãn revoke URL để không ngắt download.
- [ ] Chặn ready/export khi thiếu nghĩa, ảnh không có hoặc URL không hợp lệ; IPA vẫn tùy chọn. Lỗi mạng ảnh hiển thị rõ nhưng không xóa URL đã lưu.
- [ ] Chạy `npm test`, `npm run check`, `git diff --check`; thêm các module mới vào check. Test đỏ → triển khai → test xanh cho từng helper trước nối UI.
- [ ] Kiểm tra trình duyệt thật: dán Excel, sửa ô, reload, nạp lượt mới, tab/tìm kiếm, xóa/hoàn tác, backup/restore, ZIP mapping, thông báo lỗi; kiểm tra màn hình hẹp và bảng cuộn trong khung.
- [ ] Xuất XLSX rồi đọc lại bằng SheetJS đối chiếu số dòng, English/nghĩa/IPA/URL; giữ thứ tự và dòng lặp của bài.
- [ ] Khi triển khai mới cập nhật docs, cache-buster và kiểm tra URL live; không đánh dấu triển khai xong từ kết quả test local.

## Suggestions and priorities
**Cần đưa cùng đợt:** restore backup; undo deletion; prevent blank overwrites; persist latest IDs/draft; choose scope before generating bài; immutable image manifest.
**Chưa nên thêm:** quản lý chủ đề phức tạp, AI tự dịch, tài khoản nhiều người, đổi tên ZIP như bước bắt buộc. Những thứ này không giải quyết trực tiếp yêu cầu hiện tại.
**Phased delivery:** A=T1+T2; B=T3+T6; C=T4+T5 sau hosting gate. Anh có thể duyệt toàn bộ phạm vi nhưng hosting/cấp quyền/chi phí vẫn là cổng duyệt riêng.

## Approval and outstanding inputs
- [ ] Anh duyệt kế hoạch hợp nhất này trước khi code; tin nhắn mới nhất chỉ yêu cầu plan/review/suggest.
- [ ] Xác minh kho ảnh và cách upload an toàn; không xin token qua chat.
- [ ] Khi kiểm thử Canva thực tế, dùng ZIP mẫu thật của anh; fixture tạo cho test không thay thế kiểm chứng file Canva thật.
- [ ] Nếu cần Wayground đăng nhập để xác minh import, dùng cơ chế đăng nhập an toàn hoặc nhờ anh thử file; không tuyên bố end-to-end đã kiểm tra khi chưa có quyền.
