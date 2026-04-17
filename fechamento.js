function fechRenderTabela() {
    const todos = JSON.parse(localStorage.getItem('brexa_fechamento_lotes') || '[]');
    const ativos = Object.values(activeLots);
    const linhas = ['B','C','D','F'];
    const mapa = {};
    linhas.forEach(l => { mapa[l] = {}; });
    todos.forEach(r => {
      if (!mapa[r.linha]) mapa[r.linha] = {};
      mapa[r.linha][r.tipo] = (mapa[r.linha][r.tipo] || 0) + (r.qtyFinal || r.qty || 0);
    });
    ativos.forEach(r => {
      if (!mapa[r.linha]) mapa[r.linha] = {};
      mapa[r.linha][r.tipo] = (mapa[r.linha][r.tipo] || 0) + (r.qty || 0);
    });
    const tiposSet = new Set();
    Object.values(mapa).forEach(m => Object.keys(m).forEach(t => tiposSet.add(t)));
    const tipos = [...tiposSet].sort();
    let totalGeral = 0;
    const container = document.getElementById('fech-tabela');
    if (tipos.length === 0) {
      container.innerHTML = `<div style="padding:32px 20px;text-align:center;color:var(--gray);font-size:12px">Sem dados neste turno.</div>`;
      document.getElementById('fech-total-geral').textContent = '0';
      return;
    }
    let html = `<table style="width:100%;border-collapse:collapse;font-family:'Barlow Condensed',sans-serif">`;
    html += `<tr style="background:var(--bg)"><td style="padding:10px 14px;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--gray);border-bottom:1px solid var(--light)">Linha</td>`;
    tipos.forEach(t => {
      const cor = getTipoColor(t);
      const isLight = ['#f59e0b','#9ca3af','#4ade80','#60a5fa','#5eead4'].includes(cor);
      html += `<td style="padding:8px 10px;text-align:center;border-bottom:1px solid var(--light)"><span style="display:inline-block;padding:3px 10px;border-radius:20px;background:${cor};font-size:13px;font-weight:700;color:${isLight?'#1a1a1a':'#fff'}">${t}</span></td>`;
    });
    html += `<td style="padding:10px 14px;font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:var(--gray);border-bottom:1px solid var(--light);text-align:right">Total</td></tr>`;
    linhas.forEach(linha => {
      const row = mapa[linha];
      const temDados = Object.values(row).some(v => v > 0);
      if (!temDados) return;
      const totalLinha = Object.values(row).reduce((s,v) => s+v, 0);
      totalGeral += totalLinha;
      html += `<tr><td style="padding:12px 14px;font-size:18px;font-weight:800;color:var(--black);border-bottom:1px solid var(--light)">Linha ${linha}</td>`;
      tipos.forEach(t => {
        const v = row[t] || 0;
        html += `<td style="padding:12px 10px;text-align:center;font-size:16px;font-weight:700;color:${v>0?'var(--black)':'#ccc'};border-bottom:1px solid var(--light)">${v > 0 ? v.toLocaleString('pt-BR') : '—'}</td>`;
      });
      html += `<td style="padding:12px 14px;font-size:18px;font-weight:800;color:var(--black);border-bottom:1px solid var(--light);text-align:right">${totalLinha.toLocaleString('pt-BR')}</td></tr>`;
    });
    html += `</table>`;
    container.innerHTML = html;
    document.getElementById('fech-total-geral').textContent = totalGeral.toLocaleString('pt-BR');

    // Calcula perdas totais
    let pA = 0, pB = 0, pC = 0;
    todos.forEach(r => {
      pA += r.perda_a || 0;
      pB += r.perda_b || 0;
      pC += r.perda_c || 0;
    });
    const elA = document.getElementById('fech-perda-a');
    const elB = document.getElementById('fech-perda-b');
    const elC = document.getElementById('fech-perda-c');
    const elT = document.getElementById('fech-perda-total');
    if (elA) elA.textContent = pA.toLocaleString('pt-BR');
    if (elB) elB.textContent = pB.toLocaleString('pt-BR');
    if (elC) elC.textContent = pC.toLocaleString('pt-BR');
    if (elT) elT.textContent = (pA+pB+pC).toLocaleString('pt-BR');
  }

