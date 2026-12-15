/* GasKita - storefront */
(function () {
  const { rp, esc } = GK;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  let filter = 'all', query = '', current = null;

  function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2600); }
  const getCart = () => GK.get(GK.K.c, []);
  function saveCart(c) { GK.set(GK.K.c, c); renderCart(); }
  const find = id => GK.products().find(p => p.id === id);

  function renderSettings() {
    const s = GK.settings();
    $$('[data-s]').forEach(e => (e.textContent = s[e.dataset.s] || ''));
    $$('[data-wa]').forEach(a => (a.href = 'https://wa.me/' + s.wa));
  }

  function renderProducts() {
    const list = GK.products().filter(p => (filter === 'all' || p.type === filter) && (p.name + ' ' + p.desc).toLowerCase().includes(query));
    $('#grid').innerHTML = list.length ? list.map(p => `
      <article class="card">
        <img src="${esc(GK.img(p))}" alt="${esc(p.name)}" loading="lazy">
        <div class="card-b">
          <span class="tag">${esc(p.type)}</span>
          <h3>${esc(p.name)}</h3>
          <p class="muted">${p.stock > 0 ? 'Stok ' + p.stock : 'Stok habis'}</p>
          <p class="price">${rp(p.price)} <small>beli baru</small></p>
          ${p.exchange > 0 ? `<p class="xprice">Tukar tabung kosong: <b>${rp(p.exchange)}</b></p>` : ''}
          <div class="row"><button class="btn ghost" data-act="detail" data-id="${p.id}">Detail</button>
          <button class="btn" data-act="add" data-mode="baru" data-id="${p.id}" ${p.stock < 1 ? 'disabled' : ''}>Beli baru</button>
          ${p.exchange > 0 ? `<button class="btn alt" data-act="add" data-mode="tukar" data-id="${p.id}" ${p.stock < 1 ? 'disabled' : ''}>Tukar gas</button>` : ''}</div>
        </div></article>`).join('') : '<p class="empty">Produk tidak ditemukan. Hapus kata kunci atau pilih Semua jenis.</p>';
  }

  const unit = (p, mode) => (mode === 'tukar' && p.exchange > 0 ? p.exchange : p.price);
  const modeLabel = m => (m === 'tukar' ? 'Tukar gas' : 'Beli baru');
  const usedQty = (c, id) => c.filter(x => x.id === id).reduce((a, x) => a + x.qty, 0);

  function addToCart(id, qty, mode) {
    mode = mode === 'tukar' ? 'tukar' : 'baru';
    const p = find(id), c = getCart(); if (!p) return;
    if (mode === 'tukar' && !(p.exchange > 0)) { toast('Tukar gas belum tersedia untuk produk ini'); return; }
    if (usedQty(c, id) + qty > p.stock) { toast('Stok ' + p.name + ' hanya ' + p.stock); return; }
    const it = c.find(x => x.id === id && (x.mode || 'baru') === mode);
    if (it) it.qty += qty; else c.push({ id, qty, mode });
    saveCart(c); toast(p.name + ' (' + modeLabel(mode) + ') masuk keranjang');
  }

  function cartLines() { return getCart().map(i => { const p = find(i.id), mode = i.mode || 'baru'; return p && { p, qty: i.qty, mode, price: unit(p, mode) }; }).filter(Boolean); }
  function renderCart() {
    const lines = cartLines(), sub = lines.reduce((a, l) => a + l.price * l.qty, 0);
    $('#cartCount').textContent = lines.reduce((a, l) => a + l.qty, 0);
    $('#cartItems').innerHTML = lines.length ? lines.map(l => `
      <div class="line"><img src="${esc(GK.img(l.p))}" alt=""><div><strong>${esc(l.p.name)}</strong> <span class="tag ${l.mode}">${modeLabel(l.mode)}</span><div class="muted">${rp(l.price)}</div>
      <div class="qty"><button data-q="-1" data-m="${l.mode}" data-id="${l.p.id}" aria-label="Kurangi">−</button><span>${l.qty}</span><button data-q="1" data-m="${l.mode}" data-id="${l.p.id}" aria-label="Tambah">+</button>
      <button class="link" data-rm="${l.p.id}" data-m="${l.mode}">Hapus</button></div></div><b>${rp(l.price * l.qty)}</b></div>`).join('')
      : '<p class="empty">Keranjang masih kosong. Pilih tabung gas dari daftar produk.</p>';
    $('#cartSub').textContent = rp(sub);
    $('#toCheckout').disabled = !lines.length;
  }
  const toggleCart = open => { $('#cart').classList.toggle('open', open); $('#scrim').classList.toggle('on', open); };

  function openProduct(id) {
    const p = find(id); if (!p) return; current = id;
    $('#pdBody').innerHTML = `<img src="${esc(GK.img(p))}" alt="${esc(p.name)}"><div><span class="tag">${esc(p.type)}</span><h2>${esc(p.name)}</h2>
      <p>${esc(p.desc)}</p><p class="price">${rp(p.price)}</p><p class="muted">${p.stock > 0 ? 'Stok tersedia: ' + p.stock : 'Stok habis'}</p>
      <label class="muted" for="pdMode">Jenis pembelian</label><select id="pdMode"><option value="baru">Beli baru (dengan tabung)</option>${p.exchange > 0 ? `<option value="tukar">Tukar tabung kosong – ${rp(p.exchange)}</option>` : ''}</select>
      <label class="muted" for="pdQty">Jumlah</label><input id="pdQty" type="number" min="1" max="${p.stock}" value="1" ${p.stock < 1 ? 'disabled' : ''}>
      <button class="btn" id="pdAdd" ${p.stock < 1 ? 'disabled' : ''}>Tambah ke keranjang</button></div>`;
    $('#dlgProduct').showModal();
  }

  function checkoutTotals() {
    const sub = cartLines().reduce((a, l) => a + l.price * l.qty, 0);
    const method = $('input[name=method]:checked').value, fee = method === 'delivery' ? Number(GK.settings().fee || 0) : 0;
    $('#sumSub').textContent = rp(sub); $('#sumFee').textContent = rp(fee); $('#sumTotal').textContent = rp(sub + fee);
    $('#fAddrWrap').style.display = method === 'delivery' ? '' : 'none';
    return { sub, fee, total: sub + fee, method };
  }
  function openCheckout() {
    toggleCart(false); $('#coForm').hidden = false; $('#coDone').hidden = true; $$('.err').forEach(e => (e.textContent = ''));
    $('#coLines').innerHTML = cartLines().map(l => `<li>${l.qty} × ${esc(l.p.name)} (${modeLabel(l.mode)}) <b>${rp(l.price * l.qty)}</b></li>`).join('');
    $('#xNote').hidden = !cartLines().some(l => l.mode === 'tukar');
    checkoutTotals(); $('#dlgCheckout').showModal();
  }
  const normPhone = v => { v = v.replace(/[\s-]/g, ''); return v.startsWith('+') ? v.slice(1) : v.startsWith('0') ? '62' + v.slice(1) : v; };

  function submitOrder(e) {
    e.preventDefault();
    const name = $('#fName').value.trim(), phone = $('#fPhone').value.trim(), addr = $('#fAddr').value.trim(), note = $('#fNote').value.trim();
    const t = checkoutTotals(); let ok = true;
    const err = (id, m) => { $('#' + id).textContent = m; if (m) ok = false; };
    err('eName', name.length < 3 ? 'Nama minimal 3 huruf.' : '');
    err('ePhone', /^(\+62|62|0)8[1-9][0-9]{6,11}$/.test(phone.replace(/[\s-]/g, '')) ? '' : 'Gunakan nomor WhatsApp Indonesia, contoh 081234567890.');
    err('eAddr', t.method === 'delivery' && addr.length < 8 ? 'Alamat pengantaran minimal 8 karakter.' : '');
    const lines = cartLines(); if (!lines.length) { toast('Keranjang kosong'); return; }
    for (const l of lines) if (lines.filter(x => x.p.id === l.p.id).reduce((a, x) => a + x.qty, 0) > l.p.stock) { toast('Stok ' + l.p.name + ' tidak cukup'); ok = false; }
    if (!ok) return;
    const order = { id: 'GK-' + Date.now().toString(36).toUpperCase().slice(-6), date: new Date().toISOString(), method: t.method,
      customer: { name, phone: normPhone(phone), address: t.method === 'delivery' ? addr : '', note },
      items: lines.map(l => ({ id: l.p.id, name: l.p.name + (l.mode === 'tukar' ? ' (Tukar gas)' : ' (Beli baru)'), mode: l.mode, price: l.price, qty: l.qty })), subtotal: t.sub, fee: t.fee, total: t.total, status: GK.STATUS[0] };
    GK.set(GK.K.o, [order, ...GK.orders()]);
    GK.set(GK.K.p, GK.products().map(p => { const n = lines.filter(x => x.p.id === p.id).reduce((a, x) => a + x.qty, 0); return n ? { ...p, stock: p.stock - n } : p; }));
    saveCart([]); renderProducts();
    const s = GK.settings();
    const msg = `Halo ${s.name}, saya ingin memesan (No. ${order.id}):\n` + order.items.map(i => `- ${i.qty} × ${i.name} (${rp(i.price * i.qty)})`).join('\n') +
      `\nSubtotal: ${rp(t.sub)}\nOngkir: ${rp(t.fee)}\nTotal: ${rp(t.total)}\nMetode: ${t.method === 'delivery' ? 'Diantar ke ' + addr : 'Ambil di toko'}\nNama: ${name}\nCatatan: ${note || '-'}` + (lines.some(l => l.mode === 'tukar') ? '\nSaya menukar tabung kosong dan akan menyiapkannya.' : '');
    $('#coForm').hidden = true; $('#coDone').hidden = false;
    $('#doneId').textContent = order.id; $('#doneWa').href = 'https://wa.me/' + s.wa + '?text=' + encodeURIComponent(msg);
    e.target.reset();
  }

  function track(e) {
    e.preventDefault();
    const id = $('#tId').value.trim().toUpperCase(), ph = normPhone($('#tPhone').value.trim()), out = $('#tOut');
    const o = GK.orders().find(x => x.id === id && x.customer.phone === ph);
    if (!o) { out.innerHTML = '<p class="empty">Pesanan tidak ditemukan. Periksa nomor pesanan dan nomor WhatsApp yang dipakai saat memesan.</p>'; return; }
    const at = GK.STATUS.indexOf(o.status);
    out.innerHTML = `<p><b>${esc(o.id)}</b> · ${rp(o.total)}</p><ol class="steps">${GK.STATUS.map((s, i) => `<li class="${i <= at ? 'on' : ''}">${s}</li>`).join('')}</ol>
      <p class="muted">Pesanan baru dianggap pasti setelah dikonfirmasi pihak toko.</p>`;
  }

  function renderArticles() {
    $('#articles').innerHTML = GK.articles().map(a => `<article class="card art" data-art="${a.id}" tabindex="0" role="button">
      ${a.image ? `<img src="${esc(a.image)}" alt="">` : ''}<div class="card-b"><h3>${esc(a.title)}</h3><p class="muted">${esc((a.content || '').slice(0, 110))}…</p><span class="link">Baca artikel</span></div></article>`).join('') || '<p class="empty">Belum ada artikel.</p>';
  }
  function openArticle(id) {
    const a = GK.articles().find(x => x.id === id); if (!a) return;
    $('#arBody').innerHTML = (a.image ? `<img src="${esc(a.image)}" alt="">` : '') + `<h2>${esc(a.title)}</h2>` + String(a.content || '').split('\n').filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('');
    $('#dlgArticle').showModal();
  }

  function bind() {
    $('#grid').addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return; b.dataset.act === 'add' ? addToCart(b.dataset.id, 1, b.dataset.mode) : openProduct(b.dataset.id); });
    $('#pdBody').addEventListener('click', e => { if (e.target.id === 'pdAdd') { const q = Math.max(1, parseInt($('#pdQty').value, 10) || 1); addToCart(current, q, $('#pdMode').value); $('#dlgProduct').close(); } });
    $('#search').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); renderProducts(); });
    $('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter = b.dataset.f; $$('#chips button').forEach(x => x.classList.toggle('on', x === b)); renderProducts(); });
    $('#cartBtn').onclick = () => toggleCart(true); $('#cartClose').onclick = $('#scrim').onclick = () => toggleCart(false);
    $('#cartItems').addEventListener('click', e => {
      const c = getCart(), q = e.target.closest('[data-q]'), r = e.target.closest('[data-rm]');
      if (q) { const it = c.find(x => x.id === q.dataset.id && (x.mode || 'baru') === q.dataset.m), p = find(q.dataset.id), d = Number(q.dataset.q);
        if (usedQty(c, it.id) + d > p.stock) return toast('Stok hanya ' + p.stock); if (it.qty + d < 1) return saveCart(c.filter(x => x !== it)); it.qty += d; saveCart(c); }
      if (r) saveCart(c.filter(x => !(x.id === r.dataset.rm && (x.mode || 'baru') === r.dataset.m)));
    });
    $('#toCheckout').onclick = openCheckout; $('#coForm').addEventListener('submit', submitOrder);
    $$('input[name=method]').forEach(i => i.addEventListener('change', checkoutTotals));
    $('#trackForm').addEventListener('submit', track);
    $('#articles').addEventListener('click', e => { const a = e.target.closest('[data-art]'); if (a) openArticle(a.dataset.art); });
    $('#articles').addEventListener('keydown', e => { if (e.key === 'Enter') { const a = e.target.closest('[data-art]'); if (a) openArticle(a.dataset.art); } });
    $$('[data-close]').forEach(b => (b.onclick = () => b.closest('dialog').close()));
    $('#menuBtn').onclick = () => $('#nav').classList.toggle('open');
    $$('#nav a').forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('open')));
    $$('.hero-cta').forEach(a => a.addEventListener('click', () => {}));
  }

  renderSettings(); renderProducts(); renderCart(); renderArticles(); bind();
  $('#year').textContent = new Date().getFullYear();
})();
