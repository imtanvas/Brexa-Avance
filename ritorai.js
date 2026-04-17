function renderRitoraiPanel() {
    const list  = document.getElementById('rit-active-list');
    const count = document.getElementById('rit-active-count');
    const items = [];

    if (ritSprayData) items.push({ tipo_rit: 'SPRAY', data: ritSprayData });
    if (ritDipData)   items.push({ tipo_rit: 'DIP',   data: ritDipData   });

    count.textContent = items.length === 0 ? '0 ativos' : `${items.length} ativo${items.length > 1 ? 's' : ''}`;

    if (items.length === 0) {
      list.innerHTML = `
        <div style="padding:32px 20px;text-align:center;color:var(--gray)">
          <svg width="32" height="32" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" fill="#ccc" style="margin-bottom:8px"><path d="M4.03,11.837c1.141-.541,1.56-.869,2.364-1.826,.355-.423,.301-1.054-.122-1.409-.423-.354-1.054-.3-1.409,.122-.006,.007-.012,.014-.018,.021,.711-3.27,2.888-4.591,7.237-4.591,4.61,0,6.735,1.482,7.334,5.116,.089,.544,.604,.914,1.148,.824s.914-.604,.824-1.149c-1.003-6.087-5.792-6.791-9.307-6.791-3.487,0-8.033,.708-9.214,6.329-.261-.457-.838-.633-1.315-.397-.494,.248-.693,.849-.445,1.342,.556,1.108,.892,1.51,1.872,2.291,.314,.25,.708,.28,1.051,.117Z"/><path d="M22.894,14.571c-.556-1.108-.888-1.516-1.872-2.291-.299-.236-.705-.282-1.051-.117-1.14,.545-1.56,.869-2.364,1.826-.355,.423-.301,1.054,.122,1.409,.425,.355,1.054,.301,1.409-.122,.006-.007,.012-.014,.018-.021-.711,3.27-2.888,4.591-7.237,4.591-4.61,0-6.735-1.482-7.334-5.116-.089-.544-.602-.91-1.148-.824-.545,.09-.914,.604-.824,1.149,1.003,6.087,5.792,6.791,9.307,6.791,3.487,0,8.033-.708,9.214-6.329,.462,.712,1.141,.488,1.315,.397,.491-.255,.693-.849,.445-1.342Z"/></svg>
          <div style="font-size:12px;letter-spacing:0.5px">Nenhum ritorai em andamento.</div>
        </div>`;
      return;
    }

    list.innerHTML = items.map(item => {
      const d = item.data;
      const isSpray = item.tipo_rit === 'SPRAY';
      const cor = isSpray ? 'var(--blue)' : 'var(--accent)';
      return `
        <div onclick="openRitoraiOut('${item.tipo_rit}')" style="
          display:flex;align-items:center;padding:16px 18px;gap:14px;
          border-bottom:1px solid var(--light);cursor:pointer;transition:background 0.15s;
        " onmousedown="this.style.background='#f9f9f7'" onmouseup="this.style.background=''">
          <div style="width:10px;height:10px;border-radius:50%;background:${cor};flex-shrink:0;box-shadow:0 0 6px ${cor};animation:blink 1.8s ease-in-out infinite"></div>
          <div style="flex:1;min-width:0">
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:18px;font-weight:700;color:var(--black)">${item.tipo_rit} · ${d.tipo}</div>
            <div style="font-size:11px;color:var(--gray);margin-top:2px">${d.lote ? d.lote + ' · ' : ''}Entrada ${d.entrada} · Linha ${d.linha}</div>
          </div>
          <div style="text-align:right;flex-shrink:0">
            <div style="font-family:'Barlow Condensed',sans-serif;font-size:20px;font-weight:700;color:var(--black)">${d.qty.toLocaleString('pt-BR')}</div>
            <div style="font-size:10px;color:${cor};letter-spacing:1px;text-transform:uppercase">ativo</div>
          </div>
          <span style="font-size:16px;color:var(--gray)">›</span>
        </div>`;
    }).join('');
  }

