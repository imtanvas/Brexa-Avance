// ── TIPO COLORS ────────────────────────────────
function getTipoColor(tipo) {
  const t = (tipo || '').toUpperCase().trim();
  const map = {
    'U301': '#f59e0b',
    'U302': '#1e3a5f',
    'U303': '#ec4899',
    'U304': '#60a5fa',
    'U305': '#9ca3af',
    'S3':   '#14532d',
    'S3.1': '#4ade80',
    'S4':   '#dc2626',
    'S5':   '#581c87',
    'S5.1': '#5eead4',
    'L1':   '#881337',
  };
  return map[t] || '#888888';
}

// ── FECHAMENTO ─────────────────────────────────
function fechGetTurno() {
  const now = new Date();
  const totalMin = now.getHours() * 60 + now.getMinutes();
  const diaInicio = 5 * 60 + 15;
  const diaFim    = 17 * 60 + 15;

  if (totalMin >= diaInicio && totalMin < diaFim) {
    return { nome: 'DIA', inicio: '05:15', fim: '17:15' };
  }

  return { nome: 'NOITE', inicio: '17:15', fim: '05:15' };
}

// ── GERAÇÃO DE CÓDIGO ──────────────────────────
function generateCode() {
  const db = loadDB();
  const keys = Object.keys(db).filter(k => k.startsWith('B'));
  const nums = keys.map(k => parseInt(k.slice(1))).filter(n => !isNaN(n));
  const next = nums.length ? Math.max(...nums) + 1 : 1;
  return 'B' + String(next).padStart(3, '0');
}

// ── CSV EXPORT ─────────────────────────────────
function exportCSV(record) {
  const headers = ['Data','Entrada','Saida','Turno','Operador','Tipo','NLote','Linha','QtdOriginal','TotalPerdas','QtdFinal','PerdaA_Queda','PerdaB_Perda','PerdaC_Quebra','Observacao','Status'];

  const perdaA = record.perdas.filter(p=>p.cat==='A').reduce((s,p)=>s+p.qty,0);
  const perdaB = record.perdas.filter(p=>p.cat==='B').reduce((s,p)=>s+p.qty,0);
  const perdaC = record.perdas.filter(p=>p.cat==='C').reduce((s,p)=>s+p.qty,0);

  const row = [
    record.data, record.entrada, record.saida, record.turno, record.operador,
    record.tipo, record.lote, record.linha,
    record.qty, record.totalPerdas, record.qtyFinal,
    perdaA, perdaB, perdaC,
    `"${record.obs || ''}"`, record.status
  ];

  const existing = window._csvData || headers.join(',') + '\n';
  window._csvData = existing + row.join(',') + '\n';
}