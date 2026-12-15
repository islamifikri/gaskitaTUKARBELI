/* GasKita - data layer (localStorage). Falls back to memory if storage is blocked. */
(function () {
  const mem = {};
  const GK = (window.GK = {
    K: { p: 'gk_products', o: 'gk_orders', a: 'gk_articles', s: 'gk_settings', c: 'gk_cart', auth: 'gk_admin' },
    STATUS: ['Menunggu Konfirmasi', 'Diproses', 'Dikirim', 'Selesai'],
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return k in mem ? mem[k] : d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { mem[k] = v; alert('Penyimpanan penuh. Gunakan foto yang lebih kecil.'); } },
    rp: n => 'Rp' + Number(n || 0).toLocaleString('id-ID'),
    esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
    tank(type) {
      const col = { '3 kg': '#606C38', '5,5 kg': '#BC6C25', '12 kg': '#14213D' }[type] || '#606C38';
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 260'><rect width='200' height='260' fill='#F5F1E8'/><ellipse cx='100' cy='244' rx='62' ry='8' fill='#283618' opacity='.15'/><rect x='90' y='8' width='20' height='20' rx='5' fill='#283618'/><rect x='76' y='24' width='48' height='22' rx='6' fill='#283618'/><rect x='45' y='44' width='110' height='194' rx='48' fill='${col}'/><rect x='45' y='118' width='110' height='40' fill='#F5F1E8'/><text x='100' y='146' text-anchor='middle' font-family='Arial,sans-serif' font-weight='700' font-size='22' fill='#283618'>${type}</text></svg>`;
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    },
    img: p => p.image || GK.tank(p.type),
    products() { return GK.get(GK.K.p, []); },
    orders() { return GK.get(GK.K.o, []); },
    articles() { return GK.get(GK.K.a, []); },
    settings() { return GK.get(GK.K.s, {}); },
    uid: pre => pre + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(),
    resize(file, max, cb) {
      const r = new FileReader();
      r.onload = () => { const im = new Image(); im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = im.width * k; c.height = im.height * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.8)); }; im.onerror = () => cb(null); im.src = r.result; };
      r.readAsDataURL(file);
    },
    init() {
      const ex = { p1: 18000, p2: 70000, p3: 150000 }, cur = GK.get(GK.K.p, null);
      if (cur) { if (cur.some(p => p.exchange === undefined)) GK.set(GK.K.p, cur.map(p => (p.exchange === undefined ? { ...p, exchange: ex[p.id] || 0 } : p))); return; }
      GK.set(GK.K.p, [
        { id: 'p1', name: 'Gas LPG 3 kg', type: '3 kg', price: 25000, exchange: 18000, stock: 40, desc: 'Tabung melon untuk kebutuhan dapur rumah tangga dan usaha mikro. Harga disesuaikan dengan ketentuan wilayah yang berlaku.' },
        { id: 'p2', name: 'Gas LPG 5,5 kg', type: '5,5 kg', price: 100000, exchange: 70000, stock: 25, desc: 'Ukuran menengah, praktis untuk keluarga dan warung kecil. Cocok untuk pemakaian harian yang lebih hemat isi ulang.' },
        { id: 'p3', name: 'Gas LPG 12 kg', type: '12 kg', price: 215000, exchange: 150000, stock: 15, desc: 'Kapasitas besar untuk restoran, katering, dan dapur usaha yang memasak setiap hari.' }
      ]);
      GK.set(GK.K.a, [
        { id: 'a1', title: 'Cara aman memasang regulator gas LPG', content: 'Pastikan kompor dalam keadaan mati sebelum memasang regulator.\nPasang regulator dengan menekan hingga terdengar bunyi klik, lalu putar katup ke posisi terbuka.\nPeriksa kebocoran dengan air sabun pada sambungan. Jika muncul gelembung, segera tutup katup dan ganti selang atau regulator.' },
        { id: 'a2', title: 'Tanda tabung gas bocor dan langkah pertolongannya', content: 'Bau menyengat seperti telur busuk adalah tanda gas bocor.\nJangan menyalakan api atau saklar listrik. Buka jendela dan pintu, lalu tutup katup tabung.\nBawa tabung ke area terbuka dan hubungi penyalur atau layanan darurat setempat.' },
        { id: 'a3', title: 'Memilih ukuran tabung LPG sesuai kebutuhan', content: 'Rumah tangga kecil biasanya cukup dengan tabung 3 kg. Keluarga besar atau warung kecil lebih hemat dengan 5,5 kg.\nUntuk restoran dan katering, tabung 12 kg mengurangi frekuensi penggantian saat jam sibuk.' }
      ]);
      GK.set(GK.K.s, {
        name: 'GasKita', wa: '6281234567890', address: 'Jl. Contoh No. 12, Jakarta Selatan (alamat demo)',
        hours: 'Senin–Sabtu 07.00–20.00 WIB, Minggu 08.00–16.00 WIB',
        shipping: 'Pengantaran area Jakarta Selatan dengan ongkir Rp5.000. Pengambilan langsung di toko tanpa biaya.', fee: 5000
      });
      GK.set(GK.K.o, [{
        id: 'GK-DEMO1', date: new Date().toISOString(), method: 'delivery',
        customer: { name: 'Budi (contoh)', phone: '6281200000000', address: 'Jl. Melati No. 5', note: 'Antar sebelum jam 5 sore' },
        items: [{ id: 'p1', name: 'Gas LPG 3 kg', price: 25000, qty: 2 }], subtotal: 50000, fee: 5000, total: 55000, status: 'Diproses'
      }]);
    }
  });
  GK.init();
})();
