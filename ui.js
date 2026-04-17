function tipoRenderChips(filter) {
    const container = document.getElementById('tipo-chips');
    if (!container) return;
    const f = (filter || '').toUpperCase().trim();
    const visible = f ? TIPOS.filter(t => t.code.startsWith(f)) : TIPOS;

    container.innerHTML = visible.map(t => {
      const isLight = ['#f59e0b','#9ca3af','#4ade80','#60a5fa','#5eead4'].includes(t.color);
      const textColor = isLight ? '#1a1a1a' : '#ffffff';
      return `
        <button onclick="tipoSelect('${t.code}','${t.color}')" style="
          padding:8px 14px;border:none;border-radius:20px;
          background:${t.color};cursor:pointer;
          font-family:'Barlow Condensed',sans-serif;
          font-size:16px;font-weight:700;color:${textColor};
          letter-spacing:1px;transition:opacity 0.15s;
          box-shadow:0 1px 3px rgba(0,0,0,0.15);
        ">${t.code}</button>`;
    }).join('');

    // Se não há resultado nos chips, deixa digitar livre
    if (visible.length === 0 && f) {
      container.innerHTML = `<div style="font-size:12px;color:var(--gray);padding:4px 0">Tipo não mapeado — será registrado como digitado.</div>`;
      document.getElementById('v-tipo-input').value = f;
    }
  }

function tipoFilter(val) {
    tipoRenderChips(val);
    // Se digitou algo que não é chip, usa como valor livre
    const match = TIPOS.find(t => t.code === val.toUpperCase().trim());
    if (!match) {
      document.getElementById('v-tipo-input').value = val.toUpperCase().trim();
      document.getElementById('tipo-selected').style.display = 'none';
    }
  }

function tipoSelect(code, color) {
    document.getElementById('v-tipo-input').value = code;
    document.getElementById('tipo-search').value  = '';
    tipoRenderChips('');

    const sel = document.getElementById('tipo-selected');
    sel.style.display = 'flex';
    document.getElementById('tipo-selected-dot').style.background = color;
    const label = document.getElementById('tipo-selected-label');
    label.textContent = code;
    label.style.color = color;
  }

function tipoDeselect() {
    document.getElementById('v-tipo-input').value = '';
    document.getElementById('tipo-search').value  = '';
    document.getElementById('tipo-selected').style.display = 'none';
    tipoRenderChips('');
  }

function tipoReset() {
    tipoDeselect();
  }

function sairSessao() {
    showToast('Sessão N1 encerrada.');
    // Futuro: redirecionar para seletor de sessões / iframe
  }

function go(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if (id === 'screen-prod') renderProd();
    if (id === 'screen-scan') { resetScan(); updateMonitorBtn(); }
    if (id === 'screen-ritorai') renderRitoraiPanel();
    if (id === 'screen-manutencao') {
      renderManPanel();
      manInitTime('parada');
      // Atualiza visual dos botões de linha
      ['B','C','D','F'].forEach(l => {
        const btn = document.getElementById(`man-line-${l}`);
        if (!btn) return;
        const ocupada = !!manParadas[l];
        btn.style.borderColor = ocupada ? '#888' : 'var(--border)';
        btn.style.background  = ocupada ? '#e8e8e6' : 'var(--white)';
        btn.style.cursor      = ocupada ? 'not-allowed' : 'pointer';
        btn.querySelector('div').style.color = ocupada ? '#aaa' : 'var(--black)';
      });
    }
    if (id === 'screen-fechamento') {
      const turno = fechGetTurno();
      document.getElementById('fech-turno-nome').textContent = turno.nome;
      document.getElementById('fech-turno-label').textContent = `Turno ${turno.nome} · ${turno.inicio} – ${turno.fim}`;
      document.getElementById('fech-turno-periodo').textContent = `${turno.inicio} – ${turno.fim}`;
      fechRenderTabela();
      fechRenderRitorais();
      fechPonto = [];
      fechRenderPonto();
      document.getElementById('fech-obs').value = '';
    }
    if (id === 'screen-rit-spray-in') { sprayTipoRenderChips(''); sprayTipoDeselect(); }
    if (id === 'screen-manutencao') renderManPanel();
  }