function openRitoraiOut(tipo_rit) {
    if (tipo_rit === 'SPRAY') {
      // Prepopulate OUT screen
      document.getElementById('rit-out-tipo').textContent = ritSprayData.tipo;
      document.getElementById('rit-out-qty').textContent  = ritSprayData.qty.toLocaleString('pt-BR');
      document.getElementById('rit-qty-final').textContent = ritSprayData.qty.toLocaleString('pt-BR');
      document.getElementById('rit-loss-display').textContent = '0';
      document.getElementById('rit-loss-display').style.color = 'var(--black)';
      document.getElementById('rit-loss-list').style.display = 'none';
      document.getElementById('rit-loss-list').innerHTML = '';
      document.getElementById('rit-nome-out').value = ritSprayData.nome || '';
      ritLosses = []; ritLossQty = 0; ritCat = null;
      ['A','B','C'].forEach(c => {
        const btn = document.getElementById(`rit-cat-${c}`);
        btn.style.background = 'var(--bg)';
        btn.style.borderTopColor = 'transparent';
        btn.querySelector('div').style.color = 'var(--black)';
        btn.querySelectorAll('div')[1].style.color = 'var(--gray)';
      });
      go('screen-rit-spray-out');
    } else {
      // DIP OUT
      document.getElementById('dip-out-lote').textContent  = ritDipData.lote;
      document.getElementById('dip-out-tipo').textContent  = ritDipData.tipo;
      document.getElementById('dip-out-qty').textContent   = ritDipData.qty.toLocaleString('pt-BR');
      document.getElementById('dip-out-linha').textContent = `Linha ${ritDipData.linha}`;
      document.getElementById('dip-qty-final').textContent = ritDipData.qty.toLocaleString('pt-BR');
      document.getElementById('dip-loss-display').textContent = '0';
      document.getElementById('dip-loss-display').style.color = 'var(--black)';
      document.getElementById('dip-loss-list').style.display = 'none';
      document.getElementById('dip-loss-list').innerHTML = '';
      document.getElementById('dip-nome-out').value = ritDipData.nome || '';
      dipLosses = []; dipLossQty = 0; dipCat = null;
      ['A','B','C'].forEach(c => {
        const btn = document.getElementById(`dip-cat-${c}`);
        btn.style.background = 'var(--bg)';
        btn.style.borderTopColor = 'transparent';
        btn.querySelector('div').style.color = 'var(--black)';
        btn.querySelectorAll('div')[1].style.color = 'var(--gray)';
      });
      go('screen-rit-dip-out');
    }
  }

function sprayTipoRenderChips(filter) {
    const container = document.getElementById('spray-tipo-chips');
    if (!container) return;
    const f = (filter || '').toUpperCase().trim();
    const visible = f ? TIPOS.filter(t => t.code.startsWith(f)) : TIPOS;
    container.innerHTML = visible.map(t => {
      const isLight = ['#f59e0b','#9ca3af','#4ade80','#60a5fa','#5eead4'].includes(t.color);
      return `<button onclick="sprayTipoSelect('${t.code}','${t.color}')" style="
        padding:8px 14px;border:none;border-radius:20px;background:${t.color};cursor:pointer;
        font-family:'Barlow Condensed',sans-serif;font-size:16px;font-weight:700;
        color:${isLight ? '#1a1a1a' : '#fff'};letter-spacing:1px;
        box-shadow:0 1px 3px rgba(0,0,0,0.15);">${t.code}</button>`;
    }).join('');
    if (visible.length === 0 && f) {
      container.innerHTML = `<div style="font-size:12px;color:var(--gray);padding:4px 0">Tipo não mapeado — será registrado como digitado.</div>`;
      document.getElementById('rit-tipo').value = f;
    }
  }

function sprayTipoFilter(val) {
    sprayTipoRenderChips(val);
    if (!TIPOS.find(t => t.code === val.toUpperCase().trim())) {
      document.getElementById('rit-tipo').value = val.toUpperCase().trim();
      document.getElementById('spray-tipo-selected').style.display = 'none';
    }
  }

function sprayTipoSelect(code, color) {
    document.getElementById('rit-tipo').value = code;
    document.getElementById('rit-tipo-search').value = '';
    sprayTipoRenderChips('');
    const sel = document.getElementById('spray-tipo-selected');
    sel.style.display = 'flex';
    document.getElementById('spray-tipo-dot').style.background = color;
    const label = document.getElementById('spray-tipo-label');
    label.textContent = code;
    label.style.color = color;
  }

function sprayTipoDeselect() {
    document.getElementById('rit-tipo').value = '';
    document.getElementById('rit-tipo-search').value = '';
    document.getElementById('spray-tipo-selected').style.display = 'none';
    sprayTipoRenderChips('');
  }

