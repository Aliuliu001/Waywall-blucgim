# Simplified Library Workflow — Frame V4 Implementation Plan

> **For Hermes:** Use subagent-driven-development skill to implement this plan task-by-task.

**Goal:** Giảm số nút và làm rõ thứ tự thao tác; đưa Excel và ZIP Canva lên đầu; dùng bố cục/màu Joy Fee Check Frame V4, xóa gọn và chọn tất cả ngay đầu bảng.

**Architecture:** Giữ vanilla HTML/CSS/JS và các hàm quản lý thư viện, ghép ZIP, xuất Wayground đang có. Chỉ tổ chức lại màn hình và gom đường nhận file (click/kéo thả) vào cùng handler; giữ nguyên khóa localStorage, ID bản ghi và manifest cố định. Không sao chép nghiệp vụ kế toán từ Frame V4.

**Tech Stack:** HTML, CSS, ES modules, SheetJS, JSZip, Node test runner.

## Status / evidence
- IMPLEMENTED locally on 2026-12-02 after Ngọc Trương approved the layout. The app now has the three-task tab order, compact Canva/delete areas, header select-all and backup/restore in a collapsible section.
- Local checks: `npm test` (40 passed), `npm run check`, `git diff --check`; browser interaction covered tab switching, filtered selection/full/partial header state, delete preview, delete/undo and reload persistence.
- Deployment is recorded only after the GitHub push, Pages build and public-page asset check complete.
- Đã xem hai ảnh của anh và đọc `index.html`, `src/app.js`, `context.md`, kế hoạch thư viện trước; tham khảo trực tiếp `/home/ubuntu/joyfeecheck-frame4/css/style.css`.
- Hiện tab Thư viện đang gom nhập nháp, sao lưu, danh sách kho, xóa và Canva thành nhiều khối dọc. Có select-all nhưng nằm ngoài header bảng. Canva có 4 nút và chữ manifest không giải thích.
- `src/app.js` hiện tách `word-excel` (tra kho để tạo bài) và `library-excel` (nhập vào nháp). Không được nhập nhằng hai mục đích khi gom giao diện.
- ZIP hiện CHỈ kiểm tra/đổi tên; không xuất bản ảnh hoặc tạo URL công khai. Chưa được trình bày như kéo ZIP là có URL.
- `context.md` và kế hoạch cũ có mô tả trước lần triển khai vừa rồi; không dùng các dòng trạng thái cũ để kết luận tính năng hiện tại thiếu. Khi thực hiện cần đồng bộ tài liệu theo code thật.

## Proposed screen structure
### Navigation, theo thứ tự dễ hiểu nhưng không bắt làm tuần tự
1. **📥 Nhập từ & ảnh**: hai ô kéo thả ở đầu màn hình, dưới là bảng nháp 5 cột.
2. **📚 Chọn từ trong kho**: Vừa nạp / Tất cả, tìm kiếm, bảng sửa trực tiếp, chọn từ.
3. **📤 Tạo & tải bài**: giữ dán danh sách English hoặc Excel để tra kho, chọn nghĩa khi trùng English, xem kết quả và xuất.
- Dùng tên có hành động. Không bắt người đã có kho quay lại bước nhập hoặc xử lý Canva.
- Chức năng Bổ sung từ thiếu hiện có vẫn truy cập được từ kết quả tạo bài; không bỏ chỉ vì gỡ tab Bổ sung cũ.
- Sao lưu/khôi phục nằm trong khu vực phụ thu gọn trên đầu trang, không xen trong hàng nút nhập.