function updateMonitorBtn() {
    const count = Object.keys(activeLots).length;
    const dot = document.getElementById('monitor-dot');
    const label = document.getElementById('monitor-label');
    if (!dot || !label) return;
    if (count === 0) {
      dot.style.background = '#ccc';
      label.textContent = 'Nenhum lote ativo';
    } else {
      dot.style.background = '#4ade80';
      dot.style.boxShadow = '0 0 6px #4ade80';
      label.textContent = `${count} lote${count > 1 ? 's' : ''} em produção`;
      label.style.color = '#16a34a';
    }
  }

function updateClock() {
    const now = new Date();
    const t = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const d = now.toLocaleDateString('pt-BR');
    const clockEl = document.getElementById('home-clock');
    const dateEl  = document.getElementById('home-date');
    if (clockEl) clockEl.textContent = t;
    if (dateEl)  dateEl.textContent  = d;
  }

function showManualEntry() {
    currentData = { code: '' };
    document.getElementById('data-card').classList.add('show');
    document.getElementById('empty-state').style.display = 'none';
    document.getElementById('actions').classList.add('show');
    document.getElementById('v-code-input').value = '';
    document.getElementById('v-qty-input').value = '';
    tipoReset();
    tipoRenderChips('');
    renderLineOptions();
    setTimeout(() => document.getElementById('tipo-search').focus(), 100);
  }

function processCode() {
    const code = document.getElementById('scan-input').value.trim().toUpperCase();
    if (!code) return;
    currentData = { code };
    document.getElementById('v-code-input').value = code;
    document.getElementById('data-card').classList.add('show');
    document.getElementById('empty-state').style.display = 'none';
    document.getElementById('actions').classList.add('show');
    tipoReset();
    tipoRenderChips('');
    renderLineOptions();
    setTimeout(() => document.getElementById('tipo-search').focus(), 100);
  }

function renderLineOptions() {
    selectedScanLine = null;
    const container = document.getElementById('scan-line-options');
    if (!container) return;
    container.innerHTML = ALL_LINES.map(linha => {
      const isActive = !!activeLots[linha];
      return `
        <button onclick="selectScanLine('${linha}', ${isActive})" id="scanline-${linha}" style="
          padding:14px 8px;border:2px solid ${isActive ? '#93c5fd' : 'var(--border)'};
          border-radius:4px;background:${isActive ? '#eff6ff' : 'var(--white)'};
          cursor:${isActive ? 'not-allowed' : 'pointer'};text-align:center;transition:all 0.15s;
        ">
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:26px;font-weight:800;color:${isActive ? 'var(--blue)' : 'var(--black)'}">Linha ${linha}</div>
          <div style="font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:${isActive ? 'var(--blue)' : 'var(--gray)'};margin-top:2px">${isActive ? 'Em produção' : 'Livre'}</div>
        </button>`;
    }).join('');
  }

function selectScanLine(linha, isActive) {
    if (isActive) return showToast(`Linha ${linha} já em produção.`);
    selectedScanLine = linha;
    ALL_LINES.forEach(l => {
      const btn = document.getElementById(`scanline-${l}`);
      if (!btn || activeLots[l]) return;
      btn.style.borderColor = l === linha ? 'var(--black)' : 'var(--border)';
      btn.style.background = l === linha ? 'var(--black)' : 'var(--white)';
      btn.querySelector('div').style.color = l === linha ? '#fff' : 'var(--black)';
      btn.querySelectorAll('div')[1].style.color = l === linha ? 'rgba(255,255,255,0.6)' : 'var(--gray)';
    });
  }

function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
  }