function ritSelectLine(mode, linha) {
    const prefix = mode === 'spray' ? 'spray' : 'dip';
    ['B','C','D','F'].forEach(l => {
      const btn = document.getElementById(`${prefix}-line-${l}`);
      if (!btn) return;
      const sel = l === linha;
      btn.style.borderColor = sel ? 'var(--black)' : 'var(--border)';
      btn.style.background  = sel ? 'var(--black)' : 'var(--white)';
      btn.querySelector('div').style.color = sel ? '#fff' : 'var(--black)';
    });
    if (mode === 'spray') ritSprayLine = linha;
    else {
      ritDipLine = linha;
      const lot = activeLots[linha];
      const lotInfo   = document.getElementById('dip-lot-info');
      const formFields = document.getElementById('dip-form-fields');
      const display   = document.getElementById('dip-tipo-display');
      const loteDisp  = document.getElementById('dip-lote-display');
      const inputTipo = document.getElementById('dip-tipo');
      const inputLote = document.getElementById('dip-lote');

      if (lot) {
        const color = getTipoColor(lot.tipo);
        const isLight = ['#f59e0b','#9ca3af','#4ade80','#60a5fa','#5eead4'].includes(color);
        display.innerHTML = `<span style="
          display:inline-block;padding:6px 14px;border-radius:20px;background:${color};
          font-family:'Barlow Condensed',sans-serif;font-size:18px;font-weight:700;
          color:${isLight ? '#1a1a1a' : '#fff'};letter-spacing:1px;">${lot.tipo}</span>`;
        loteDisp.textContent = lot.lote;
        inputTipo.value = lot.tipo;
        inputLote.value = lot.lote;
        lotInfo.style.display = 'block';
        formFields.style.display = 'flex';
      } else {
        display.innerHTML = `<span style="font-size:13px;color:#dc2626">Nenhum lote ativo nessa linha.</span>`;
        loteDisp.textContent = '—';
        inputTipo.value = '';
        inputLote.value = '';
        lotInfo.style.display = 'block';
        formFields.style.display = 'none';
      }
    }
  }

function ritDipConfirmIn() {
    const lote = document.getElementById('dip-lote').value.trim().toUpperCase();
    const tipo = document.getElementById('dip-tipo').value.trim().toUpperCase();
    const qty  = parseInt(document.getElementById('dip-qty').value);
    const nome = document.getElementById('dip-nome-in').value.trim();

    if (!lote) return showToast('Informe o número do lote.');
    if (!tipo) return showToast('Informe o Tipo / Modelo.');
    if (!qty || qty <= 0) return showToast('Informe a quantidade.');
    if (!nome) return showToast('Informe o nome do operador.');
    if (!ritDipLine) return showToast('Selecione a máquina (B, C, D ou F).');

    const now = new Date();
    ritDipData = {
      lote, tipo, qty, nome, linha: ritDipLine,
      entrada: now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' }),
      data:    now.toLocaleDateString('pt-BR')
    };

    // Reset OUT
    dipLosses = []; dipLossQty = 0; dipCat = null;
    document.getElementById('dip-out-lote').textContent  = lote;
    document.getElementById('dip-out-tipo').textContent  = tipo;
    document.getElementById('dip-out-qty').textContent   = qty.toLocaleString('pt-BR');
    document.getElementById('dip-out-linha').textContent = `Linha ${ritDipLine}`;
    document.getElementById('dip-qty-final').textContent = qty.toLocaleString('pt-BR');
    document.getElementById('dip-loss-display').textContent = '0';
    document.getElementById('dip-loss-display').style.color = 'var(--black)';
    document.getElementById('dip-loss-list').style.display = 'none';
    document.getElementById('dip-loss-list').innerHTML = '';
    document.getElementById('dip-nome-out').value = nome;
    ['A','B','C'].forEach(c => {
      const btn = document.getElementById(`dip-cat-${c}`);
      btn.style.background = 'var(--bg)';
      btn.style.borderTopColor = 'transparent';
      btn.querySelector('div').style.color = 'var(--black)';
      btn.querySelectorAll('div')[1].style.color = 'var(--gray)';
    });

    go('screen-ritorai');
    showToast('DIP IN registrado — clique para finalizar.');
  }

