import { matchWordList, chooseMatch, rowsFromEnglishPaste } from './library-match.js';
import { readyRowsToWaygroundQuestions, rowsToUrlTable } from './vocabulary-output.js';
import { makeWaygroundWorkbook } from './wayground-xlsx.js';

const STORAGE = { library: 'waywall-library-v1', session: 'waywall-output-session-v1' };
const state = { library: load(STORAGE.library, []), rows: load(STORAGE.session, []), activeTab: 'output' };

const $ = (selector) => document.querySelector(selector);
const outputStatus = $('#output-status');
const resultTable = $('#result-table');
const libraryTable = $('#library-table');

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save() {
  localStorage.setItem(STORAGE.library, JSON.stringify(state.library));
  localStorage.setItem(STORAGE.session, JSON.stringify(state.rows));
}
function text(value) { return String(value ?? '').trim(); }
function id() { return `word_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`; }
function download(filename, content, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a'); link.href = url; link.download = filename; link.click(); URL.revokeObjectURL(url);
}
function setTab(name) {
  state.activeTab = name;
  document.querySelectorAll('.tab').forEach((button) => button.classList.toggle('active', button.dataset.tab === name));
  document.querySelectorAll('.tab-panel').forEach((panel) => panel.classList.toggle('active', panel.id === `panel-${name}`));
}
function statusLabel(status) {
  return ({ ready: '✅ Đủ dữ liệu', choose: '🟡 Chọn nghĩa', 'missing-word': '🔴 Chưa có trong kho', 'missing-image': '🟠 Chưa có ảnh' })[status] ?? status;
}
function imgOrDash(url) {
  if (!url) return '—';
  const image = document.createElement('img'); image.src = url; image.alt = 'Ảnh từ'; image.className = 'thumb';
  image.onerror = () => { image.replaceWith(document.createTextNode('⚠️ URL ảnh không mở được')); };
  return image;
}
function createCell(value) { const cell = document.createElement('td'); if (value instanceof Node) cell.append(value); else cell.textContent = value; return cell; }
function rematchSession() {
  const source = state.rows.map((row, index) => ({ sourceIndex: row.sourceIndex ?? index + 1, english: row.english }));
  const rechecked = matchWordList(source, state.library);
  state.rows = rechecked.map((row, index) => {
    const previous = state.rows[index];
    if (row.status === 'choose' && previous?.selectedId) return chooseMatch(row, previous.selectedId);
    return row;
  });
  save(); renderResults(); renderMissing();
}
function renderResults() {
  resultTable.replaceChildren();
  const counts = { ready: 0, choose: 0, missing: 0 };
  state.rows.forEach((row, rowIndex) => {
    if (row.status === 'ready') counts.ready += 1;
    if (row.status === 'choose') counts.choose += 1;
    if (row.status === 'missing-word' || row.status === 'missing-image') counts.missing += 1;
    const tr = document.createElement('tr');
    tr.append(createCell(row.english), createCell(row.ipa || '—'));
    const meaning = document.createElement('td');
    if (row.status === 'choose') {
      const select = document.createElement('select');
      select.append(new Option('— Chọn nghĩa/ảnh —', ''));
      row.choices.forEach((choice) => select.append(new Option(`${choice.vietnamese || '(chưa có nghĩa)'}${choice.ipa ? ` · ${choice.ipa}` : ''}`, choice.id)));
      select.addEventListener('change', () => { state.rows[rowIndex] = chooseMatch(row, select.value); save(); renderResults(); renderMissing(); });
      meaning.append(select);
    } else meaning.textContent = row.vietnamese || '—';
    tr.append(meaning, createCell(imgOrDash(row.imageUrl)), createCell(row.imageUrl || '—'), createCell(statusLabel(row.status)));
    resultTable.append(tr);
  });
  $('#result-count').textContent = `${state.rows.length} dòng`;
  $('#result-summary').textContent = state.rows.length ? `Đủ: ${counts.ready} · Cần chọn nghĩa: ${counts.choose} · Thiếu từ/ảnh: ${counts.missing}. Không dòng nào bị tự bỏ khỏi danh sách.` : 'Chưa có danh sách cần tra.';
}
function renderMissing() {
  const box = $('#missing-list'); box.replaceChildren();
  const missing = state.rows.filter((row) => row.status === 'missing-word' || row.status === 'missing-image');
  if (!missing.length) { box.textContent = '✅ Bài đang làm đã đủ nghĩa và ảnh.'; return; }
  missing.forEach((row) => {
    const card = document.createElement('div'); card.className = 'missing-card';
    const heading = document.createElement('strong'); heading.textContent = `${row.english} — ${statusLabel(row.status)}`; card.append(heading);
    const fields = [['IPA (không bắt buộc)', row.ipa, 'ipa'], ['Nghĩa tiếng Việt', row.vietnamese, 'vietnamese'], ['URL ảnh công khai', row.imageUrl, 'imageUrl']];
    const inputs = {};
    fields.forEach(([label, value, key]) => { const input = document.createElement('input'); input.placeholder = label; input.value = value || ''; inputs[key] = input; card.append(input); });
    const button = document.createElement('button'); button.textContent = '💾 Lưu vào thư viện'; button.type = 'button';
    button.addEventListener('click', () => {
      if (!text(inputs.vietnamese.value)) { outputStatus.textContent = `Cần điền nghĩa tiếng Việt cho “${row.english}”.`; return; }
      const item = { id: row.selectedId || id(), english: row.english, ipa: text(inputs.ipa.value), vietnamese: text(inputs.vietnamese.value), imageUrl: text(inputs.imageUrl.value) };
      const existing = state.library.findIndex((entry) => entry.id === item.id || (entry.english.toLowerCase() === item.english.toLowerCase() && entry.vietnamese.toLowerCase() === item.vietnamese.toLowerCase()));
      if (existing >= 0) state.library[existing] = item; else state.library.push(item);
      rematchSession(); renderLibrary(); outputStatus.textContent = `Đã lưu “${item.english}” và ráp lại bài đang làm.`;
    });
    card.append(button); box.append(card);
  });
}
function renderLibrary() {
  libraryTable.replaceChildren();
  const needle = text($('#library-search').value).toLowerCase();
  const items = state.library.filter((entry) => !needle || `${entry.english} ${entry.vietnamese}`.toLowerCase().includes(needle));
  items.forEach((entry) => {
    const tr = document.createElement('tr');
    const inputCell = (key) => { const cell = document.createElement('td'); const input = document.createElement('input'); input.value = entry[key] || ''; input.addEventListener('change', () => { entry[key] = text(input.value); save(); rematchSession(); }); cell.append(input); return cell; };
    tr.append(inputCell('english'), inputCell('ipa'), inputCell('vietnamese'), inputCell('imageUrl'));
    const actions = document.createElement('td'); const remove = document.createElement('button'); remove.className = 'danger'; remove.textContent = '🗑️'; remove.title = 'Xóa từ này'; remove.addEventListener('click', () => { state.library = state.library.filter((item) => item.id !== entry.id); rematchSession(); renderLibrary(); }); actions.append(remove); tr.append(actions); libraryTable.append(tr);
  });
  $('#library-count').textContent = `${state.library.length} từ`;
}
function rowsFromLibraryPaste(value) {
  return String(value).split(/\r?\n/).map((line) => line.split('\t').map(text)).filter((cells) => cells.some(Boolean)).map(([english, ipa = '', vietnamese = '', imageUrl = '']) => ({ id: id(), english, ipa, vietnamese, imageUrl })).filter((entry) => entry.english);
}
function mergeLibrary(items) {
  let added = 0; let updated = 0;
  items.forEach((item) => {
    const existing = state.library.findIndex((entry) => entry.english.toLowerCase() === item.english.toLowerCase() && entry.vietnamese.toLowerCase() === item.vietnamese.toLowerCase());
    if (existing >= 0) { state.library[existing] = { ...state.library[existing], ...item, id: state.library[existing].id }; updated += 1; } else { state.library.push(item); added += 1; }
  });
  rematchSession(); renderLibrary(); return { added, updated };
}
function readExcel(file, callback) {
  if (!window.XLSX) throw new Error('Thư viện Excel chưa tải xong. Vui lòng thử lại.');
  const reader = new FileReader(); reader.onload = () => {
    const book = window.XLSX.read(reader.result, { type: 'array' }); const sheet = book.Sheets[book.SheetNames[0]];
    callback(window.XLSX.utils.sheet_to_json(sheet, { defval: '' }));
  }; reader.readAsArrayBuffer(file);
}
function headerValue(row, candidates) { const key = Object.keys(row).find((item) => candidates.includes(item.trim().toLowerCase())); return key ? row[key] : ''; }

