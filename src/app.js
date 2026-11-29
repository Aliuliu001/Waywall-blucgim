import { createQuestion } from './model.js';
import { parseQuestionPaste } from './paste-import.js';
import { validateQuestion } from './validation.js';
import { toBlooketCsv, toGimkitCsv, toWordwallText } from './exporters.js';
import { makeWaygroundWorkbook } from './wayground-xlsx.js';

const state = { questions: [] };
const fields = [
  ['question', 'Câu hỏi'],
  ['correctAnswer', 'Đáp án đúng'],
  ['extra0', 'Đáp án sai hoặc cách trả lời khác 1'],
  ['extra1', 'Đáp án sai hoặc cách trả lời khác 2'],
  ['extra2', 'Đáp án sai hoặc cách trả lời khác 3'],
];

const table = document.querySelector('#question-table');
const count = document.querySelector('#question-count');
const status = document.querySelector('#import-status');
const exportStatus = document.querySelector('#export-status');

function download(filename, text, type = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

async function runExport(action) {
  try {
    await action();
  } catch (error) {
    exportStatus.textContent = `Chưa thể xuất: ${error.message}`;
  }
}

function updateQuestion(row, key, value) {
  if (key === 'extra0' || key === 'extra1' || key === 'extra2') {
    const index = Number(key.slice(-1));
    const target = row.type === 'mc' ? 'wrongAnswers' : 'acceptedAlternatives';
    const values = [...row[target]];
    values[index] = value;
    row[target] = values.filter((entry) => entry?.trim());
    return;
  }
  row[key] = value;
}

function render() {
  table.replaceChildren();
  count.textContent = `${state.questions.length} câu`;

  for (const row of state.questions) {
    const tr = document.createElement('tr');
    const typeCell = document.createElement('td');
    const select = document.createElement('select');
    for (const [value, label] of [['mc', 'Trắc nghiệm'], ['fitb', 'Điền khuyết']]) {
      const option = new Option(label, value, false, row.type === value);
      select.add(option);
    }
    select.addEventListener('change', () => {
      const replacement = createQuestion({ ...row, type: select.value });
      Object.assign(row, replacement);
      render();
    });
    typeCell.append(select);
    tr.append(typeCell);

    for (const [key, label] of fields) {
      const cell = document.createElement('td');
      const input = document.createElement('textarea');
      input.rows = 2;
      input.setAttribute('aria-label', label);
      const index = key.startsWith('extra') ? Number(key.slice(-1)) : -1;
      input.value = index >= 0
        ? (row.type === 'mc' ? row.wrongAnswers[index] : row.acceptedAlternatives[index]) ?? ''
        : row[key] ?? '';
      input.placeholder = key.startsWith('extra') && row.type === 'fitb' ? 'Không bắt buộc' : label;
      input.addEventListener('input', () => {
        updateQuestion(row, key, input.value);
        renderValidation(row, validationCell);
      });
      cell.append(input);
      tr.append(cell);
    }

    const validationCell = document.createElement('td');
    renderValidation(row, validationCell);
    tr.append(validationCell);

    const deleteCell = document.createElement('td');
    const deleteButton = document.createElement('button');
    deleteButton.textContent = '🗑️ Xóa';
    deleteButton.className = 'danger';
    deleteButton.addEventListener('click', () => {
      state.questions = state.questions.filter((item) => item.id !== row.id);
      render();
    });
    deleteCell.append(deleteButton);
    tr.append(deleteCell);
    table.append(tr);
  }
}

function renderValidation(row, cell) {
  const errors = validateQuestion(row);
  cell.replaceChildren();
  const message = document.createElement('span');
  message.className = errors.length ? 'invalid' : 'valid';
  message.textContent = errors.length ? errors.join(' ') : '✓ Sẵn sàng';
  cell.append(message);
}

function addQuestion(type) {
  state.questions.push(createQuestion({ type, question: '', correctAnswer: '' }));
  render();
}

document.querySelector('#import-button').addEventListener('click', () => {
  try {
    const rows = parseQuestionPaste(document.querySelector('#paste-input').value);
    state.questions.push(...rows);
    status.textContent = rows.length ? `Đã thêm ${rows.length} câu vào bảng.` : 'Chưa có dòng nào để thêm.';
    render();
  } catch (error) {
    status.textContent = `Không thể đọc dòng này: ${error.message}`;
  }
});
document.querySelector('#add-mc-button').addEventListener('click', () => addQuestion('mc'));
document.querySelector('#add-fitb-button').addEventListener('click', () => addQuestion('fitb'));
document.querySelector('#export-blooket').addEventListener('click', () => runExport(() => {
  download('blooket-questions.csv', toBlooketCsv(state.questions));
  exportStatus.textContent = 'Đã tải CSV Blooket.';
}));
document.querySelector('#export-gimkit').addEventListener('click', () => runExport(() => {
  download('gimkit-questions.csv', toGimkitCsv(state.questions));
  exportStatus.textContent = 'Đã tải CSV Gimkit.';
}));
document.querySelector('#export-wayground').addEventListener('click', () => runExport(() => {
  if (!window.XLSX) throw new Error('Thư viện xuất Excel chưa tải xong. Vui lòng thử lại.');
  window.XLSX.writeFile(makeWaygroundWorkbook(state.questions, window.XLSX), 'wayground-questions.xlsx');
  exportStatus.textContent = 'Đã tải Excel Wayground.';
}));
document.querySelector('#copy-wordwall').addEventListener('click', () => runExport(async () => {
  await navigator.clipboard.writeText(toWordwallText(state.questions));
  exportStatus.textContent = 'Đã sao chép bài Wordwall.';
}));

render();
