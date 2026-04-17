function manInitTime(key) {
    const now = new Date();
    manTimes[key].h = now.getHours();
    manTimes[key].m = Math.floor(now.getMinutes() / 5) * 5;
    manRenderTime(key);
  }

function manStepTime(key, part, delta) {
    if (part === 'h') {
      manTimes[key].h = (manTimes[key].h + delta + 24) % 24;
    } else {
      manTimes[key].m = (manTimes[key].m + delta + 60) % 60;
    }
    manRenderTime(key);
  }

function manRenderTime(key) {
    const h = document.getElementById(`man-${key}-h`);
    const m = document.getElementById(`man-${key}-m`);
    if (h) h.textContent = String(manTimes[key].h).padStart(2, '0');
    if (m) m.textContent = String(manTimes[key].m).padStart(2, '0');
  }

function manGetTime(key) {
    return `${String(manTimes[key].h).padStart(2,'0')}:${String(manTimes[key].m).padStart(2,'0')}`;
  }

function manToggleLine(linha) {
    const btn = document.getElementById(`man-line-${linha}`);
    const idx = manLinhasSelecionadas.indexOf(linha);
    if (idx === -1) {
      // Verifica se linha já tem parada ativa
      if (manParadas[linha]) return showToast(`Linha ${linha} já tem parada ativa.`);
      manLinhasSelecionadas.push(linha);
      btn.style.borderColor = '#dc2626';
      btn.style.background  = '#dc2626';
      btn.querySelector('div').style.color = '#fff';
    } else {
      manLinhasSelecionadas.splice(idx, 1);
      btn.style.borderColor = 'var(--border)';
      btn.style.background  = 'var(--white)';
      btn.querySelector('div').style.color = 'var(--black)';
    }
  }

function manToggleForm() {
    const body  = document.getElementById('man-form-body');
    const isOpen = body.style.display === 'flex';
    body.style.display       = isOpen ? 'none' : 'flex';
    body.style.flexDirection = 'column';
    if (!isOpen) manInitTime('parada');
  }