### Tab Nhập từ & ảnh
- Đầu hàng desktop: **Ô Excel từ vựng** bên trái + **Ô ZIP ảnh Canva** bên phải. Mobile xếp dọc. Hai ô có icon, loại file, lời nhắc kéo thả hoặc bấm chọn; hiện tên file và trạng thái sau nhận.
- Excel `.xlsx/.xls/.csv` đi vào bảng nháp, KHÔNG tự lưu kho. Giữ dán từ Excel, sửa trực tiếp, thêm/xóa dòng. Một nút chính **💾 Nạp vào kho** sau bảng.
- ZIP `.zip` chỉ đọc/kiểm tra khi có danh sách ghép cố định. Kéo thả hoặc click dùng cùng quy tắc.
- Khi chưa có danh sách ghép, không tự đoán theo thứ tự kho hiện tại. Thông báo rõ và dẫn đến **📋 Chuẩn bị danh sách Canva**. Giữ file trong bộ nhớ nếu an toàn, không báo đã ghép; refresh yêu cầu chọn lại ZIP.
- Phần Canva mở theo nhu cầu, thay từ kỹ thuật “manifest” bằng “Danh sách ghép ảnh Canva”. Gộp tạo + tải danh sách thành một hành động có chủ đích; giữ manifest nội bộ qua refresh.
- Chuẩn bị danh sách yêu cầu nguồn cụ thể (vừa nạp / đang chọn / thiếu ảnh). Chụp ID + thứ tự trước khi xuất; không tái tạo ngầm khi thả ZIP, đổi tab hay tìm kiếm.
- Sau ZIP hợp lệ, hiện số ảnh khớp và một nút **📦 Tải ZIP đã đổi tên**. Nếu thiếu/trùng/thừa, hiện lỗi và hướng sửa, không cho tải kết quả sai.
- Luôn ghi ngắn: “ZIP giúp ghép/đổi tên ảnh; chưa đưa ảnh lên mạng và chưa tạo URL ảnh.” Ẩn nút chưa dùng được hoặc disable kèm lý do; không giấu đường đi tiếp.
- Từ chưa có ảnh vẫn được lưu trong kho; chặn xuất bài hoàn chỉnh như hiện tại nếu thiếu nghĩa/URL hợp lệ.

### Frame V4 visual spec
- Nền `#F6F3EE`, card trắng `#FFFFFF`, viền `#E3DED4`, chữ chính `#2E2A24`, nâu chính `#5C4A3A`, hover `#4A3B2E`, nền nhấn `#E8DCC8`.
- Header nâu gọn, thanh tab trắng với trạng thái active rõ; bảng rộng trong khung, header cố định và cuộn nội bộ. Không lấy nguyên padding rộng hoặc quy tắc overflow của màn hình kế toán.
- Dùng font hệ thống/Inter fallback, nút hành động chính nổi hơn nút phụ; spacing gọn, số liệu không tràn. Text phụ quan trọng phải đủ tương phản, không áp dụng máy móc màu muted nhạt của mẫu.
- Ưu tiên diện tích cho bảng, không tạo các card trống cao hoặc hàng nút dày đặc.

### Compact safe delete
- Trong tab Chọn từ trong kho, một thanh nhỏ: `🗑️ Xóa từ STT [ ] đến [ ]  [Xem trước]  [↩️ Hoàn tác]`.
- Desktop cùng hàng khi đủ chỗ, không dùng card cao riêng. STT là STT toàn kho, không phải vị trí sau tìm kiếm.
- Preview chỉ mở khi yêu cầu, cuộn trong khung; giữ checkbox bỏ chọn mục cần giữ và xác nhận ghi rõ số từ.
- Xóa toàn bộ giữ trong mục mở rộng, không đặt cạnh nút thường dùng; vẫn có preview/chọn tất cả/bỏ chọn và xác nhận, không xóa ngay.
- Giữ xóa từng dòng, ID cố định, undo tồn tại qua reload; không xóa ảnh công khai.

### One header select-all
- Chuyển checkbox `#select-all` vào ô header đầu tiên, bỏ checkbox tổng cũ ngoài bảng.
- Bấm lần đầu chọn toàn bộ kết quả của tab + tìm kiếm hiện hành; bấm lại bỏ chọn phạm vi đó. Không chỉ chọn các hàng đang nhìn thấy trong khung cuộn.
- Ba trạng thái: chưa chọn / chọn một phần / chọn hết. Khi chọn một phần, bấm sẽ chọn hết.
- Không tự xóa lựa chọn ngoài kết quả lọc. Hiện “Đã chọn N từ” theo toàn bộ lựa chọn để tránh xuất nhầm từ ẩn; nút tạo bài ghi số lượng. Có thể cung cấp thao tác phụ xóa mọi lựa chọn nếu có từ ẩn, không thêm select-all thứ hai.
- Rỗng thì disable; keyboard và label vẫn dùng được.