function fechRenderRitorais() {
    const rits = JSON.parse(localStorage.getItem('brexa_fechamento_ritorais') || '[]');
    const el = document.getElementById('fech-ritorais');
    document.getElementById('fech-rit-count').textContent = rits.length;
    if (rits.length === 0) {
      el.innerHTML = `<div style="padding:20px 18px;text-align:center;color:var(--gray);font-size:12px">Nenhum ritorai neste turno.</div>`;
      return;
    }
    el.innerHTML = rits.map(r => `
      <div style="padding:12px 18px;border-bottom:1px solid var(--light);display:flex;align-items:center;justify-content:space-between">
        <div>
          <span style="font-family:'Barlow Condensed',sans-serif;font-size:16px;font-weight:700;color:var(--black)">${r.tipo_rit} · ${r.tipo}</span>
          <div style="font-size:11px;color:var(--gray);margin-top:2px">${r.data} · Linha ${r.linha||'—'}</div>
        </div>
        <div style="text-align:right">
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:16px;font-weight:700;color:var(--black)">${(r.qty_final||r.qty||0).toLocaleString('pt-BR')}</div>
          <div style="font-size:10px;color:var(--gray)">peças OK</div>
        </div>
      </div>`).join('');
  }

function fechAddPonto() {
    const input = document.getElementById('fech-ponto-input');
    const nome = input.value.trim();
    if (!nome) return;
    if (!fechPonto.includes(nome)) fechPonto.push(nome);
    input.value = '';
    fechRenderPonto();
  }

function fechRemovePonto(nome) {
    fechPonto = fechPonto.filter(n => n !== nome);
    fechRenderPonto();
  }

function fechRenderPonto() {
    document.getElementById('fech-ponto-list').innerHTML = fechPonto.map(nome => `
      <div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:var(--bg);border-radius:4px">
        <span style="font-family:'Barlow Condensed',sans-serif;font-size:16px;font-weight:700;color:var(--black)">${nome}</span>
        <button onclick="fechRemovePonto('${nome}')" style="border:none;background:none;color:var(--gray);font-size:16px;cursor:pointer">✕</button>
      </div>`).join('');
  }

function fechConfirmar() {
    if (fechPonto.length === 0) return showToast('Adicione ao menos um operador no Ponto.');
    const turno = fechGetTurno();
    const now = new Date();
    const record = {
      turno: turno.nome,
      data:  now.toLocaleDateString('pt-BR'),
      hora:  now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' }),
      operadores: fechPonto,
      obs:   document.getElementById('fech-obs').value.trim(),
      total: document.getElementById('fech-total-geral').textContent
    };
    const hist = JSON.parse(localStorage.getItem('brexa_fechamentos') || '[]');
    hist.push(record);
    localStorage.setItem('brexa_fechamentos', JSON.stringify(hist));
    localStorage.removeItem('brexa_fechamento_lotes');
    localStorage.removeItem('brexa_fechamento_ritorais');
    supaFechamento(record);
    const overlay = document.getElementById('success-overlay');
    document.getElementById('success-msg').textContent = `Turno ${turno.nome} fechado · ${record.total} peças`;
    overlay.style.display = 'flex';
    fechPonto = [];
    fechRenderPonto();
    document.getElementById('fech-obs').value = '';
    const voltar = () => {
      if (overlay.dataset.closing === '1') return;
      overlay.dataset.closing = '1';
      clearTimeout(timerFech);
      overlay.removeEventListener('click', voltar);
      overlay.style.display = 'none';
      overlay.dataset.closing = '0';
      go('screen-home');
    };
    overlay.addEventListener('click', voltar);
    const timerFech = setTimeout(voltar, 2500);
  }
