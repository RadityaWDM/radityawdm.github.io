/* Fungsi yang dipakai kedua halaman. */
window.X = (function () {
  'use strict';
  var D = window.XPAND;

  function el(tag, kelas, teks) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks != null) e.textContent = teks;
    return e;
  }
  function dua(n) { return String(n).padStart(2, '0'); }

  // Tanggal disimpan sebagai teks 'YYYY-MM-DD' supaya tidak bergeser zona waktu.
  function keIso(d) { return d.getFullYear() + '-' + dua(d.getMonth() + 1) + '-' + dua(d.getDate()); }
  function dariIso(iso) { var p = iso.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function tambahTahun(iso, n) {
    var d = dariIso(iso), bulan = d.getMonth();
    d.setFullYear(d.getFullYear() + n);
    if (d.getMonth() !== bulan) d.setDate(0); // 29 Februari jadi 28
    return keIso(d);
  }
  // Waktu workshop (WIB), bukan waktu di HP pengunjung
  function sekarang() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Jakarta' })); }

  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  function tanggal(iso) { var d = dariIso(iso); return d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear(); }
  function tanggalHari(iso) { return HARI[dariIso(iso).getDay()] + ', ' + tanggal(iso); }

  function rapat(t) { return t.toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function cariGaransi(teks) {
    var k = rapat(teks);
    return k ? D.garansi.find(function (g) { return rapat(g.nomor) === k || rapat(g.pelat) === k; }) : undefined;
  }

  // Hanya angka: tautan di link bio XPAND rusak karena ada karakter tak terlihat setelah nomor
  function tautanWa(teks) { return 'https://wa.me/' + D.wa.replace(/\D/g, '') + '?text=' + encodeURIComponent(teks); }

  // Daftar pasangan judul dan isi, dipakai footer dan ketentuan garansi
  function isiDaftar(dl, pasangan) {
    pasangan.forEach(function (p) {
      var d = el('div');
      d.append(el('dt', '', p[0]), el('dd', '', p[1]));
      dl.append(d);
    });
  }
  isiDaftar(document.getElementById('jam-buka'), D.jadwal.jamBuka);

  // Pengikat tak terlihat supaya "10.00–17.00" tidak terpotong di ujung baris
  var jamBuka = 'Buka ' + D.jadwal.jamBuka.map(function (j) { return j[0] + ' ' + j[1].toLowerCase(); }).join(', ').replace(/–/g, '\u2060–\u2060');

  return { jamBuka: jamBuka, el: el, keIso: keIso, dariIso: dariIso, tambahTahun: tambahTahun, sekarang: sekarang, HARI: HARI, BULAN: BULAN,
    tanggal: tanggal, tanggalHari: tanggalHari, cariGaransi: cariGaransi, tautanWa: tautanWa, isiDaftar: isiDaftar };
})();
