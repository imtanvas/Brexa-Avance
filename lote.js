function confirmLot() {
    if (!currentData) return;
    if (!selectedScanLine) return showToast('Selecione a linha de produção.');

    const code = document.getElementById('v-code-input').value.trim().toUpperCase();
    const tipo = document.getElementById('v-tipo-input').value.trim().toUpperCase();
    const qty  = parseInt(document.getElementById('v-qty-input').value);

    if (!code) return showToast('Informe o número do lote.');
    if (!tipo) return showToast('Informe o Tipo / Modelo.');
    if (!qty || qty <= 0) return showToast('Informe a quantidade de peças.');

    const linha = selectedScanLine;
    if (activeLots[linha]) return showToast(`Linha ${linha} já tem lote ativo.`);

    const now = new Date();
    const lot = {
      code:    code,
      tipo,
      lote:    code,
      qty,
      linha,
      entrada: now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      data:    now.toLocaleDateString('pt-BR'),
      supaId:  null   // preenchido após resposta do Supabase
    };
    activeLots[linha] = lot;
    saveActiveLots();

    // Abre no Supabase e guarda o id
    supaOpen(lot).then(id => {
      if (id) {
        activeLots[linha].supaId = id;
        saveActiveLots();
      }
    });

    showToast(`Linha ${linha} — lote iniciado!`);
    resetScan();
    setTimeout(() => go('screen-prod'), 800);
  }

function cancelScan() {
    resetScan();
    showToast('Leitura cancelada.');
  }

function resetScan() {
    currentData = null; editMode = false; selectedScanLine = null;
    document.getElementById('scan-input').value = '';
    document.getElementById('v-code-input').value = '';
    document.getElementById('v-qty-input').value = '';
    tipoReset();
    document.getElementById('data-card').classList.remove('show');
    document.getElementById('empty-state').style.display = '';
    document.getElementById('actions').classList.remove('show');
  }

function renderProd() {
    const list = document.getElementById('prod-list');
    const keys = Object.keys(activeLots);
    document.getElementById('prod-count').textContent =
      keys.length === 0 ? '0 ativas' : `${keys.length} ativa${keys.length > 1 ? 's' : ''}`;

    if (keys.length === 0) {
      list.innerHTML = `
        <div class="prod-empty">
          <div class="prod-empty-icon">⬜</div>
          <div class="prod-empty-text">Nenhum lote em produção.
Abra um novo lote para começar.</div>
        </div>`;
      return;
    }

    // sort by line name
    const sorted = keys.sort();
    list.innerHTML = sorted.map(linha => {
      const lot = activeLots[linha];
      const emManutencao = !!manParadas[linha];
      const manStatus = emManutencao ? manParadas[linha].status : null;
      const manColor  = manStatus === 'MANUTENCAO' ? '#fb923c' : '#dc2626';
      const manLabel  = manStatus === 'MANUTENCAO' ? '🔧 EM MANUTENÇÃO' : '⛔ PARADA';
      const dotColor  = emManutencao ? manColor : '#4ade80';
      return `
        <div class="prod-line-item" onclick="openDetail('${linha}')" style="${emManutencao ? 'background:#fff5f5;' : ''}">
          <div class="prod-line-dot" style="background:${dotColor};box-shadow:0 0 6px ${dotColor}"></div>
          <div class="prod-line-body">
            <span class="prod-line-name">Linha ${linha}</span>
            <span class="prod-line-meta">${lot.tipo} · ${lot.lote} · Entrada ${lot.entrada}</span>
            ${emManutencao ? `<span style="font-size:10px;font-weight:700;color:${manColor};letter-spacing:1px;text-transform:uppercase;margin-top:2px;display:block">${manLabel}</span>` : ''}
          </div>
          <div class="prod-line-right">
            <span class="prod-line-qty">${lot.qty.toLocaleString('pt-BR')}</span>
            <span class="prod-line-status" style="color:${emManutencao ? manColor : '#16a34a'}">${emManutencao ? 'parada' : 'ativo'}</span>
          </div>
          <span class="prod-line-arrow">›</span>
        </div>`;
    }).join('');
  }