function dipSelectCat(cat) {
    dipCat = cat;
    ['A','B','C'].forEach(c => {
      const btn = document.getElementById(`dip-cat-${c}`);
      const sel = c === cat;
      btn.style.background = sel ? 'var(--black)' : 'var(--bg)';
      btn.style.borderTopColor = sel ? 'var(--accent)' : 'transparent';
      btn.querySelector('div').style.color = sel ? '#fff' : 'var(--black)';
      btn.querySelectorAll('div')[1].style.color = sel ? 'rgba(255,255,255,0.6)' : 'var(--gray)';
    });
  }

function dipChangeQty(delta) {
    dipLossQty = Math.max(0, dipLossQty - delta);
    const el = document.getElementById('dip-loss-display');
    el.textContent = dipLossQty;
    el.style.color = dipLossQty > 0 ? 'var(--red)' : 'var(--black)';
  }

function dipAddLoss() {
    if (!dipCat) return showToast('Selecione a categoria: A, B ou C.');
    if (dipLossQty === 0) return showToast('Quantidade deve ser maior que zero.');
    const totalJa = dipLosses.reduce((s, l) => s + l.qty, 0);
    if (ritDipData && (totalJa + dipLossQty) > ritDipData.qty) {
      return showToast(`Perdas não podem ultrapassar ${ritDipData.qty.toLocaleString('pt-BR')} peças.`);
    }
    const catNames = { A: 'Queda', B: 'Perda', C: 'Quebra' };
    dipLosses.push({ cat: dipCat, name: catNames[dipCat], qty: dipLossQty });
    dipLossQty = 0; dipCat = null;
    const el = document.getElementById('dip-loss-display');
    el.textContent = '0'; el.style.color = 'var(--black)';
    ['A','B','C'].forEach(c => {
      const btn = document.getElementById(`dip-cat-${c}`);
      btn.style.background = 'var(--bg)';
      btn.style.borderTopColor = 'transparent';
      btn.querySelector('div').style.color = 'var(--black)';
      btn.querySelectorAll('div')[1].style.color = 'var(--gray)';
    });
    dipRenderLosses();
    showToast('Perda adicionada.');
  }

function dipRemoveLoss(idx) {
    dipLosses.splice(idx, 1);
    dipRenderLosses();
  }

function dipRenderLosses() {
    if (!ritDipData) return;
    const total = dipLosses.reduce((s, l) => s + l.qty, 0);
    document.getElementById('dip-qty-final').textContent = (ritDipData.qty - total).toLocaleString('pt-BR');
    const list = document.getElementById('dip-loss-list');
    if (dipLosses.length === 0) { list.style.display = 'none'; list.innerHTML = ''; return; }
    list.style.display = 'flex';
    list.innerHTML = dipLosses.map((l, i) => `
      <div style="background:var(--white);border:1.5px solid var(--border);border-radius:4px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden">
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
        <button onclick="dipRemoveLoss(${i})" style="border:none;background:none;color:var(--gray);font-size:18px;cursor:pointer;padding:4px">✕</button>
      </div>`).join('');
  }

function ritDipConfirmOut() {
    const nome = document.getElementById('dip-nome-out').value.trim();
    if (!nome) return showToast('Informe o nome do operador.');
    if (!ritDipData) return showToast('Nenhum IN registrado.');

    const now = new Date();
    const total  = dipLosses.reduce((s, l) => s + l.qty, 0);
    const perdaA = dipLosses.filter(p=>p.cat==='A').reduce((s,p)=>s+p.qty,0);
    const perdaB = dipLosses.filter(p=>p.cat==='B').reduce((s,p)=>s+p.qty,0);
    const perdaC = dipLosses.filter(p=>p.cat==='C').reduce((s,p)=>s+p.qty,0);

    const record = {
      lote:        ritDipData.lote,
      tipo:        ritDipData.tipo,
      qty:         ritDipData.qty,
      qty_final:   ritDipData.qty - total,
      total_perdas: total,
      perda_a: perdaA, perda_b: perdaB, perda_c: perdaC,
      linha:       ritDipData.linha,
      operador:    nome,
      entrada:     ritDipData.entrada,
      saida:       now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' }),
      data:        now.toLocaleDateString('pt-BR'),
      tipo_rit:    'DIP'
    };

    supaRitorai(record);

    const overlay = document.getElementById('success-overlay');
    const msg     = document.getElementById('success-msg');
    msg.textContent = `Ritorai DIP finalizado — ${record.qty_final.toLocaleString('pt-BR')} peças OK`;
    overlay.style.display = 'flex';

    // Reset
    ritDipData = null; dipLosses = []; dipLossQty = 0; dipCat = null; ritDipLine = null;
    document.getElementById('dip-qty').value = '';
    document.getElementById('dip-nome-in').value = '';
    document.getElementById('dip-tipo').value = '';
    document.getElementById('dip-lote').value = '';
    document.getElementById('dip-lot-info').style.display = 'none';
    document.getElementById('dip-form-fields').style.display = 'none';
    ['B','C','D','F'].forEach(l => {
      const btn = document.getElementById(`dip-line-${l}`);
      if (btn) { btn.style.borderColor='var(--border)'; btn.style.background='var(--white)'; btn.querySelector('div').style.color='var(--black)'; }
    });
    ['B','C','D','F'].forEach(l => {
      const btn = document.getElementById(`dip-line-${l}`);
      if (btn) { btn.style.borderColor='var(--border)'; btn.style.background='var(--white)'; btn.querySelector('div').style.color='var(--black)'; }
    });

    const voltar = () => {
      if (overlay.dataset.closing === '1') return;
      overlay.dataset.closing = '1';
      clearTimeout(timerDip);
      overlay.removeEventListener('click', voltar);
      overlay.style.display = 'none';
      overlay.dataset.closing = '0';
      go('screen-home');
    };
    overlay.addEventListener('click', voltar);
    const timerDip = setTimeout(voltar, 2200);
  }