function renderManPanel() {
    const wrapper   = document.getElementById('man-active-list-wrapper');
    const divider   = document.getElementById('man-divider');
    const container = document.getElementById('man-cards-container');
    const keys      = Object.keys(manParadas);
    const hasCards  = keys.length > 0;
    if (divider)   divider.style.display   = hasCards ? 'flex' : 'none';
    if (container) container.style.display = hasCards ? 'flex' : 'none';
    if (container) container.style.flexDirection = 'column';
    if (keys.length === 0) { wrapper.innerHTML = ''; return; }

    // Ordenação: MANUTENCAO primeiro, PARADA depois
    keys.sort((a, b) => {
      const order = { MANUTENCAO: 0, PARADA: 1 };
      return (order[manParadas[a].status] || 1) - (order[manParadas[b].status] || 1);
    });

    wrapper.innerHTML = keys.map(linha => {
      const p        = manParadas[linha];
      const isPARADA = p.status === 'PARADA';
      const barColor = isPARADA ? '#dc2626' : '#f59e0b';
      const statusPart = isPARADA
        ? `<span style="font-family:'Barlow Condensed',sans-serif;font-size:17px;font-weight:700;color:#dc2626">Parada</span><span style="font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:400;color:var(--gray)"> · Aguardando</span>`
        : `<span style="font-family:'Barlow Condensed',sans-serif;font-size:17px;font-weight:700;color:#f59e0b">Consertando</span><span style="font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:400;color:var(--gray)"> · ${p.nomeTecnico || ''}</span>`;
      const isOpen   = manExpandedCard === linha;
      const tecOpen  = manTecnicoOpen === linha;

      let expandedContent = '';
      if (isOpen) {
        if (isPARADA) {
          const tecForm = tecOpen ? `
            <div style="padding:12px 16px;border-top:1px solid var(--light);display:flex;flex-direction:column;gap:10px;background:#fffbeb">
              <div style="font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:var(--gray)">Horário de chegada</div>
              <div style="display:flex;align-items:center;justify-content:center;gap:10px;background:#1a1a1a;border-radius:6px;padding:10px 14px">
                <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
                  <button onclick="event.stopPropagation();manStepTime('chegou','h',1)" style="width:34px;height:28px;border:1px solid #333;border-radius:4px;background:#2a2a2a;font-size:14px;cursor:pointer;color:#888">▲</button>
                  <div style="font-family:'Barlow Condensed',sans-serif;font-size:30px;font-weight:800;color:#fff;min-width:40px;text-align:center" id="man-chegou-h">08</div>
                  <button onclick="event.stopPropagation();manStepTime('chegou','h',-1)" style="width:34px;height:28px;border:1px solid #333;border-radius:4px;background:#2a2a2a;font-size:14px;cursor:pointer;color:#888">▼</button>
                </div>
                <div style="font-family:'Barlow Condensed',sans-serif;font-size:30px;font-weight:800;color:#444">:</div>
                <div style="display:flex;flex-direction:column;align-items:center;gap:4px">
                  <button onclick="event.stopPropagation();manStepTime('chegou','m',5)" style="width:34px;height:28px;border:1px solid #333;border-radius:4px;background:#2a2a2a;font-size:14px;cursor:pointer;color:#888">▲</button>
                  <div style="font-family:'Barlow Condensed',sans-serif;font-size:30px;font-weight:800;color:#fff;min-width:40px;text-align:center" id="man-chegou-m">00</div>
                  <button onclick="event.stopPropagation();manStepTime('chegou','m',-5)" style="width:34px;height:28px;border:1px solid #333;border-radius:4px;background:#2a2a2a;font-size:14px;cursor:pointer;color:#888">▼</button>
                </div>
              </div>
              <input id="man-tecnico-nome" type="text" placeholder="Nome do técnico..."
                onclick="event.stopPropagation()"
                style="width:100%;border:none;border-bottom:2px solid var(--border);padding:6px 0;
                font-family:'Barlow',sans-serif;font-size:15px;color:var(--black);background:none;outline:none"
                onfocus="this.style.borderColor='var(--black)'" onblur="this.style.borderColor='var(--border)'">
              <button onclick="event.stopPropagation();manRegistrarTecnicoInline('${linha}')"
                style="width:100%;padding:12px;border:none;border-radius:4px;background:#f59e0b;font-family:'Barlow Condensed',sans-serif;font-size:15px;font-weight:700;color:#fff;cursor:pointer;letter-spacing:1px">
                ✓ CONFIRMAR CHEGADA
              </button>
            </div>` : '';

          expandedContent = `
            <div style="border-top:1px solid var(--light)">
              <div style="padding:12px 16px;display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:start">
                <div>
                  <div style="font-size:10px;color:var(--gray);margin-bottom:2px">Motivo</div>
                  <div style="font-size:13px;color:var(--black)">${p.motivo}</div>
                </div>
                <div>
                  <div style="font-size:10px;color:var(--gray);margin-bottom:2px">Parou</div>
                  <div style="font-family:'Barlow Condensed',sans-serif;font-size:18px;font-weight:700;color:#dc2626">${p.horaParada}</div>
                </div>
              </div>
              <div style="padding:0 12px 12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <button onclick="event.stopPropagation();manCancelar('${linha}')"
                  style="padding:10px;border:1.5px solid var(--border);border-radius:4px;background:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:700;color:var(--gray);cursor:pointer">
                  ✕ CANCELAR
                </button>
                <button onclick="event.stopPropagation();manToggleTecnicoForm('${linha}')"
                  style="padding:10px;border:none;border-radius:4px;background:#f59e0b;font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:700;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px">
                  <svg width="14" height="14" viewBox="0 0 30 30" fill="#fff"><path d="M6,9.3L3.9,5.8l1.4-1.4l3.5,2.1v1.4l3.6,3.6c0,0.1,0,0.2,0,0.3L11.1,13L7.4,9.3H6z M21,17.8c-0.3,0-0.5,0-0.8,0c0,0,0,0,0,0c-0.7,0-1.3-0.1-1.9-0.2l-2.1,2.4l4.7,5.3c1.1,1.2,3,1.3,4.1,0.1c1.2-1.2,1.1-3-0.1-4.1L21,17.8z M24.4,14c1.6-1.6,2.1-4,1.5-6.1c-0.1-0.4-0.6-0.5-0.8-0.2l-3.5,3.5l-2.8-2.8l3.5-3.5c0.3-0.3,0.2-0.7-0.2-0.8C20,3.4,17.6,3.9,16,5.6c-1.8,1.8-2.2,4.6-1.2,6.8l-10,8.9c-1.2,1.1-1.3,3-0.1,4.1l0,0c1.2,1.2,3,1.1,4.1-0.1l8.9-10C19.9,16.3,22.6,15.9,24.4,14z"/></svg>
                  TÉCNICO
                </button>
              </div>
              ${tecForm}
            </div>`;
        } else {
          expandedContent = `
            <div style="border-top:1px solid var(--light)">
              <div style="padding:12px 16px;display:flex;gap:16px;align-items:center;font-size:13px;color:var(--gray)">
                <span>Parou <strong style="color:var(--black)">${p.horaParada}</strong></span>
                <span>·</span>
                <span>${p.funcionario}</span>
              </div>
              <div style="padding:0 12px 12px;display:grid;grid-template-columns:1fr 1fr;gap:8px">
                <button onclick="event.stopPropagation();manCancelar('${linha}')"
                  style="padding:10px;border:1.5px solid var(--border);border-radius:4px;background:var(--white);font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:700;color:var(--gray);cursor:pointer">
                  ✕ CANCELAR
                </button>
                <button onclick="event.stopPropagation();manFinalizarInline('${linha}')"
                  style="padding:10px;border:none;border-radius:4px;background:var(--green);font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:700;color:#fff;cursor:pointer">
                  ✓ LIBERAR
                </button>
              </div>
            </div>`;
        }
      }

      return `
        <div style="background:var(--white);border:1.5px solid var(--border);border-radius:10px;overflow:hidden">
          <div onclick="manToggleCard('${linha}')" style="display:flex;align-items:stretch;cursor:pointer">
            <div style="width:4px;background:${barColor};flex-shrink:0;border-radius:0"></div>
            <div style="flex:1;padding:14px 16px;display:flex;align-items:center;gap:10px">
              <div style="width:7px;height:7px;border-radius:50%;background:${barColor};flex-shrink:0;${isPARADA ? 'animation:blink 1s ease-in-out infinite' : ''}"></div>
              <span style="font-family:'Barlow Condensed',sans-serif;font-size:22px;font-weight:800;color:var(--black)">${linha}</span>
              <span style="color:#ccc;font-size:18px;font-weight:200">|</span>
              ${statusPart}
            </div>
          </div>
          ${expandedContent}
        </div>`;
    }).join('');

    if (manTecnicoOpen && manParadas[manTecnicoOpen]?.status === 'PARADA') {
      manInitTime('chegou');
    }
  }