function openDetail(linha) {
    const lot = activeLots[linha];
    if (!lot) return;
    currentDetailLine = linha;

    document.getElementById('detail-title').textContent = `LINHA ${linha}`;
    document.getElementById('d-tipo').textContent = lot.tipo;
    document.getElementById('d-lote').textContent = lot.lote;
    document.getElementById('d-qty').textContent = lot.qty.toLocaleString('pt-BR');

    // Chip colorido do tipo
    const tipoColor = getTipoColor(lot.tipo);
    const isLight = ['#f59e0b','#9ca3af','#4ade80','#60a5fa','#5eead4'].includes(tipoColor);
    const chip = document.getElementById('d-tipo-chip');
    chip.style.display = 'inline-block';
    chip.innerHTML = `<span style="
      display:inline-block;padding:4px 12px;border-radius:20px;
      background:${tipoColor};
      font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:700;
      color:${isLight ? '#1a1a1a' : '#fff'};letter-spacing:1px;margin-top:6px;
    ">${lot.tipo}</span>`;
    document.getElementById('d-linha').textContent = lot.linha;
    document.getElementById('d-entrada').textContent = lot.entrada;

    // Carrega histórico de transferências acumulado
    if (lot.transfers && lot.transfers.length > 0) {
      renderTransferLog(lot.transfers);
    } else {
      document.getElementById('transfer-log').style.display = 'none';
      document.getElementById('transfer-log-list').innerHTML = '';
    }

    go('screen-detail');
  }

function goToFinalizacao() {
    if (!currentDetailLine) return;
    const lot = activeLots[currentDetailLine];
    if (!lot) return;

    // reset state
    finLosses = [];
    finQty = 0;
    finCat = null;
    finTurno = null;

    document.getElementById('fin-tipo').textContent = lot.tipo;
    document.getElementById('fin-lote').textContent = lot.lote;
    document.getElementById('fin-qty-orig').textContent = lot.qty.toLocaleString('pt-BR');
    document.getElementById('fin-linha').textContent = lot.linha;
    document.getElementById('fin-obs').value = '';
    document.getElementById('fin-nome').value = '';
    const lqdReset = document.getElementById('loss-qty-display');
    lqdReset.textContent = '0';
    lqdReset.style.color = 'var(--black)';
    document.getElementById('loss-list').style.display = 'none';
    document.getElementById('loss-items').innerHTML = '';
    document.getElementById('fin-qty-final').textContent = lot.qty.toLocaleString('pt-BR');

    // reset ajuste section
    document.getElementById('ajuste-section').style.display = 'none';
    const btnAj = document.getElementById('btn-ajustar');
    btnAj.style.background = 'var(--white)';
    btnAj.style.color = 'var(--black)';
    btnAj.style.borderColor = 'var(--border)';

    // reset cat buttons
    ['A','B','C'].forEach(c => {
      const btn = document.getElementById(`cat-${c}`);
      if (!btn) return;
      btn.style.background = 'var(--bg)';
      btn.style.borderTopColor = 'transparent';
      btn.querySelector('div').style.color = 'var(--black)';
      btn.querySelectorAll('div')[1].style.color = 'var(--gray)';
    });
    // reset turno buttons
    ['dia','noite'].forEach(t => {
      document.getElementById(`turno-${t}`).style.background = 'var(--white)';
      document.getElementById(`turno-${t}`).style.borderColor = 'var(--border)';
      document.getElementById(`turno-${t}`).style.color = 'var(--black)';
    });

    go('screen-fin');
  }

function selectCat(cat) {
    finCat = cat;
    ['A','B','C'].forEach(c => {
      const btn = document.getElementById(`cat-${c}`);
      const sel = c === cat;
      btn.style.background = sel ? 'var(--black)' : 'var(--bg)';
      btn.style.borderTopColor = sel ? 'var(--accent)' : 'transparent';
      btn.querySelector('div').style.color = sel ? '#fff' : 'var(--black)';
      btn.querySelectorAll('div')[1].style.color = sel ? 'rgba(255,255,255,0.6)' : 'var(--gray)';
    });
  }

function changeQty(delta) {
    finQty = Math.max(0, finQty - delta);
    const el = document.getElementById('loss-qty-display');
    el.textContent = finQty;
    el.style.color = finQty > 0 ? 'var(--red)' : 'var(--black)';
  }