$('.tabs').addEventListener('click', (event) => { const button = event.target.closest('.tab'); if (button) setTab(button.dataset.tab); });
$('#match-paste').addEventListener('click', () => { const rows = rowsFromEnglishPaste($('#word-paste').value); state.rows = matchWordList(rows, state.library); save(); renderResults(); renderMissing(); outputStatus.textContent = rows.length ? `Đã tra ${rows.length} dòng, giữ nguyên thứ tự và dòng lặp.` : 'Chưa có dòng nào để tra.'; });
$('#word-excel').addEventListener('change', (event) => { const file = event.target.files[0]; if (!file) return; readExcel(file, (data) => { const rows = data.map((row, index) => ({ sourceIndex: index + 1, english: text(headerValue(row, ['english', 'english word', 'word'])) })).filter((row) => row.english); state.rows = matchWordList(rows, state.library); save(); renderResults(); renderMissing(); outputStatus.textContent = `Đã đọc ${rows.length} dòng từ Excel.`; }); });
$('#add-missing').addEventListener('click', () => { setTab('add'); renderMissing(); });
$('#export-ready').addEventListener('click', () => { const incomplete = state.rows.filter((row) => row.status !== 'ready'); if (incomplete.length) { $('#export-status').textContent = `Chưa tải toàn bộ: còn ${incomplete.length}/${state.rows.length} dòng cần xử lý. Trang không tự bỏ dòng thiếu.`; return; } if (!state.rows.length) { $('#export-status').textContent = 'Chưa có danh sách để xuất.'; return; } window.XLSX.writeFile(makeWaygroundWorkbook(readyRowsToWaygroundQuestions(state.rows), window.XLSX), 'wayground-vocabulary.xlsx'); $('#export-status').textContent = `Đã tải Excel Wayground đủ ${state.rows.length} dòng.`; });
$('#copy-url-table').addEventListener('click', async () => { if (!state.rows.length) return; await navigator.clipboard.writeText(rowsToUrlTable(state.rows)); $('#export-status').textContent = 'Đã sao chép bảng gồm URL và trạng thái.'; });
$('#import-library').addEventListener('click', () => { const { added, updated } = mergeLibrary(rowsFromLibraryPaste($('#library-paste').value)); $('#library-status').textContent = `Đã nạp: ${added} từ mới, cập nhật ${updated} từ trùng.`; });
$('#library-excel').addEventListener('change', (event) => { const file = event.target.files[0]; if (!file) return; readExcel(file, (data) => { const items = data.map((row) => ({ id: id(), english: text(headerValue(row, ['english', 'english word', 'word'])), ipa: text(headerValue(row, ['ipa'])), vietnamese: text(headerValue(row, ['vietnamese', 'vietnamese meaning', 'meaning'])), imageUrl: text(headerValue(row, ['image url', 'url', 'image'])) })).filter((item) => item.english); const { added, updated } = mergeLibrary(items); $('#library-status').textContent = `Đã nạp Excel: ${added} từ mới, cập nhật ${updated} từ.`; }); });
$('#download-library').addEventListener('click', () => download('waywall-library-backup.json', JSON.stringify(state.library, null, 2), 'application/json'));
$('#library-search').addEventListener('input', renderLibrary);

renderResults(); renderMissing(); renderLibrary();