function manToggleCard(linha) {
    manExpandedCard = manExpandedCard === linha ? null : linha;
    if (manExpandedCard !== linha) manTecnicoOpen = null;
    renderManPanel();
  }

function manToggleTecnicoForm(linha) {
    manTecnicoOpen = manTecnicoOpen === linha ? null : linha;
    renderManPanel();
    if (manTecnicoOpen) manInitTime('chegou');
  }

function manCancelar(linha) {
    delete manParadas[linha];
    if (manExpandedCard === linha) manExpandedCard = null;
    if (manTecnicoOpen  === linha) manTecnicoOpen  = null;
    renderManPanel();
    showToast('Parada cancelada.');
  }

function manRegistrarTecnicoInline(linha) {
    const hora = manGetTime('chegou');
    const nome = document.getElementById('man-tecnico-nome')?.value.trim();
    if (!nome) return showToast('Informe o nome do técnico.');
    manParadas[linha].horaTecnico = hora;
    manParadas[linha].nomeTecnico = nome;
    manParadas[linha].status      = 'MANUTENCAO';
    manTecnicoOpen = null;
    renderManPanel();
    showToast('Chegada do técnico registrada.');
  }

function manFinalizarInline(linha) {
    manParadaAtual = linha;
    document.getElementById('man-resolve-dialog').style.display = 'flex';
  }