function ritSprayConfirmIn() {
    const tipo = document.getElementById('rit-tipo').value.trim().toUpperCase();
    const qty  = parseInt(document.getElementById('rit-qty').value);
    const nome = document.getElementById('rit-nome-in').value.trim();

    if (!tipo) return showToast('Informe o Tipo / Modelo.');
    if (!qty || qty <= 0) return showToast('Informe a quantidade.');
    if (!nome) return showToast('Informe o nome do operador.');
    if (!ritSprayLine) return showToast('Selecione a máquina (B, C, D ou F).');

    const now = new Date();
    ritSprayData = {
      tipo, qty, nome, linha: ritSprayLine,
      entrada: now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' }),
      data:    now.toLocaleDateString('pt-BR')
    };

    // Reset OUT state
    ritLosses = [];
    ritLossQty = 0;
    ritCat = null;

    document.getElementById('rit-out-tipo').textContent = tipo;
    document.getElementById('rit-out-qty').textContent  = qty.toLocaleString('pt-BR');
    document.getElementById('rit-qty-final').textContent = qty.toLocaleString('pt-BR');
    document.getElementById('rit-loss-display').textContent = '0';
    document.getElementById('rit-loss-display').style.color = 'var(--black)';
    document.getElementById('rit-loss-list').style.display = 'none';
    document.getElementById('rit-loss-list').innerHTML = '';
    document.getElementById('rit-nome-out').value = nome;
    ['A','B','C'].forEach(c => {
      const btn = document.getElementById(`rit-cat-${c}`);
      btn.style.background = 'var(--bg)';
      btn.style.borderTopColor = 'transparent';
      btn.querySelector('div').style.color = 'var(--black)';
      btn.querySelectorAll('div')[1].style.color = 'var(--gray)';
    });

    go('screen-ritorai');
    showToast('Spray IN registrado — clique para finalizar.');
  }

function ritSelectCat(cat) {
    ritCat = cat;
    ['A','B','C'].forEach(c => {
      const btn = document.getElementById(`rit-cat-${c}`);
      const sel = c === cat;
      btn.style.background = sel ? 'var(--black)' : 'var(--bg)';
      btn.style.borderTopColor = sel ? 'var(--accent)' : 'transparent';
      btn.querySelector('div').style.color = sel ? '#fff' : 'var(--black)';
      btn.querySelectorAll('div')[1].style.color = sel ? 'rgba(255,255,255,0.6)' : 'var(--gray)';
    });
  }

function ritChangeQty(delta) {
    ritLossQty = Math.max(0, ritLossQty - delta);
    const el = document.getElementById('rit-loss-display');
    el.textContent = ritLossQty;
    el.style.color = ritLossQty > 0 ? 'var(--red)' : 'var(--black)';
  }

