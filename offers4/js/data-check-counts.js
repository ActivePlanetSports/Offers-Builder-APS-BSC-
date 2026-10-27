// data-check-counts.js — цифры справа от значений в левых фильтрах (с учётом остальных фильтров)

// Сколько офферов подойдёт, если в фильтре skip выбрать данное значение
function countWith(list, skip, test) {
  return list.filter(o => offerMatches(o, skip) && test(o)).length;
}

function setOptionText(opt, text, n) {
  opt.textContent = text + ' (' + n + ')';
}

function updateFilterCounts(list) {
  document.querySelectorAll('#filters select[data-kind]').forEach(sel => {
    const kind = sel.dataset.kind;
    const key = sel.dataset.key;
    const skip = kind + ':' + key;
    const fill = kind === 'fill' ? FILL_FILTERS.find(f => f.id === key) : null;
    Array.from(sel.options).forEach(opt => {
      const base = opt.dataset.text;
      let test = () => true;
      if (kind === 'select' && opt.value) test = o => String(o[key] || '') === opt.value;
      if (fill && opt.value) test = o => fill.has(o) === (opt.value === 'yes');
      setOptionText(opt, base, countWith(list, skip, test));
    });
  });
}
