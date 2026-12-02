export function normalizeEnglish(value) {
  return String(value ?? '').trim().toLocaleLowerCase('en');
}

export function rowsFromEnglishPaste(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((english, index) => ({ sourceIndex: index + 1, english: english.trim() }))
    .filter((row) => row.english);
}

function recordFor(entry) {
  return {
    id: String(entry.id ?? '').trim(),
    english: String(entry.english ?? '').trim(),
    ipa: String(entry.ipa ?? '').trim(),
    vietnamese: String(entry.vietnamese ?? '').trim(),
    imageUrl: String(entry.imageUrl ?? '').trim(),
  };
}

export function matchWordList(sourceRows, library) {
  const normalizedLibrary = library.map(recordFor);
  return sourceRows.map((source) => {
    const matches = normalizedLibrary.filter((entry) => normalizeEnglish(entry.english) === normalizeEnglish(source.english));
    const base = { sourceIndex: source.sourceIndex, english: source.english, ipa: '', vietnamese: '', imageUrl: '', selectedId: '', choices: [] };
    if (!matches.length) return { ...base, status: 'missing-word' };
    if (matches.length > 1) return { ...base, status: 'choose', choices: matches };
    const [match] = matches;
    if (!match.imageUrl) return { ...base, ...match, selectedId: match.id, status: 'missing-image' };
    return { ...base, ...match, selectedId: match.id, status: 'ready' };
  });
}

export function chooseMatch(row, selectedId) {
  const selected = row.choices.find((choice) => choice.id === selectedId);
  if (!selected) return row;
  return { ...row, ...selected, selectedId: selected.id, status: selected.imageUrl ? 'ready' : 'missing-image' };
}

export function unresolvedCount(rows) {
  return rows.filter((row) => row.status !== 'ready').length;
}