function ritAddLoss() {
    if (!ritCat) return showToast('Selecione a categoria: A, B ou C.');
    if (ritLossQty === 0) return showToast('Quantidade deve ser maior que zero.');
    const totalJa = ritLosses.reduce((s, l) => s + l.qty, 0);
    if (ritSprayData && (totalJa + ritLossQty) > ritSprayData.qty) {
      return showToast(`Perdas não podem ultrapassar ${ritSprayData.qty.toLocaleString('pt-BR')} peças.`);
    }

    const catNames = { A: 'Queda', B: 'Perda', C: 'Quebra' };
    ritLosses.push({ cat: ritCat, name: catNames[ritCat], qty: ritLossQty });

    ritLossQty = 0;
    ritCat = null;
    const el = document.getElementById('rit-loss-display');
    el.textContent = '0';
    el.style.color = 'var(--black)';
    ['A','B','C'].forEach(c => {
      const btn = document.getElementById(`rit-cat-${c}`);
      btn.style.background = 'var(--bg)';
      btn.style.borderTopColor = 'transparent';
      btn.querySelector('div').style.color = 'var(--black)';
      btn.querySelectorAll('div')[1].style.color = 'var(--gray)';
    });

    ritRenderLosses();
    showToast('Perda adicionada.');
  }

function ritRemoveLoss(idx) {
    ritLosses.splice(idx, 1);
    ritRenderLosses();
  }

function ritRenderLosses() {
    if (!ritSprayData) return;
    const total = ritLosses.reduce((s, l) => s + l.qty, 0);
    const final = ritSprayData.qty - total;
    document.getElementById('rit-qty-final').textContent = final.toLocaleString('pt-BR');

    const list = document.getElementById('rit-loss-list');
    if (ritLosses.length === 0) { list.style.display = 'none'; list.innerHTML = ''; return; }
    list.style.display = 'flex';
    list.innerHTML = ritLosses.map((l, i) => `
      <div style="background:var(--white);border:1.5px solid var(--border);border-top:3px solid var(--accent);border-radius:4px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;position:relative;overflow:hidden">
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
        <button onclick="ritRemoveLoss(${i})" style="border:none;background:none;color:var(--gray);font-size:18px;cursor:pointer;padding:4px">✕</button>
      </div>`).join('');
  }

function ritSprayConfirmOut() {
    const nome = document.getElementById('rit-nome-out').value.trim();
    if (!nome) return showToast('Informe o nome do operador.');
    if (!ritSprayData) return showToast('Nenhum IN registrado.');

    const now = new Date();
    const total = ritLosses.reduce((s, l) => s + l.qty, 0);
    const perdaA = ritLosses.filter(p=>p.cat==='A').reduce((s,p)=>s+p.qty,0);
    const perdaB = ritLosses.filter(p=>p.cat==='B').reduce((s,p)=>s+p.qty,0);
    const perdaC = ritLosses.filter(p=>p.cat==='C').reduce((s,p)=>s+p.qty,0);

    const record = {
      tipo:        ritSprayData.tipo,
      qty:         ritSprayData.qty,
      qtyFinal:    ritSprayData.qty - total,
      totalPerdas: total,
      perda_a:     perdaA,
      perda_b:     perdaB,
      perda_c:     perdaC,
      operador:    nome,
      entrada:     ritSprayData.entrada,
      saida:       now.toLocaleTimeString('pt-BR', { hour:'2-digit', minute:'2-digit' }),
      data:        now.toLocaleDateString('pt-BR'),
      tipo_rit:    'SPRAY'
    };

    // Envia ao Supabase (tabela ritorai)
    supaRitorai(record);

    // Overlay de sucesso
    const overlay = document.getElementById('success-overlay');
    const msg     = document.getElementById('success-msg');
    msg.textContent = `Ritorai Spray finalizado — ${record.qtyFinal.toLocaleString('pt-BR')} peças OK`;
    overlay.style.display = 'flex';

    // Reset
    ritSprayData = null; ritLosses = []; ritLossQty = 0; ritCat = null; ritSprayLine = null;
    sprayTipoDeselect();
    document.getElementById('rit-qty').value = '';
    document.getElementById('rit-nome-in').value = '';
    ['B','C','D','F'].forEach(l => {
      const btn = document.getElementById(`spray-line-${l}`);
      if (btn) { btn.style.borderColor='var(--border)'; btn.style.background='var(--white)'; btn.querySelector('div').style.color='var(--black)'; }
    });

    const voltar = () => {
      if (overlay.dataset.closing === '1') return;
      overlay.dataset.closing = '1';
      clearTimeout(timerRit);
      overlay.removeEventListener('click', voltar);
      overlay.style.display = 'none';
      overlay.dataset.closing = '0';
      go('screen-home');
    };
    overlay.addEventListener('click', voltar);
    const timerRit = setTimeout(voltar, 2200);
  }