function manRegistrarParada() {
    const horaParada  = manGetTime('parada');
    const funcionario = document.getElementById('man-funcionario').value.trim();
    const motivo      = document.getElementById('man-motivo').value.trim();

    if (manLinhasSelecionadas.length === 0) return showToast('Selecione ao menos uma linha.');
    if (!funcionario) return showToast('Informe o nome do funcionário.');
    if (!motivo)      return showToast('Descreva o motivo da parada.');

    const now = new Date();
    manLinhasSelecionadas.forEach(linha => {
      manParadas[linha] = {
        linha, horaParada,
        horaTecnico: null, nomeTecnico: null, horaFim: null,
        funcionario, motivo,
        data: now.toLocaleDateString('pt-BR'),
        status: 'PARADA'
      };
    });

    // Reset form
    manLinhasSelecionadas = [];
    ['B','C','D','F'].forEach(l => {
      const btn = document.getElementById(`man-line-${l}`);
      if (btn) {
        btn.style.borderColor = 'var(--border)';
        btn.style.background  = 'var(--white)';
        btn.querySelector('div').style.color = 'var(--black)';
      }
    });
    document.getElementById('man-funcionario').value = '';
    document.getElementById('man-motivo').value      = '';

    // Fecha o form
    const body  = document.getElementById('man-form-body');
    const arrow = document.getElementById('man-form-arrow');
    body.style.display = 'none';
    if (arrow) arrow.textContent = '▼';

    renderManPanel();
    showToast('Parada registrada.');
  }

function manConfirmarFim(resolvido) {
    document.getElementById('man-resolve-dialog').style.display = 'none';
    const p = manParadas[manParadaAtual];
    if (!p) { showToast('Erro: parada não encontrada.'); return; }
    const now   = new Date();
    const horaFim = now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });
    const calcMin = (h1, h2) => {
      if (!h1 || !h2) return null;
      const [ah, am] = h1.split(':').map(Number);
      const [bh, bm] = h2.split(':').map(Number);
      return (bh * 60 + bm) - (ah * 60 + am);
    };
    const totalParada     = calcMin(p.horaParada, horaFim);
    const totalManutencao = p.horaTecnico ? calcMin(p.horaTecnico, horaFim) : null;
    const fmt = m => m !== null ? `${Math.floor(m/60)}h${String(m%60).padStart(2,'0')}min` : '—';
    supaManutencao({ ...p, horaFim, totalParada, totalManutencao, resolvido });
    delete manParadas[manParadaAtual];
    if (manExpandedCard === manParadaAtual) manExpandedCard = null;
    if (manTecnicoOpen  === manParadaAtual) manTecnicoOpen  = null;
    manParadaAtual = null;
    const overlay = document.getElementById('success-overlay');
    const msg     = document.getElementById('success-msg');
    if (msg) msg.textContent = `Máquina liberada · Parada: ${fmt(totalParada)} · Manutenção: ${fmt(totalManutencao)}`;
    if (overlay) overlay.style.display = 'flex';
    renderManPanel();
    const voltar = () => {
      if (overlay.dataset.closing === '1') return;
      overlay.dataset.closing = '1';
      clearTimeout(timerMan);
      overlay.removeEventListener('click', voltar);
      overlay.style.display   = 'none';
      overlay.dataset.closing  = '0';
    };
    overlay.addEventListener('click', voltar);
    const timerMan = setTimeout(voltar, 2500);
  }