function addLoss() {
    if (!finCat) return showToast('Selecione a categoria: A, B ou C.');
    if (finQty === 0) return showToast('Quantidade deve ser maior que zero.');

    const lot = activeLots[currentDetailLine];
    const totalJa = finLosses.reduce((s, l) => s + l.qty, 0);
    if (lot && (totalJa + finQty) > lot.qty) {
      return showToast(`Perdas não podem ultrapassar ${lot.qty.toLocaleString('pt-BR')} peças.`);
    }

    const catNames = { A: 'Queda', B: 'Perda', C: 'Quebra' };
    finLosses.push({ cat: finCat, name: catNames[finCat], qty: finQty });

    // reset
    finQty = 0;
    finCat = null;
    const lqd = document.getElementById('loss-qty-display');
    lqd.textContent = '0';
    lqd.style.color = 'var(--black)';
    ['A','B','C'].forEach(c => {
      const btn = document.getElementById(`cat-${c}`);
      btn.style.background = 'var(--bg)';
      btn.querySelector('div').style.color = 'var(--black)';
      btn.querySelectorAll('div')[1].style.color = 'var(--gray)';
    });

    renderLosses();
    showToast('Perda adicionada.');
  }

function removeLoss(idx) {
    finLosses.splice(idx, 1);
    renderLosses();
  }

function renderLosses() {
    const lot = activeLots[currentDetailLine];
    if (!lot) return;
    const totalLoss = finLosses.reduce((s, l) => s + l.qty, 0);
    const qtyFinal = lot.qty - totalLoss;

    document.getElementById('loss-list').style.display = finLosses.length ? 'block' : 'none';
    document.getElementById('loss-items').innerHTML = finLosses.map((l, i) => `
      <div style="background:var(--white);border:1.5px solid var(--border);border-top:3px solid var(--accent);border-radius:4px;padding:12px 16px;margin-bottom:6px;display:flex;align-items:center;justify-content:space-between;overflow:hidden;position:relative">
        <span style="position:absolute;top:0;left:0;right:0;height:3px;background:linear-gradient(90deg,var(--accent),#f5a623,var(--blue))"></span>
        <div style="display:flex;align-items:center;gap:12px">
          <div style="width:36px;height:36px;background:var(--black);border-radius:4px;display:flex;align-items:center;justify-content:center;flex-shrink:0">
            <span style="font-family:'Barlow Condensed',sans-serif;font-size:18px;font-weight:700;color:#fff">${l.cat}</span>
          </div>
          <div>
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:16px;font-weight:700;color:var(--black)">${l.name}</div>
            <div style="font-size:12px;font-weight:700;color:var(--red)">−${l.qty} peças</div>
          </div>
        </div>
        <button onclick="removeLoss(${i})" style="border:none;background:none;color:var(--gray);font-size:18px;cursor:pointer;padding:4px">✕</button>
      </div>`).join('');

    document.getElementById('fin-qty-final').textContent = qtyFinal.toLocaleString('pt-BR');
  }

function selectTurno(turno) {
    finTurno = turno;
    ['dia','noite'].forEach(t => {
      const btn = document.getElementById(`turno-${t}`);
      const isSelected = t === turno.toLowerCase();
      btn.style.background = isSelected ? 'var(--black)' : 'var(--white)';
      btn.style.borderColor = isSelected ? 'var(--black)' : 'var(--border)';
      btn.style.color = isSelected ? '#fff' : 'var(--black)';
    });
  }

