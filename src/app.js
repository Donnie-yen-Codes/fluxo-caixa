const STORAGE_KEY = 'fluxo-caixa-transactions';

let transactions = [];
let filter = 'todas';
let search = '';
let tipoAtivo = 'receita';
let editingId = null;

const list = document.getElementById('tbody-lancamentos');
const form = document.getElementById('novo-lancamento');
const segmented = form.querySelectorAll('.seg-btn');
const submitBtn = form.querySelector('.btn-primary');
const valorInput = document.getElementById('valor');
const descricaoInput = document.getElementById('descricao');
const categoriaInput = document.getElementById('categoria');
const dataInput = document.getElementById('data');
const buscaInput = document.getElementById('busca');
const tabs = document.querySelectorAll('.tab');

function loadTransactions () {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveTransactions () {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  } catch (e) {
    alert('Não foi possível salvar os dados no navegador. Verifique o espaço disponível.');
  }
}

function money (value) {
  return 'R$ ' + Number(value || 0).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatDate (iso) {
  if (!iso) return '-';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function todayIso () {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}

function setTipoAtivo (tipo) {
  tipoAtivo = tipo;
  segmented.forEach(b => {
    b.classList.toggle('active', b.dataset.tipo === tipo);
  });
}

function resetFormState () {
  form.reset();
  editingId = null;
  setTipoAtivo('receita');
  if (dataInput) dataInput.value = todayIso();
  if (submitBtn) {
    submitBtn.textContent = 'Registrar';
    submitBtn.classList.remove('editing');
  }
}

function addTransaction (tipo, valor, descricao, categoria, data) {
  transactions.unshift({
    id: Date.now() + Math.random().toString(36).slice(2, 9),
    tipo,
    valor: Math.round(parseFloat(valor) * 100) / 100,
    descricao: descricao.trim(),
    categoria,
    data
  });
  saveTransactions();
  render();
}

function updateTransaction (id, tipo, valor, descricao, categoria, data) {
  const idx = transactions.findIndex(t => t.id === id);
  if (idx === -1) return;
  transactions[idx] = {
    ...transactions[idx],
    tipo,
    valor: Math.round(parseFloat(valor) * 100) / 100,
    descricao: descricao.trim(),
    categoria,
    data
  };
  saveTransactions();
  render();
}

function startEditTransaction (id) {
  const item = transactions.find(t => t.id === id);
  if (!item) return;

  editingId = item.id;
  setTipoAtivo(item.tipo);
  valorInput.value = item.valor;
  descricaoInput.value = item.descricao;
  categoriaInput.value = item.categoria;
  dataInput.value = item.data || todayIso();

  if (submitBtn) {
    submitBtn.textContent = 'Salvar alteração';
    submitBtn.classList.add('editing');
  }
  valorInput.focus();
}

function removeTransaction (id) {
  if (editingId === id) resetFormState();
  transactions = transactions.filter(t => t.id !== id);
  saveTransactions();
  render();
}

function saldoAtual () {
  return transactions.reduce((sum, t) => sum + t.valor * (t.tipo === 'receita' ? 1 : -1), 0);
}

function saldoEntradas () {
  return transactions.filter(t => t.tipo === 'receita').reduce((sum, t) => sum + t.valor, 0);
}

function saldoSaidas () {
  return transactions.filter(t => t.tipo === 'despesa').reduce((sum, t) => sum + t.valor, 0);
}

function comprometimento () {
  const entradas = saldoEntradas();
  if (entradas <= 0) return 0;
  return Math.max(0, Math.min(100, (saldoSaidas() / entradas) * 100));
}

function matchesFilters (t) {
  if (filter === 'receitas' && t.tipo !== 'receita') return false;
  if (filter === 'saidas' && t.tipo !== 'despesa') return false;
  if (search) {
    const q = search.toLowerCase();
    if (!t.descricao.toLowerCase().includes(q) && !t.categoria.toLowerCase().includes(q)) return false;
  }
  return true;
}

function render () {
  const rows = transactions.filter(matchesFilters);
  list.innerHTML = '';

  if (rows.length === 0) {
    const empty = document.createElement('tr');
    empty.className = 'empty-state';
    const tdEmpty = document.createElement('td');
    tdEmpty.colSpan = 5;
    tdEmpty.textContent = 'Nenhum lançamento encontrado';
    empty.appendChild(tdEmpty);
    list.appendChild(empty);
  } else {
    rows.forEach(t => {
      const tr = document.createElement('tr');

      const tdDesc = document.createElement('td');
      tdDesc.textContent = t.descricao;

      const tdCat = document.createElement('td');
      const catTag = document.createElement('span');
      catTag.className = 'cat-tag';
      catTag.textContent = t.categoria;
      tdCat.appendChild(catTag);

      const tdData = document.createElement('td');
      tdData.className = 'data-cell';
      tdData.textContent = formatDate(t.data);

      const tdValor = document.createElement('td');
      tdValor.className = t.tipo === 'receita' ? 'valor-cell positivo' : 'valor-cell negativo';
      tdValor.textContent = (t.tipo === 'receita' ? '+' : '-') + money(t.valor);

      const tdAca = document.createElement('td');
      tdAca.className = 'acao-cell';

      const editBtn = document.createElement('button');
      editBtn.className = 'action-btn edit-btn';
      editBtn.type = 'button';
      editBtn.title = 'Editar lançamento';
      editBtn.setAttribute('aria-label', 'Editar lançamento');
      editBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';
      editBtn.addEventListener('click', () => startEditTransaction(t.id));

      const delBtn = document.createElement('button');
      delBtn.className = 'action-btn delete-btn';
      delBtn.type = 'button';
      delBtn.title = 'Remover lançamento';
      delBtn.setAttribute('aria-label', 'Remover lançamento');
      delBtn.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6v12"/><path d="M16 6v12"/><path d="M5 6l1 14h12l1-14"/></svg>';
      delBtn.addEventListener('click', () => removeTransaction(t.id));

      tdAca.appendChild(editBtn);
      tdAca.appendChild(delBtn);

      tr.appendChild(tdDesc);
      tr.appendChild(tdCat);
      tr.appendChild(tdData);
      tr.appendChild(tdValor);
      tr.appendChild(tdAca);
      list.appendChild(tr);
    });
  }

  const total = saldoAtual();
  const saldoTotalEl = document.getElementById('saldo-total');
  saldoTotalEl.textContent = money(total);
  saldoTotalEl.style.color = total < 0 ? 'var(--danger)' : 'var(--text)';

  document.getElementById('saldo-entrada').textContent = money(saldoEntradas());
  document.getElementById('saldo-saida').textContent = money(saldoSaidas());

  const comp = comprometimento();
  document.getElementById('comp-fill').style.width = comp + '%';
  document.getElementById('comp-percent').textContent = comp.toFixed(1) + '%';
}

segmented.forEach(btn => {
  btn.addEventListener('click', () => {
    setTipoAtivo(btn.dataset.tipo);
  });
});

form.addEventListener('submit', e => {
  e.preventDefault();
  const valor = parseFloat(String(valorInput.value).replace(',', '.'));
  if (isNaN(valor) || valor <= 0) {
    valorInput.focus();
    return;
  }
  const descricao = descricaoInput.value.trim();
  if (!descricao) {
    descricaoInput.focus();
    return;
  }
  const data = dataInput.value || todayIso();

  if (editingId) {
    updateTransaction(editingId, tipoAtivo, valor, descricao, categoriaInput.value, data);
  } else {
    addTransaction(tipoAtivo, valor, descricao, categoriaInput.value, data);
  }
  resetFormState();
});

buscaInput.addEventListener('input', () => {
  search = buscaInput.value.trim();
  render();
});

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    filter = tab.dataset.filtro;
    render();
  });
});

document.getElementById('exportar-csv').addEventListener('click', () => {
  if (transactions.length === 0) {
    alert('Não há lançamentos para exportar.');
    return;
  }

  const header = 'Tipo;Valor;Descrição;Categoria;Data\n';
  const rows = transactions.map(t =>
    [
      t.tipo === 'receita' ? 'Receita' : 'Despesa',
      t.valor.toFixed(2).replace('.', ','),
      '"' + t.descricao.replace(/"/g, '""') + '"',
      t.categoria,
      formatDate(t.data)
    ].join(';')
  );

  const blob = new Blob(['\uFEFF' + header + rows.join('\n')], {
    type: 'text/csv;charset=utf-8;'
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'fluxo-caixa-' + todayIso() + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
});

// Suporte opcional para Backup e Restauração em JSON (caso adicione os botões no HTML)
const exportBackupBtn = document.getElementById('exportar-backup');
if (exportBackupBtn) {
  exportBackupBtn.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(transactions, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup-fluxo-caixa-' + todayIso() + '.json';
    document.body.appendChild(a);
