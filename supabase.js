// ── SUPABASE — credenciais e funções de sync ──────
// supaOpen, supaClose, supaFechamento, supaRitorai, supaManutencao

const SUPA_URL = 'https://yggeuokmvagjhrlzeyqq.supabase.co';
const SUPA_KEY = 'sb_publishable_QMm0UWWPL5CFlIxdCf_qqw_gFqsIV01';

// Abre lote no Supabase — retorna o id gerado
async function supaOpen(lot) {
  try {
    const row = {
      code:    lot.code,
      tipo:    lot.tipo,
      qty:     lot.qty,
      linha:   lot.linha,
      entrada: lot.entrada,
      data:    lot.data,
      status:  'ATIVO'
    };
    const res = await fetch(`${SUPA_URL}/rest/v1/lotes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPA_KEY,
        'Authorization': `Bearer ${SUPA_KEY}`,
        'Prefer': 'return=representation'
      },
      body: JSON.stringify(row)
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data[0]?.id || null;
  } catch(e) {
    console.error('supaOpen erro:', e);
    return null;
  }
}

// Finaliza lote no Supabase pelo id
async function supaClose(supaId, record) {
  try {
    const perdaA = record.perdas.filter(p=>p.cat==='A').reduce((s,p)=>s+p.qty,0);
    const perdaB = record.perdas.filter(p=>p.cat==='B').reduce((s,p)=>s+p.qty,0);
    const perdaC = record.perdas.filter(p=>p.cat==='C').reduce((s,p)=>s+p.qty,0);
    const update = {
      saida:        record.saida,
      turno:        record.turno,
      operador:     record.operador,
      qty_final:    record.qtyFinal,
      total_perdas: record.totalPerdas,
      perda_a:      perdaA,
      perda_b:      perdaB,
      perda_c:      perdaC,
      observacao:   record.obs || '',
      status:       'FINALIZADO'
    };
    // Se tem id do Supabase, atualiza; senão insere novo
    if (supaId) {
      const res = await fetch(`${SUPA_URL}/rest/v1/lotes?id=eq.${supaId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPA_KEY,
          'Authorization': `Bearer ${SUPA_KEY}`,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify(update)
      });
      return res.ok;
    } else {
      // Fallback: insere completo se abertura falhou
      const res = await fetch(`${SUPA_URL}/rest/v1/lotes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'apikey': SUPA_KEY,
          'Authorization': `Bearer ${SUPA_KEY}`,
          'Prefer': 'return=minimal'
        },
        body: JSON.stringify({ ...update,
          code: record.code, tipo: record.tipo,
          qty: record.qty, linha: record.linha,
          entrada: record.entrada, data: record.data
        })
      });
      return res.ok;
    }
  } catch(e) {
    console.error('supaClose erro:', e);
    return false;
  }
}

async function supaFechamento(record) {
  try {
    await fetch(`${SUPA_URL}/rest/v1/fechamentos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'apikey': SUPA_KEY, 'Authorization': `Bearer ${SUPA_KEY}`, 'Prefer': 'return=minimal' },
      body: JSON.stringify(record)
    });
  } catch(e) { console.error('supaFechamento erro:', e); }
}

async function supaRitorai(record) {
  try {
    await fetch(`${SUPA_URL}/rest/v1/ritorai`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPA_KEY,
        'Authorization': `Bearer ${SUPA_KEY}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(record)
    });
  } catch(e) {
    console.error('supaRitorai erro:', e);
  }
}

async function supaManutencao(record) {
  try {
    await fetch(`${SUPA_URL}/rest/v1/manutencao`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SUPA_KEY,
        'Authorization': `Bearer ${SUPA_KEY}`,
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify({
        linha:          record.linha,
        hora_parada:    record.horaParada,
        hora_tecnico:   record.horaTecnico,
        hora_fim:       record.horaFim,
        nome_tecnico:   record.nomeTecnico,
        funcionario:    record.funcionario,
        motivo:         record.motivo,
        total_parada_min:     record.totalParada,
        total_manutencao_min: record.totalManutencao,
        data:           record.data
      })
    });
  } catch(e) { console.error('supaManutencao erro:', e); }
}
