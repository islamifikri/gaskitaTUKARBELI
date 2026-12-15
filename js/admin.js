/* GasKita - admin dashboard (demo auth only) */
(function () {
  const { rp, esc } = GK, $ = (s, r = document) => r.querySelector(s);
  let tab = 'products', imgData = undefined;
  const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200); };
  const authed = () => GK.get(GK.K.auth, false) === true;
  const show = () => { $('#loginView').hidden = authed(); $('#appView').hidden = !authed(); if (authed()) render(); };
  const dlg = html => { $('#dlgBody').innerHTML = html; $('#dlg').showModal(); };
  const closeDlg = () => $('#dlg').close();
  const fmt = d => new Date(d).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

  $('#loginForm').addEventListener('submit', e => { e.preventDefault();
    if ($('#u').value.trim() === 'admin' && $('#pw').value === 'admin123') { GK.set(GK.K.auth, true); $('#lerr').textContent = ''; show(); }
    else $('#lerr').textContent = 'Username atau password salah.'; });
  $('#logout').onclick = () => { GK.set(GK.K.auth, false); show(); };
  $('#tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; tab = b.dataset.t; [...$('#tabs').children].forEach(x => x.classList.toggle('on', x === b)); render(); });

  function render() { ({ products: pProducts, orders: pOrders, articles: pArticles, settings: pSettings })[tab](); }

  /* Produk */
  function pProducts() {
    const l = GK.products();
    $('#panel').innerHTML = `<p><button class="btn" id="add">Tambah produk</button></p><div class="tw"><table><tr><th>Foto</th><th>Nama</th><th>Harga baru</th><th>Harga tukar</th><th>Stok</th><th>Aksi</th></tr>` +
      (l.map(p => `<tr><td><img class="thumb" src="${esc(GK.img(p))}" alt=""></td><td>${esc(p.name)}<br><span class="muted">${esc(p.type)}</span></td><td>${rp(p.price)}</td><td>${p.exchange > 0 ? rp(p.exchange) : 'Nonaktif'}</td><td>${p.stock}</td>
      <td class="acts"><button class="btn ghost" data-e="${p.id}">Edit</button><button class="btn danger" data-d="${p.id}">Hapus</button></td></tr>`).join('') || '<tr><td colspan="6">Belum ada produk.</td></tr>') + '</table></div>';
    $('#add').onclick = () => productForm();
    $('#panel').onclick = e => { const ed = e.target.closest('[data-e]'), d = e.target.closest('[data-d]');
      if (ed) productForm(l.find(p => p.id === ed.dataset.e));
      if (d && confirm('Hapus produk ini?')) { GK.set(GK.K.p, l.filter(p => p.id !== d.dataset.d)); toast('Produk dihapus'); pProducts(); } };
  }
  function productForm(p) {
    imgData = undefined; p = p || { name: '', type: '3 kg', price: '', exchange: 0, stock: '', desc: '' };
    dlg(`<form class="admform" id="pf"><h2>${p.id ? 'Edit' : 'Tambah'} produk</h2>
      <label>Nama<input name="name" value="${esc(p.name)}" required></label>
      <label>Jenis<select name="type">${['3 kg', '5,5 kg', '12 kg'].map(t => `<option ${t === p.type ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Harga beli baru (Rp)<input name="price" type="number" min="0" step="500" value="${p.price}" required></label>
      <label>Harga tukar gas (Rp, isi 0 untuk menonaktifkan)<input name="exchange" type="number" min="0" step="500" value="${p.exchange || 0}" required></label>
      <label>Stok<input name="stock" type="number" min="0" value="${p.stock}" required></label>
      <label>Deskripsi<textarea name="desc" rows="3" required>${esc(p.desc)}</textarea></label>
      <label>Foto produk (opsional)<input type="file" id="pimg" accept="image/*"></label><p class="err" id="perr"></p>
      <button class="btn big">Simpan</button></form>`);
    $('#pimg').onchange = e => { const f = e.target.files[0]; if (f) GK.resize(f, 600, d => { imgData = d; if (!d) $('#perr').textContent = 'File bukan gambar yang valid.'; }); };
    $('#pf').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), price = Number(f.get('price')), stock = Number(f.get('stock')), exchange = Number(f.get('exchange'));
      if (price < 0 || stock < 0 || exchange < 0 || !Number.isFinite(exchange) || !Number.isFinite(price) || !Number.isFinite(stock)) { $('#perr').textContent = 'Harga dan stok harus angka 0 atau lebih.'; return; }
      const item = { ...p, name: f.get('name').trim(), type: f.get('type'), price, exchange: Math.floor(exchange), stock: Math.floor(stock), desc: f.get('desc').trim() };
      if (imgData) item.image = imgData;
      const all = GK.products(); if (p.id) GK.set(GK.K.p, all.map(x => (x.id === p.id ? item : x))); else { item.id = GK.uid('p'); GK.set(GK.K.p, [...all, item]); }
      closeDlg(); toast('Produk disimpan'); pProducts(); };
  }

  /* Pesanan */
  function pOrders() {
    const l = GK.orders();
    $('#panel').innerHTML = `<div class="tw"><table><tr><th>No.</th><th>Tanggal</th><th>Pelanggan</th><th>Total</th><th>Status</th><th>Aksi</th></tr>` +
      (l.map(o => `<tr><td>${esc(o.id)}</td><td>${fmt(o.date)}</td><td>${esc(o.customer.name)}</td><td>${rp(o.total)}</td>
      <td><select class="sel" data-s="${o.id}">${GK.STATUS.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
      <td class="acts"><button class="btn ghost" data-v="${o.id}">Detail</button><button class="btn danger" data-d="${o.id}">Hapus</button></td></tr>`).join('') || '<tr><td colspan="6">Belum ada pesanan.</td></tr>') + '</table></div>';
    $('#panel').onchange = e => { const s = e.target.closest('[data-s]'); if (s) { GK.set(GK.K.o, GK.orders().map(o => (o.id === s.dataset.s ? { ...o, status: s.value } : o))); toast('Status diperbarui'); } };
    $('#panel').onclick = e => { const v = e.target.closest('[data-v]'), d = e.target.closest('[data-d]');
      if (v) { const o = l.find(x => x.id === v.dataset.v);
        dlg(`<h2>Pesanan ${esc(o.id)}</h2><p>${fmt(o.date)} · <b>${esc(o.status)}</b></p><p><b>${esc(o.customer.name)}</b><br>WhatsApp: ${esc(o.customer.phone)}<br>${o.method === 'delivery' ? 'Diantar ke: ' + esc(o.customer.address) : 'Ambil di toko'}<br>Catatan: ${esc(o.customer.note || '-')}</p>
        <ul>${o.items.map(i => `<li>${i.qty} × ${esc(i.name)} – ${rp(i.price * i.qty)}</li>`).join('')}</ul><p>Subtotal ${rp(o.subtotal)} · Ongkir ${rp(o.fee)}<br><b>Total ${rp(o.total)}</b></p>
        <a class="btn" target="_blank" rel="noopener" href="https://wa.me/${esc(o.customer.phone)}?text=${encodeURIComponent('Halo ' + o.customer.name + ', pesanan ' + o.id + ' status: ' + o.status)}">Hubungi pelanggan</a>`); }
      if (d && confirm('Hapus pesanan ini?')) { GK.set(GK.K.o, l.filter(o => o.id !== d.dataset.d)); toast('Pesanan dihapus'); pOrders(); } };
  }

  /* Artikel */
  function pArticles() {
    const l = GK.articles();
    $('#panel').innerHTML = `<p><button class="btn" id="add">Tambah artikel</button></p><div class="tw"><table><tr><th>Judul</th><th>Aksi</th></tr>` +
      (l.map(a => `<tr><td>${esc(a.title)}</td><td class="acts"><button class="btn ghost" data-e="${a.id}">Edit</button><button class="btn danger" data-d="${a.id}">Hapus</button></td></tr>`).join('') || '<tr><td colspan="2">Belum ada artikel.</td></tr>') + '</table></div>';
    $('#add').onclick = () => articleForm();
    $('#panel').onclick = e => { const ed = e.target.closest('[data-e]'), d = e.target.closest('[data-d]');
      if (ed) articleForm(l.find(a => a.id === ed.dataset.e));
      if (d && confirm('Hapus artikel ini?')) { GK.set(GK.K.a, l.filter(a => a.id !== d.dataset.d)); toast('Artikel dihapus'); pArticles(); } };
  }
  function articleForm(a) {
    imgData = undefined; a = a || { title: '', content: '' };
    dlg(`<form class="admform" id="af"><h2>${a.id ? 'Edit' : 'Tambah'} artikel</h2><label>Judul<input name="title" value="${esc(a.title)}" required></label>
      <label>Isi artikel (pisahkan paragraf dengan baris baru)<textarea name="content" rows="7" required>${esc(a.content)}</textarea></label>
      <label>Gambar (opsional)<input type="file" id="aimg" accept="image/*"></label><br><button class="btn big">Simpan</button></form>`);
    $('#aimg').onchange = e => { const f = e.target.files[0]; if (f) GK.resize(f, 800, d => (imgData = d)); };
    $('#af').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target), item = { ...a, title: f.get('title').trim(), content: f.get('content').trim() };
      if (imgData) item.image = imgData; const all = GK.articles();
      if (a.id) GK.set(GK.K.a, all.map(x => (x.id === a.id ? item : x))); else { item.id = GK.uid('a'); GK.set(GK.K.a, [item, ...all]); }
      closeDlg(); toast('Artikel disimpan'); pArticles(); };
  }

  /* Pengaturan */
  function pSettings() {
    const s = GK.settings(), f = (k, l, t) => `<label>${l}<input name="${k}" type="${t || 'text'}" value="${esc(s[k])}" required></label>`;
    $('#panel').onclick = null; $('#panel').onchange = null;
    $('#panel').innerHTML = `<form class="admform" id="sf" style="max-width:620px">${f('name', 'Nama toko')}${f('wa', 'Nomor WhatsApp (format 62812...)')}${f('address', 'Alamat toko')}${f('hours', 'Jam operasional')}
      <label>Informasi pengiriman<textarea name="shipping" rows="3" required>${esc(s.shipping)}</textarea></label>${f('fee', 'Ongkir pengantaran (Rp)', 'number')}<p class="err" id="serr"></p><button class="btn big">Simpan pengaturan</button></form>`;
    $('#sf').onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.wa = d.wa.replace(/\D/g, ''); d.fee = Math.max(0, Number(d.fee) || 0);
      if (!/^62\d{8,13}$/.test(d.wa)) { $('#serr').textContent = 'Nomor WhatsApp harus diawali 62, contoh 6281234567890.'; return; }
      GK.set(GK.K.s, { ...s, ...d }); toast('Pengaturan disimpan'); };
  }
  show();
})();
