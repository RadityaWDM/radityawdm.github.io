(function () {
  'use strict';
  var D = window.XPAND, X = window.X, el = X.el;
  var $ = function (id) { return document.getElementById(id); };

  X.isiDaftar($('ketentuan'), D.ketentuanGaransi);

  D.cobaGaransi.forEach(function (c) {
    var b = el('button', '', c.nomor);
    b.append(el('small', '', c.ket));
    b.type = 'button';
    b.addEventListener('click', function () { $('nomor').value = c.nomor; cek(); });
    $('coba').append(b);
  });

  // Pelat disamarkan: B 1201 CTH menjadi B 12** CTH
  function samar(p) {
    return p.replace(/\d+/, function (a) { return a.slice(0, Math.ceil(a.length / 2)) + '*'.repeat(Math.floor(a.length / 2)); });
  }
  function sisa(dari, sampai) {
    var a = X.dariIso(dari), b = X.dariIso(sampai);
    var bulan = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() - (b.getDate() < a.getDate() ? 1 : 0);
    if (bulan < 1) return Math.round((b - a) / 864e5) + ' hari lagi';
    var t = Math.floor(bulan / 12), s = bulan % 12;
    return [t ? t + ' tahun' : '', s ? s + ' bulan' : ''].filter(Boolean).join(' ') + ' lagi';
  }
  function maintenance(g, hariIni, akhir) {
    if (g.maintenancePertama >= hariIni) return g.maintenancePertama;
    for (var n = 1; n <= g.masaTahun; n++) {
      var t = X.tambahTahun(g.maintenancePertama, n);
      if (t >= hariIni) return t <= akhir ? t : '';
    }
    return '';
  }
  // Satu ruas per tahun garansi, yang berwarna adalah sisa masanya
  function garisMasa(g, hariIni, akhir) {
    var d = el('div', 'masa'), ruas = el('div', 'ruas'), ujung = el('div', 'masa-ujung');
    ruas.setAttribute('aria-hidden', 'true');
    for (var n = 0; n < g.masaTahun; n++) {
      var a = X.dariIso(X.tambahTahun(g.pasang, n)), b = X.dariIso(X.tambahTahun(g.pasang, n + 1));
      var lewat = Math.min(1, Math.max(0, (X.dariIso(hariIni) - a) / (b - a)));
      var i = el('i');
      i.style.setProperty('--lewat', (lewat * 100).toFixed(1) + '%');
      ruas.append(i);
    }
    ujung.append(el('span', '', X.tanggal(g.pasang)), el('span', '', X.tanggal(akhir)));
    d.append(ruas, ujung);
    return d;
  }
  function tautan(teks, href, luar) {
    var a = el('a', 'tombol', teks);
    a.href = href;
    if (luar) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }

  function tampilkan(status, kelas, isi) {
    var h = $('hasil');
    h.className = 'lembar ' + kelas;
    h.replaceChildren.apply(h, [el('h2', '', status)].concat(isi));
    h.focus({ preventScroll: true });
    // Di HP hasilnya ada di bawah form, jadi bawa pengunjung ke sana. Di layar lebar sudah terlihat di samping.
    if (matchMedia('(max-width: 899px)').matches) h.scrollIntoView({ block: 'start' });
  }

  function tampilGaransi(g) {
    var hariIni = X.keIso(X.sekarang()), akhir = X.tambahTahun(g.pasang, g.masaTahun), aktif = hariIni <= akhir;
    var rawat = aktif ? maintenance(g, hariIni, akhir) : '';
    var isi = [el('p', 'inti', aktif ? 'Sampai ' + X.tanggal(akhir) + ', ' + (hariIni === akhir ? 'hari ini terakhir' : sisa(hariIni, akhir)) : 'Berakhir ' + X.tanggal(akhir)), garisMasa(g, hariIni, akhir)];

    var dl = el('dl');
    [
      ['No. garansi', g.nomor],
      ['Mobil', g.merek + ' ' + g.tipe],
      ['No. polisi', samar(g.pelat)],
      ['Jenis film', g.film + ', ' + g.finishing],
      ['Area', g.area],
      ['Dipasang', X.tanggal(g.pasang)],
      ['Masa berlaku', g.masaTahun + ' tahun sejak dipasang'],
      ['Maintenance berikutnya', rawat && 'Sekitar ' + X.tanggal(rawat)]
    ].forEach(function (b) {
      if (!b[1]) return;
      var d = el('div');
      d.append(el('dt', '', b[0]), el('dd', '', b[1]));
      dl.append(d);
    });
    isi.push(dl);
    var no = 'index.html?garansi=' + encodeURIComponent(g.nomor);
    isi.push(aktif ? tautan('Booking maintenance', no) : tautan('Booking pasang ulang', no + '&untuk=pasang'));
    isi.push(el('p', 'lembar-ket', 'Data contoh, bukan garansi pelanggan sungguhan'));
    tampilkan(aktif ? 'Masih berlaku' : 'Sudah habis', aktif ? 'berlaku' : 'habis', isi);
  }

  function tampilKosong(teks) {
    tampilkan('Tidak ditemukan', 'nihil', [
      el('p', 'inti', 'Belum ada garansi dengan nomor “' + teks + '”.'),
      el('p', '', 'Cek lagi huruf dan angkanya, atau coba pakai nomor satunya: nomor polisi atau nomor garansi di sertifikat.'),
      tautan('Tanya lewat WhatsApp', X.tautanWa('Halo XPAND Europoint, saya mau cek garansi PPF dengan nomor ' + teks + ', tapi datanya tidak ditemukan. Mohon dibantu cek. Terima kasih.'), true)
    ]);
  }

  function cek() {
    var teks = $('nomor').value.trim().toUpperCase();
    var kosong = !/[A-Z0-9]/.test(teks);
    $('e-nomor').textContent = kosong ? 'Isi nomor polisi atau nomor garansinya dulu.' : '';
    $('nomor').toggleAttribute('aria-invalid', kosong);
    if (kosong) {
      $('hasil').className = 'lembar kosong';
      $('hasil').replaceChildren(el('p', '', 'Hasil pengecekan muncul di sini'));
      $('nomor').focus();
      return;
    }
    var g = X.cariGaransi(teks);
    if (g) tampilGaransi(g); else tampilKosong(teks);
  }
  $('form').addEventListener('submit', function (e) { e.preventDefault(); cek(); });
  $('nomor').addEventListener('input', function () {
    $('e-nomor').textContent = '';
    $('nomor').removeAttribute('aria-invalid');
  });

  // Bisa dibuka langsung dari tautan, misalnya cek-garansi.html?no=XPE-2026-0101
  var awal = new URLSearchParams(location.search).get('no');
  if (awal) { $('nomor').value = awal.slice(0, 20); cek(); }
})();