## Implementation tasks (after approval)
### T1 — Verify baseline and add failing acceptance tests
**Files:** `tests/library-workflow.test.js`, `tests/canva-zip.test.js`; create `tests/ui-workflow.test.js` if needed.
1. Read `package.json`, existing tests and full `src/app.js`, `styles.css`; run `npm test` and `npm run check` to record real baseline, not quoted historical test count.
2. Write/run failing tests for shared file dispatch, select-all partial/full/filtered/empty, immutable Canva batch and invalid ZIP/Excel non-destructive behavior.
3. Keep pure helper tests separate from real-browser layout verification.

### T2 — Frame V4 layout and tab organization
**Files:** `index.html`, `styles.css`, `src/app.js`.
1. Apply scoped design tokens and compact header/nav; place two upload zones at top of import tab.
2. Move existing controls without dropping data/actions, including missing-word completion and backup restore.
3. Preserve IDs where possible; update selector handlers together and verify tab switches.
4. Run tests/check; inspect browser widths 1440, 1024 and 390 px; no whole-page horizontal overflow, table scroll stays in frame.

### T3 — Shared drag/drop and input path
**Files:** `src/app.js`; proposed `src/file-input.js`, `tests/file-input.test.js`.
1. Red tests: valid Excel to draft; valid ZIP to its handler; wrong file type/multiple files rejected clearly; drop does not navigate browser; read failure preserves draft/library/manifest.
2. Extract reusable file accept/dispatch helpers; click and drop call same code; allow reselecting same file.
3. Handle dragenter/dragleave highlighting without flicker; stop browser default only where appropriate.
4. Browser-test actual Excel and ZIP drop, click fallback, cancel, malformed file and replace-file behavior.

### T4 — Progressive Canva workflow
**Files:** `src/app.js`, `src/canva-zip.js`, `index.html`, `tests/canva-zip.test.js`.
1. Red tests for ZIP without mapping, stale mapping after source edits, missing/duplicate numbers, partial validation and no fake public URLs.
2. Implement visible next-action states, one create/download preparation action, preview/result-specific download.
3. Preserve internal mapping across reload. Replacing a batch must invalidate earlier ZIP results; changing visible list must not silently replace a batch.
4. Test automatic actions do not save to library or overwrite existing image URLs. Test real Canva sample when available; synthetic fixtures do not prove real Canva compatibility.

### T5 — Header selection and compact deletion
**Files:** `src/app.js`, `index.html`, `styles.css`, `tests/library-workflow.test.js`, proposed `tests/ui-workflow.test.js`.
1. Red tests for header toggle and scope rules above; regression tests range validation, uncheck-before-delete, undo/reload and filtered STT.
2. Implement header checkbox + indeterminate + selected count; compact delete toolbar and on-demand preview.
3. Test 20 words, search to 5, select 5, clear selection in filtered scope; hidden selections must stay visible in count. Test range 5–10 with one excluded deletes exactly 5.
4. Verify labels and focus for icon controls; deletion never executes merely by changing input/dropdown.

### T6 — Regression, docs and deployment gate
**Files:** `README.md`, `context.md`, `task.md`, `bug.md`, cache references in `index.html`.
1. Run `npm test`, `npm run check`, `git diff --check`; fix all new failures.
2. Real browser: import → edit → explicit save → latest/all → select → create/export; separate direct English/Excel lookup of existing library without Canva; save/reload/backup/merge restore; delete/undo; Canva mapping/errors.
3. Reload must preserve library, draft, latest IDs, output rows and manifest without migration loss; test using a copied storage fixture, not deleting real user data.
4. Compare exported XLSX data via SheetJS: count/order/meanings/image URLs match results. Keep current no-export-on-incomplete behavior.
5. Update stale docs and tracker using verified state; record actual bugs fixed, not only CSS preferences.
6. Only after approved scope and verification: commit/push, bump cache references, wait for Pages built and check live UI/assets. Report actual checks and remind Ctrl+Shift+R.

## Boundaries / risk controls
- No library data reset or storage key rename. No mandatory re-import, Canva step, login, framework migration or new hosting service.
- No secret in frontend; no paid services/card/billing activation.
- Dropping a ZIP is not uploading to the internet. Permanent/public URL publishing remains a separately approved blocker/workstream.
- Tạo bài workflow remains available directly when library already has data; numbered tabs are guidance, not locked steps.
- No broad rewrite of matching/export/business logic. Latest user UI requirements supersede only UI parts of the prior plan; its safe merge/backup/mapping boundaries remain.

## Approval
Pending approval of this proposed layout and workflow. No implementation/deployment authorized by this planning request.
