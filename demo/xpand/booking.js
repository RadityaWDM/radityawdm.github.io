/* Alur booking: beranda > mobil > layanan > jadwal > kirim > terkirim.
   Tiap layar punya alamat sendiri (#mobil, #layanan, ...) supaya tombol kembali di browser bekerja. */
(function () {
  'use strict';
  var D = window.XPAND, X = window.X, el = X.el;
  var $ = function (id) { return document.getElementById(id); };
  var LAIN = 'Merek lain', TIPE_LAIN = 'Tipe lain', SIMPAN = 'xpand-booking';
  var URUT = ['mobil', 'layanan', 'jadwal', 'kirim'];
  var LAYAR = ['beranda'].concat(URUT, 'terkirim');
  var LANJUT = { mobil: 'Lanjut ke layanan', layanan: 'Lanjut ke jadwal', jadwal: 'Periksa booking' };
  var JUDUL = document.title;
  var layar = '', pesanTunda = '';

  function kosong() {
    return { merek: '', tipe: '', tulis: '', detail: '', layanan: [], area: '', konsultasi: false, tanggal: '', jam: '', nama: '', catatan: '' };
  }
  // Isian disimpan selama tab terbuka, jadi tidak hilang saat halaman dimuat ulang sepulang dari WhatsApp
  var S = kosong();
  try { S = Object.assign(S, JSON.parse(sessionStorage.getItem(SIMPAN))); } catch (e) { /* penyimpanan diblokir */ }
  function simpan() { try { sessionStorage.setItem(SIMPAN, JSON.stringify(S)); } catch (e) { /* tidak apa-apa */ } }

  function tombol(wadah, teks, nilai, klik) {
    var b = el('button');
    if (teks) b.append(el('span', 'tanda', teks)); // bagian yang diberi tanda miring saat terpilih
    b.type = 'button';
    b.dataset.nilai = nilai;
    b.addEventListener('click', klik);
    wadah.append(b);
    return b;
  }
  function tekan(wadah, nilai) {
    wadah.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.nilai === nilai)); });
  }
  function ubah(o) {
    Object.assign(S, o);
    simpan();
    kabari('');
    gambar();
  }

  /* ---------- Teks dari isian ---------- */
  function teksMobil() {
    var tipe = S.merek === LAIN || S.tipe === TIPE_LAIN ? S.tulis.trim() : S.tipe;
    if (!S.merek || !tipe) return '';
    return (S.merek === LAIN ? tipe : S.merek + ' ' + tipe) + (S.detail.trim() ? ', ' + S.detail.trim() : '');
  }
  function teksLayanan() {
    if (S.konsultasi) return D.konsultasi.nama;
    return D.layanan.filter(function (l) { return S.layanan.indexOf(l.id) > -1; }).map(function (l) {
      return l.nama + (l.id === 'ppf' && S.area ? ' (' + S.area.toLowerCase() + ')' : '');
    }).join(', ');
  }
  function teksJadwal() { return S.tanggal && S.jam ? X.tanggalHari(S.tanggal) + ', jam ' + S.jam + ' WIB' : ''; }
  function baris() {
    return [
      ['Nama', S.nama.trim(), 'kirim'],
      ['Mobil', teksMobil(), 'mobil'],
      ['Layanan', teksLayanan(), 'layanan'],
      ['Jadwal', teksJadwal() || (S.konsultasi && !S.tanggal ? 'Menyusul' : ''), 'jadwal'],
      ['Catatan', S.catatan.trim(), 'kirim']
    ];
  }
  function pesan() {
    return ['Halo XPAND Europoint, saya mau ' + (S.konsultasi ? 'konsultasi.' : 'booking.'), '']
      .concat(baris().filter(function (b) { return b[1]; }).map(function (b) { return '*' + b[0] + ':* ' + b[1]; }))
      .concat('', teksJadwal() ? 'Apakah jadwalnya bisa? Terima kasih.' : 'Mohon dibantu. Terima kasih.')
      .join('\n');
  }

  /* ---------- Slot ---------- */
  // Status slot dihitung ulang tiap dipakai, supaya halaman yang lama terbuka tetap benar
  function slotHari(iso) {
    var kini = X.sekarang(), hariIni = X.keIso(kini), hari = X.dariIso(iso).getDay();
    if (iso < hariIni || D.jadwal.libur.indexOf(iso) > -1) return [];
    var menitKini = kini.getHours() * 60 + kini.getMinutes();
    return (D.jadwal.slot[hari] || []).map(function (j) {
      var p = j.split('.');
      return { jam: j, penuh: (D.jadwal.penuh[hari] || []).indexOf(j) > -1, lewat: iso === hariIni && +p[0] * 60 + +p[1] <= menitKini };
    });
  }
  function bisa(s) { return !s.penuh && !s.lewat; }
  function slotAda(iso, jam) { return slotHari(iso).some(function (s) { return s.jam === jam && bisa(s); }); }

  /* ---------- Pemeriksaan ---------- */
  var PERIKSA = {
    mobil: function () {
      if (!S.merek) return 'Pilih merek mobilnya dulu.';
      if (teksMobil()) return '';
      return S.merek === LAIN ? 'Tulis merek dan tipe mobilnya.' : S.tipe === TIPE_LAIN ? 'Tulis tipe mobilnya.' : 'Pilih tipe mobilnya.';
    },
    layanan: function () { return teksLayanan() ? '' : 'Pilih minimal satu layanan, atau konsultasi dulu.'; },
    jadwal: function () {
      if (!S.tanggal) return S.konsultasi ? '' : 'Pilih tanggal kedatangan.';
      if (!S.jam) return 'Pilih jam datangnya.';
      return slotAda(S.tanggal, S.jam) ? '' : 'Jam itu sudah lewat atau terisi. Pilih jam lain.';
    },
    kirim: function () { return S.nama.trim() ? '' : 'Isi nama Anda dulu.'; }
  };
  // Langkah pertama yang belum lengkap; 4 berarti semua lengkap
  function batas() {
    var n = 0;
    while (n < URUT.length && !PERIKSA[URUT[n]]()) n++;
    return n;
  }
  function kabari(salah) {
    var p = $('pesan-bar');
    p.className = salah ? 'salah' : '';
    p.textContent = salah || [teksMobil(), teksLayanan()].filter(Boolean).join(' · ');
    if (salah && layar === 'kirim') { $('nama').setAttribute('aria-invalid', 'true'); $('nama').focus(); }
    else $('nama').removeAttribute('aria-invalid');
  }

  /* ---------- Isi pilihan yang tetap ---------- */
  function pilihMerek(m) { return m === S.merek ? {} : { merek: m, tipe: '', tulis: '' }; }
  // Nama merek diganti logonya. Nama tetap terbaca pembaca layar, dan muncul lagi kalau gambarnya gagal dimuat.
  function pasangLogo(b, merek) {
    var data = D.mobil.find(function (d) { return d.merek === merek; });
    if (!data || !data.logo) return;
    var i = el('img');
    i.alt = b.title = merek;
    i.addEventListener('error', function () { b.textContent = merek; });
    i.src = data.logo;
    b.replaceChildren(i);
  }
  // "Merek lain" dan "Tipe lain" bukan pilihan jadi, melainkan ajakan menulis sendiri. Kolomnya langsung siap diketik.
  function tombolLain(wadah, teks, klik) {
    tombol(wadah, teks, teks, function () { klik(); if (layar === 'mobil') $('tulis').focus(); }).className = 'lain';
  }
  D.mobil.map(function (m) { return m.merek; }).concat(LAIN).forEach(function (m) {
    // Garis pemisah antara merek yang tersedia dan "Merek lain"
    if (m === LAIN) {
      [$('merek'), $('mulai-merek')].forEach(function (w) { w.append(el('span', 'pemisah')); });
      tombolLain($('merek'), m, function () { ubah(pilihMerek(m)); });
      tombolLain($('mulai-merek'), m, function () { ubah(pilihMerek(m)); ke('mobil'); });
      return;
    }
    pasangLogo(tombol($('merek'), m, m, function () { ubah(pilihMerek(m)); }), m);
    pasangLogo(tombol($('mulai-merek'), m, m, function () { ubah(pilihMerek(m)); ke('mobil'); }), m);
  });
  D.layanan.forEach(function (l) {
    var b = tombol($('mulai-layanan'), '', l.id, function () {
      ubah({ konsultasi: false, layanan: S.layanan.filter(function (x) { return x !== l.id; }).concat(l.id) });
      ke('mobil');
    });
    b.append(el('b', '', l.nama), el('small', '', l.ket));
  });
  D.areaPpf.forEach(function (a) { tombol($('area'), a, a, function () { ubah({ area: S.area === a ? '' : a }); }); });

  var kotak = D.layanan.map(function (y) {
    var l = el('label'), i = el('input'), t = el('span');
    i.type = 'checkbox';
    i.value = y.id;
    i.addEventListener('change', function () {
      var lain = S.layanan.filter(function (x) { return x !== y.id; });
      ubah({ konsultasi: false, layanan: i.checked ? lain.concat(y.id) : lain, area: y.id === 'ppf' && !i.checked ? '' : S.area });
    });
    t.append(el('b', '', y.nama), el('small', '', y.ket));
    l.append(i, t);
    $('pilihan-layanan').append(l);
    if (y.id === 'ppf') $('pilihan-layanan').append($('kolom-area')); // pilihan area menempel di bawah PPF
    return i;
  });
  ['tulis', 'detail', 'nama', 'catatan'].forEach(function (id) {
    $(id).addEventListener('input', function () { var o = {}; o[id] = $(id).value; ubah(o); });
  });

  /* ---------- Menggambar ulang sesuai isian ---------- */
  function gambarMobil() {
    tekan($('merek'), S.merek);
    var data = D.mobil.find(function (d) { return d.merek === S.merek; });
    $('ket-tipe').hidden = !!S.merek;
    $('kolom-tipe').hidden = !data;
    if (data && $('tipe').dataset.merek !== S.merek) {
      $('tipe').dataset.merek = S.merek;
      $('tipe').replaceChildren();
      data.tipe.forEach(function (t) { tombol($('tipe'), t, t, function () { ubah({ tipe: t }); }); });
      tombolLain($('tipe'), TIPE_LAIN, function () { ubah({ tipe: TIPE_LAIN }); });
      $('judul-tipe').textContent = 'Tipe ' + S.merek;
    }
    tekan($('tipe'), S.tipe);
    $('kolom-tulis').hidden = !(S.merek === LAIN || S.tipe === TIPE_LAIN);
    $('label-tulis').textContent = S.merek === LAIN ? 'Merek dan tipe' : 'Tulis tipenya';
    $('kolom-detail').hidden = !S.merek;
  }
  function gambarLayanan() {
    kotak.forEach(function (k) { k.checked = S.layanan.indexOf(k.value) > -1; });
    $('ket-konsultasi').replaceChildren(
      el('b', '', S.konsultasi ? 'Anda memilih konsultasi dulu.' : 'Belum yakin butuh yang mana?'),
      S.konsultasi ? ' Centang layanan di atas kalau berubah pikiran.' : ' Ceritakan kebutuhannya ke admin, jadwal boleh menyusul.');
    $('konsultasi').textContent = S.konsultasi ? 'Lanjut konsultasi' : 'Konsultasi dulu';
    $('kolom-area').hidden = S.layanan.indexOf('ppf') < 0;
    tekan($('area'), S.area);
  }
  // Dipanggil tiap masuk langkah jadwal, karena tanggal bisa berganti selama halaman terbuka
  function susunJadwal() {
    var kini = X.sekarang(), k = $('kalender'), bulan = [], cepat = 0;
    $('ket-jadwal').textContent = X.jamBuka;
    $('cepat').replaceChildren();
    k.replaceChildren();
    ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].forEach(function (h) {
      var s = el('span', '', h);
      s.setAttribute('aria-hidden', 'true');
      k.append(s);
    });
    var geser = (kini.getDay() + 6) % 7; // mulai Senin minggu ini
    for (var n = 0; n < D.jadwal.mingguTampil * 7; n++) {
      var d = new Date(kini.getFullYear(), kini.getMonth(), kini.getDate() - geser + n);
      var nama = X.BULAN[d.getMonth()] + ' ' + d.getFullYear();
      if (bulan.indexOf(nama) < 0) bulan.push(nama);
      var ada = tombolTanggal(k, X.keIso(d), d, n === 0);
      if (ada && cepat < 3) { cepat++; tombolCepat(X.keIso(d), d, ada.jam); }
    }
    $('bulan').textContent = bulan[0] + (bulan.length > 1 ? ' – ' + bulan[bulan.length - 1] : '');
    $('jam').dataset.iso = '';
  }
  function tombolTanggal(wadah, iso, d, pertama) {
    var ada = slotHari(iso).find(bisa);
    var b = tombol(wadah, String(d.getDate()), iso, function () {
      if (S.tanggal === iso && S.konsultasi) ubah({ tanggal: '', jam: '' }); // jadwal opsional, boleh dibatalkan
      else {
        ubah({ tanggal: iso, jam: slotAda(iso, S.jam) ? S.jam : '' });
        // Di HP daftar jam ada di bawah kalender, tertutup bar. Geser seperlunya supaya terlihat.
        $('kolom-jam').scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      }
    });
    if (pertama || d.getDate() === 1) b.append(el('small', '', X.BULAN[d.getMonth()].slice(0, 3))); // penanda ganti bulan
    b.disabled = !ada;
    b.setAttribute('aria-label', X.tanggalHari(iso) + (ada ? '' : ', tidak tersedia'));
    return ada;
  }
  function tombolCepat(iso, d, jam) {
    var b = tombol($('cepat'), '', iso + ' ' + jam, function () { ubah({ tanggal: iso, jam: jam }); });
    b.append(el('span', 'tanda', X.HARI[d.getDay()] + ', ' + d.getDate() + ' ' + X.BULAN[d.getMonth()].slice(0, 3)), el('small', '', jam));
  }
  function gambarJadwal() {
    tekan($('kalender'), S.tanggal);
    $('lewati').hidden = !S.konsultasi;
    // Sebelum ada tanggal, kolom kanan menawarkan slot terdekat. Sesudahnya berisi jam di hari itu.
    $('kolom-cepat').hidden = !!S.tanggal;
    $('kolom-jam').hidden = !S.tanggal;
    $('label-jam').textContent = S.tanggal ? X.tanggalHari(S.tanggal).replace(/ \d{4}$/, '') : '';
    if ($('jam').dataset.iso !== S.tanggal) {
      $('jam').dataset.iso = S.tanggal;
      $('jam').replaceChildren();
      (S.tanggal ? slotHari(S.tanggal) : []).forEach(function (s) {
        var b = tombol($('jam'), s.jam, s.jam, function () { ubah({ jam: s.jam }); });
        b.disabled = !bisa(s);
        if (b.disabled) b.append(el('small', '', s.penuh ? 'Penuh' : 'Lewat'));
      });
    }
    tekan($('jam'), S.jam);
  }
  function gambarRangkuman() {
    $('rangkuman').replaceChildren();
    baris().forEach(function (b) {
      if (!b[1] && (b[0] === 'Catatan' || (b[0] === 'Nama' && layar !== 'kirim'))) return;
      var d = el('div');
      d.append(el('dt', '', b[0]), el('dd', b[1] ? '' : 'belum', b[1] || 'Belum diisi'));
      if (b[1] && b[2] !== layar) {
        var dd = el('dd');
        var u = tombol(dd, 'Ubah', '', function () { ke(b[2]); });
        u.className = 'ubah';
        u.setAttribute('aria-label', 'Ubah ' + b[0].toLowerCase());
        d.append(dd);
      }
      $('rangkuman').append(d);
    });
    $('pratinjau').textContent = pesan();
    $('kirim-wa').href = $('wa-lagi').href = X.tautanWa(pesan());
  }
  function gambarLangkah() {
    var kini = URUT.indexOf(layar), b = batas();
    $('langkah').querySelectorAll('button').forEach(function (t, n) {
      t.disabled = n > b;
      t.className = layar === 'terkirim' || n < kini ? 'lewat' : '';
      if (n === kini) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current');
    });
  }
  function gambar() {
    gambarMobil();
    gambarLayanan();
    gambarJadwal();
    gambarRangkuman();
    gambarLangkah();
  }

  /* ---------- Pindah layar ---------- */
  ['Mobil', 'Layanan', 'Jadwal', 'Kirim'].forEach(function (n, i) {
    tombol($('langkah'), (i + 1) + ' ' + n, '', function () { ke(URUT[i]); });
  });
  function ke(l) {
    if (location.hash === '#' + l) tampil(); else location.hash = l;
  }
  function tampil(awal) {
    var l = location.hash.slice(1) || 'beranda';
    if (LAYAR.indexOf(l) < 0) { if (!awal) return; l = 'beranda'; } // misalnya #isi dari tautan "Langsung ke isi"
    // Langkah yang belum boleh dibuka dialihkan ke langkah yang belum lengkap
    var b = batas(), minta = l === 'terkirim' ? 4 : URUT.indexOf(l);
    if (minta > b) { location.replace('#' + URUT[b]); return; }

    if (layar === 'terkirim' && l === 'beranda') { S = kosong(); simpan(); isiKolom(); } // booking selesai, mulai baru
    var mundur = LAYAR.indexOf(l) < LAYAR.indexOf(layar);
    layar = l;
    document.body.dataset.layar = l;
    $('layar-beranda').hidden = l !== 'beranda';
    $('alur').hidden = l === 'beranda';
    $('alur').dataset.arah = mundur ? 'mundur' : 'maju';
    document.querySelectorAll('.tahap').forEach(function (t) { t.hidden = t.dataset.tahap !== l; });
    $('bar').hidden = l === 'terkirim';
    $('maju').hidden = l === 'kirim';
    $('maju').textContent = LANJUT[l] || '';
    $('kirim-wa').hidden = l !== 'kirim';
    if (l === 'jadwal') susunJadwal();
    if (l === 'terkirim') { $('salin').textContent = 'Salin pesan'; $('gagal-salin').textContent = ''; }
    gambar();
    kabari(pesanTunda);
    pesanTunda = '';
    var h1 = document.querySelector(l === 'beranda' ? '#layar-beranda h1' : '[data-tahap=' + l + '] h1');
    document.title = l === 'beranda' ? JUDUL : h1.textContent + ' | ' + JUDUL;
    if (awal) return;
    window.scrollTo(0, 0);
    h1.focus({ preventScroll: true });
  }
  window.addEventListener('hashchange', function () { tampil(); });

  function maju() {
    var salah = PERIKSA[layar]();
    if (salah) kabari(salah);
    else ke(URUT[URUT.indexOf(layar) + 1]);
  }
  $('maju').addEventListener('click', maju);
  $('mundur').addEventListener('click', function () { ke(LAYAR[LAYAR.indexOf(layar) - 1]); });
  $('konsultasi').addEventListener('click', function () { ubah({ konsultasi: true, layanan: [], area: '' }); ke('jadwal'); });
  $('lewati').addEventListener('click', function () { ubah({ tanggal: '', jam: '' }); ke('kirim'); });
  $('mulai-konsultasi').addEventListener('click', function () { ubah({ konsultasi: true, layanan: [], area: '' }); ke('mobil'); });
  $('kirim-wa').addEventListener('click', function (e) {
    var b = batas();
    if (b === 4) { setTimeout(function () { ke('terkirim'); }, 0); return; } // WhatsApp terbuka lewat tautannya sendiri
    e.preventDefault();
    var salah = PERIKSA[URUT[b]]();
    if (URUT[b] === 'kirim') kabari(salah);
    else { pesanTunda = salah; ke(URUT[b]); }
  });
  $('form').addEventListener('submit', function (e) { // Enter di kolom isian
    e.preventDefault();
    if (layar === 'kirim') $('kirim-wa').click();
    else if (PERIKSA[layar]) maju();
  });
  $('salin').addEventListener('click', function () {
    var gagal = function () { $('gagal-salin').textContent = 'Pesan tidak bisa disalin di browser ini. Pakai tombol WhatsApp.'; };
    try { navigator.clipboard.writeText(pesan()).then(function () { $('salin').textContent = 'Pesan tersalin'; }, gagal); } catch (e) { gagal(); }
  });

  // Tombol panah untuk berpindah tanggal, tanggal tutup dilompati
  $('kalender').addEventListener('keydown', function (e) {
    var langkah = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (!langkah) return;
    var semua = Array.from($('kalender').querySelectorAll('button')), i = semua.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    do { i += langkah; } while (semua[i] && semua[i].disabled);
    if (semua[i]) semua[i].focus();
  });

  /* ---------- Datang dari hasil cek garansi ---------- */
  function isiDariGaransi() {
    var q = new URLSearchParams(location.search), g = X.cariGaransi(q.get('garansi') || '');
    if (!g) return;
    var data = D.mobil.find(function (m) { return m.merek === g.merek; });
    var tipe = g.tipe.replace(/ \(.*\)$/, ''), kode = (g.tipe.match(/\((.*)\)$/) || [])[1]; // "Seri 3 (G20)" menjadi Seri 3 dan G20
    var dikenal = data && data.tipe.indexOf(tipe) > -1;
    S = Object.assign(kosong(), {
      merek: data ? g.merek : LAIN,
      tipe: dikenal ? tipe : data ? TIPE_LAIN : '',
      detail: dikenal && kode ? kode : '',
      tulis: dikenal ? '' : data ? g.tipe : g.merek + ' ' + g.tipe,
      layanan: ['ppf'],
      catatan: (q.get('untuk') === 'pasang' ? 'Pasang ulang PPF, garansi lama ' : 'Maintenance PPF, nomor garansi ') + g.nomor
    });
    simpan();
    // Alamat dibersihkan supaya muat ulang tidak menimpa isian
    try { history.replaceState(null, '', location.pathname + '#jadwal'); } catch (e) { location.replace('#jadwal'); }
  }
  function isiKolom() { ['tulis', 'detail', 'nama', 'catatan'].forEach(function (id) { $(id).value = S[id]; }); }

  isiDariGaransi();
  isiKolom();
  tampil(true);
})();