function toggleAjuste() {
    const sec = document.getElementById('ajuste-section');
    const btn = document.getElementById('btn-ajustar');
    const isOpen = sec.style.display === 'flex';
    sec.style.display = isOpen ? 'none' : 'flex';
    btn.style.background = isOpen ? 'var(--white)' : 'var(--black)';
    btn.style.color = isOpen ? 'var(--black)' : 'var(--white)';
    btn.style.borderColor = isOpen ? 'var(--border)' : 'var(--black)';
    // auto-scroll so user sees the section opened
    if (!isOpen) {
      setTimeout(() => sec.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  }

function showConfirmDialog(onConfirm) {
    const overlay = document.getElementById('confirm-overlay');
    overlay.style.display = 'flex';
    window._confirmCallback = onConfirm;
  }

function closeConfirmDialog() {
    document.getElementById('confirm-overlay').style.display = 'none';
    window._confirmCallback = null;
  }

function doConfirm() {
    closeConfirmDialog();
    if (window._confirmCallback) window._confirmCallback();
  }

function confirmarFin() {
    const nome = document.getElementById('fin-nome').value.trim();
    if (!finTurno) return showToast('Selecione o turno: Dia ou Noite.');
    if (!nome) return showToast('Informe o nome do operador.');
    const linhaParaFinalizar = currentDetailLine;
    _executarFin(linhaParaFinalizar);
  }

function _executarFin(linhaParaFinalizar) {
    const linha = linhaParaFinalizar || currentDetailLine;
    const nome = document.getElementById('fin-nome').value.trim();
    const lot = activeLots[linha];

    if (!lot) {
      showToast('Lote não encontrado.');
      return go('screen-home');
    }

    const now = new Date();
    const totalLoss = finLosses.reduce((s, l) => s + l.qty, 0);

    const record = {
      ...lot,
      saida:       now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' }),
      data:        now.toLocaleDateString('pt-BR'),
      turno:       finTurno,
      operador:    nome,
      perdas:      [...finLosses],
      totalPerdas: totalLoss,
      qtyFinal:    lot.qty - totalLoss,
      obs:         document.getElementById('fin-obs').value.trim(),
      status:      'FINALIZADO'
    };

    // 1. Remove da produção IMEDIATAMENTE
    const supaId = lot.supaId || null;
    delete activeLots[linha];
    currentDetailLine = null;
    saveActiveLots();

    // 2. Mostra overlay de sucesso
    const overlay = document.getElementById('success-overlay');
    const msg     = document.getElementById('success-msg');
    msg.textContent = 'Tudo concluído com sucesso!';
    overlay.style.display = 'flex';

    // 3. Envia para Supabase em background (não bloqueia)
    supaClose(supaId, record).then(ok => {
      msg.textContent = ok ? 'Finalização concluída e salva na nuvem ✓' : 'Finalização concluída ✓';
    }).catch(() => {
      msg.textContent = 'Finalização concluída ✓';
    });

    // 4. Exporta CSV (não bloqueia em caso de erro)
    try { exportCSV(record); } catch(e) { console.warn('CSV export falhou:', e); }

    // 5. Volta para home automaticamente após a confirmação visual
    const voltar = () => {
      if (overlay.dataset.closing === '1') return;
      overlay.dataset.closing = '1';
      clearTimeout(timerHome);
      overlay.removeEventListener('click', voltar);
      overlay.style.display = 'none';
      overlay.dataset.closing = '0';
      go('screen-home');
    };
    overlay.addEventListener('click', voltar);
    const timerHome = setTimeout(voltar, 2200);
  }

function endLot() { goToFinalizacao(); }

function editTipoRenderChips(filter) {
    const container = document.getElementById('edit-tipo-chips');
    if (!container) return;
    const f = (filter || '').toUpperCase().trim();
    const visible = f ? TIPOS.filter(t => t.code.startsWith(f)) : TIPOS;
    container.innerHTML = visible.map(t => {
      const isLight = ['#f59e0b','#9ca3af','#4ade80','#60a5fa','#5eead4'].includes(t.color);
      return `<button onclick="editTipoSelect('${t.code}','${t.color}')" style="
        padding:8px 14px;border:none;border-radius:20px;background:${t.color};cursor:pointer;
        font-family:'Barlow Condensed',sans-serif;font-size:16px;font-weight:700;
        color:${isLight ? '#1a1a1a' : '#fff'};letter-spacing:1px;
        box-shadow:0 1px 3px rgba(0,0,0,0.15);">${t.code}</button>`;
    }).join('');
  }

function editTipoFilter(val) {
    editTipoRenderChips(val);
    if (!TIPOS.find(t => t.code === val.toUpperCase().trim())) {
      document.getElementById('edit-tipo').value = val.toUpperCase().trim();
    }
  }

function editTipoSelect(code, color) {
    document.getElementById('edit-tipo').value = code;
    document.getElementById('edit-tipo-search').value = '';
    editTipoRenderChips('');
    const sel = document.getElementById('edit-tipo-selected');
    sel.style.display = 'flex';
    document.getElementById('edit-tipo-dot').style.background = color;
    const label = document.getElementById('edit-tipo-label');
    label.textContent = code;
    label.style.color = color;
  }

function editTipoDeselect() {
    document.getElementById('edit-tipo').value = '';
    document.getElementById('edit-tipo-search').value = '';
    document.getElementById('edit-tipo-selected').style.display = 'none';
    editTipoRenderChips('');
  }

function openEditLot() {
    const lot = activeLots[currentDetailLine];
    if (!lot) return;
    document.getElementById('edit-qty').value = lot.qty;

    // Init chips
    editTipoRenderChips('');
    const tipoAtual = TIPOS.find(t => t.code === lot.tipo);
    if (tipoAtual) {
      editTipoSelect(tipoAtual.code, tipoAtual.color);
    } else {
      document.getElementById('edit-tipo').value = lot.tipo;
      document.getElementById('edit-tipo-search').value = lot.tipo;
    }

    // Highlight current line
    ['B','C','D','F'].forEach(l => {
      const btn = document.getElementById(`edit-line-${l}`);
      if (!btn) return;
      const sel = l === lot.linha;
      btn.style.borderColor = sel ? 'var(--black)' : 'var(--border)';
      btn.style.background  = sel ? 'var(--black)' : 'var(--white)';
      btn.querySelector('div').style.color = sel ? '#fff' : 'var(--black)';
    });
    document.getElementById('edit-lot-modal').style.display = 'flex';
  }

function editSelectLine(linha) {
    ['B','C','D','F'].forEach(l => {
      const btn = document.getElementById(`edit-line-${l}`);
      if (!btn) return;
      const sel = l === linha;
      btn.style.borderColor = sel ? 'var(--black)' : 'var(--border)';
      btn.style.background  = sel ? 'var(--black)' : 'var(--white)';
      btn.querySelector('div').style.color = sel ? '#fff' : 'var(--black)';
    });
  }

function closeEditLot() {
    document.getElementById('edit-lot-modal').style.display = 'none';
  }

function saveEditLot() {
    const tipo = document.getElementById('edit-tipo').value.trim().toUpperCase();
    const qty  = parseInt(document.getElementById('edit-qty').value);

    // Detect selected line
    const novaLinha = ['B','C','D','F'].find(l => {
      const btn = document.getElementById(`edit-line-${l}`);
      return btn && btn.style.background === 'rgb(26, 26, 26)';
    }) || activeLots[currentDetailLine].linha;

    if (!tipo) return showToast('Informe o Tipo / Modelo.');
    if (!qty || qty <= 0) return showToast('Quantidade inválida.');

    // Se mudou de linha, mover o lote
    const linhaAtual = currentDetailLine;
    const lot = activeLots[linhaAtual];

    lot.tipo  = tipo;
    lot.qty   = qty;

    if (novaLinha !== linhaAtual) {
      if (activeLots[novaLinha]) return showToast(`Linha ${novaLinha} já tem lote ativo.`);
      lot.linha = novaLinha;
      activeLots[novaLinha] = lot;
      delete activeLots[linhaAtual];
      currentDetailLine = novaLinha;
      document.getElementById('detail-title').textContent = `LINHA ${novaLinha}`;
      document.getElementById('d-linha').textContent = novaLinha;
    }

    saveActiveLots();
    document.getElementById('d-tipo').textContent = tipo;
    document.getElementById('d-qty').textContent  = qty.toLocaleString('pt-BR');

    // Atualiza chip
    const tipoColor = getTipoColor(tipo);
    const isLight = ['#f59e0b','#9ca3af','#4ade80','#60a5fa','#5eead4'].includes(tipoColor);
    const chip = document.getElementById('d-tipo-chip');
    if (chip) {
      chip.style.display = 'inline-block';
      chip.innerHTML = `<span style="display:inline-block;padding:4px 12px;border-radius:20px;background:${tipoColor};font-family:'Barlow Condensed',sans-serif;font-size:14px;font-weight:700;color:${isLight ? '#1a1a1a' : '#fff'};letter-spacing:1px;margin-top:6px;">${tipo}</span>`;
    }
    closeEditLot();
    showToast('Lote corrigido.');
  }

function openTransfer() {
    const from = currentDetailLine;
    selectedTransferLine = null;
    document.getElementById('transfer-from').textContent = `Linha ${from}`;
    document.getElementById('btn-confirm-transfer').disabled = true;
    document.getElementById('btn-confirm-transfer').style.opacity = '0.4';

    // Only show other real lines (exclude current)
    const otherLines = ALL_LINES.filter(l => l !== from);
    const opts = document.getElementById('transfer-options');
    opts.innerHTML = otherLines.map(linha => {
      const isActive = !!activeLots[linha];
      return `
        <button onclick="selectTransferLine('${linha}', ${isActive})" id="topt-${linha}" style="
          border:2px solid ${isActive ? '#93c5fd' : 'var(--border)'};
          border-radius:4px; padding:16px 10px;
          background:${isActive ? '#eff6ff' : 'var(--white)'};
          cursor:${isActive ? 'not-allowed' : 'pointer'};
          text-align:center; transition: all 0.15s; position:relative;
        ">
          ${isActive ? `<div style="width:8px;height:8px;border-radius:50%;background:var(--blue);box-shadow:0 0 6px var(--blue);animation:blink 1.8s ease-in-out infinite;margin:0 auto 6px;"></div>` : `<div style="width:8px;height:8px;border-radius:50%;background:var(--light);margin:0 auto 6px;"></div>`}
          <div style="font-family:'Barlow Condensed',sans-serif;font-size:24px;font-weight:700;color:${isActive ? 'var(--blue)' : 'var(--black)'}">${linha}</div>
          <div style="font-size:10px;letter-spacing:1px;text-transform:uppercase;color:${isActive ? 'var(--blue)' : 'var(--gray)'};margin-top:3px">${isActive ? 'Em produção' : 'Livre'}</div>
        </button>`;
    }).join('');

    const modal = document.getElementById('transfer-modal');
    modal.style.display = 'flex';
  }

function selectTransferLine(linha, isActive) {
    if (isActive) {
      showToast('Indisponível — redirecione, por favor.');
      return;
    }
    selectedTransferLine = linha;

    // highlight selected, reset others
    ALL_LINES.filter(l => l !== currentDetailLine).forEach(l => {
      const btn = document.getElementById(`topt-${l}`);
      if (!btn) return;
      const isOccupied = !!activeLots[l];
      if (!isOccupied) {
        btn.style.borderColor = l === linha ? 'var(--black)' : 'var(--border)';
        btn.style.background = l === linha ? '#f0f0ee' : 'var(--white)';
      }
    });

    document.getElementById('btn-confirm-transfer').disabled = false;
    document.getElementById('btn-confirm-transfer').style.opacity = '1';
  }

function confirmTransfer() {
    if (!selectedTransferLine || !currentDetailLine) return;
    const from = currentDetailLine;
    const to = selectedTransferLine;
    const now = new Date().toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' });

    // move lot — copia profunda para preservar array transfers
    const lot = { ...activeLots[from], transfers: [...(activeLots[from].transfers || [])] };
    lot.transfers.push({ de: from, para: to, hora: now });
    lot.linha = to;

    delete activeLots[from];
    activeLots[to] = lot;
    currentDetailLine = to;

    // update detail view
    document.getElementById('detail-title').textContent = `LINHA ${to}`;
    document.getElementById('d-linha').textContent = to;

    // show transfer log
    renderTransferLog(lot.transfers);

    closeTransfer();
    showToast(`Lote transferido: Linha ${from} → Linha ${to}`);
    saveActiveLots();
    renderProd();
  }

function renderTransferLog(transfers) {
    if (!transfers || transfers.length === 0) return;
    document.getElementById('transfer-log').style.display = 'block';
    document.getElementById('transfer-log-list').innerHTML = transfers.map((t, i) => `
      <div style="padding:16px 18px;border-bottom:1px solid var(--light);${i===transfers.length-1?'border-bottom:none':''}">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:4px">
          <span style="font-family:'Barlow Condensed',sans-serif;font-size:22px;font-weight:700;color:var(--black)">Linha ${t.de}</span>
          <span style="flex:1;display:flex;align-items:center;gap:0;margin:0 4px">
            <span style="flex:1;height:2px;background:linear-gradient(90deg,var(--gray),var(--black))"></span>
            <span style="font-size:18px;color:var(--black);line-height:1">▶</span>
          </span>
          <span style="font-family:'Barlow Condensed',sans-serif;font-size:22px;font-weight:700;color:var(--blue)">Linha ${t.para}</span>
        </div>
        <div style="font-size:12px;color:var(--gray)">Transferido às ${t.hora}</div>
      </div>`).join('');
  }

function closeTransfer() {
    document.getElementById('transfer-modal').style.display = 'none';
    selectedTransferLine = null;
  }
