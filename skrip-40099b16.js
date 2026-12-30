/* halaman lama yang tersimpan di browser memperbarui dirinya sendiri: versinya dibandingkan dengan yang tayang, lalu dimuat ulang sekali */
if (/^https?:$/.test(location.protocol)) {
  const versi = t => (t.match(/name="versi" content="(\w+)"/) || [])[1] || '';
  fetch(location.href.split('#')[0], { cache: 'no-cache' }).then(r => r.ok ? r.text() : '').then(t => {
    const baru = versi(t);
    if (!baru || baru === versi(document.head.innerHTML) || sessionStorage.getItem('versi') === baru) return;
    sessionStorage.setItem('versi', baru); location.reload();
  }).catch(() => {});
}

(() => {
  const akar = document.documentElement, $ = (s, e = document) => [...e.querySelectorAll(s)];

  /* ---- diagram database: 19 tabel dan 22 relasi dari schema.sql ---- */
  const L = 174, T = {
    poliklinik: [0, 0, 'kode, nama', 'durasi_menit'], dokter: [0, 148, 'nama_lengkap', 'no_str, no_sip'],
    jadwal_pengecualian: [0, 296, 'tanggal, jenis'], keterlambatan_dokter: [0, 424, 'menit_terlambat'],
    antrean_counter: [0, 552, 'tanggal, terakhir'],
    dokter_poli: [262, 60, 'dokter_id, poli_id'], jadwal_praktik: [262, 196, 'hari, jam_mulai', 'jam_selesai', 'kuota_per_slot'],
    antrean: [262, 392, 'nomor', 'waktu_checkin', 'waktu_panggil'], notifikasi_wa: [262, 578, 'jenis, isi', 'status'],
    pasien: [524, 0, 'nik, no_wa', 'setuju_privasi_pada'], booking: [524, 196, 'kode', 'tanggal, jam', 'status, kanal', 'no_rujukan', 'jumlah_dilewati'],
    keluhan: [524, 452, 'no_tiket, isi', 'status'], audit_log: [524, 612, 'aksi', 'sebelum, sesudah'],
    penjamin: [786, 0, 'jenis, nama'], pasien_penjamin: [786, 116, 'no_kartu'], penanggung_jawab: [786, 232, 'nama, hubungan'],
    keluhan_kategori: [786, 388, 'nama, sla_jam'], keluhan_tindak_lanjut: [786, 504, 'isi'], pengguna: [786, 634, 'nama, peran']
  };
  const R = `dokter_poli-dokter dokter_poli-poliklinik jadwal_praktik-dokter_poli jadwal_pengecualian-dokter
    pasien_penjamin-pasien pasien_penjamin-penjamin penanggung_jawab-pasien booking-pasien booking-penjamin
    booking-penanggung_jawab booking-dokter_poli antrean-booking antrean-poliklinik keterlambatan_dokter-dokter
    antrean_counter-poliklinik notifikasi_wa-booking keluhan-keluhan_kategori keluhan-pasien keluhan-poliklinik
    keluhan-booking keluhan_tindak_lanjut-keluhan audit_log-pengguna`.split(/\s+/).map(r => r.split('-'));
  const utama = new Set(['booking-pasien', 'booking-dokter_poli', 'antrean-booking', 'notifikasi_wa-booking']);
  const tinggi = n => 38 + (T[n].length - 2) * 19;
  const garis = ([a, b]) => {
    const [ax, ay] = T[a], [bx, by] = T[b], ha = tinggi(a) / 2, hb = tinggi(b) / 2;
    const y1 = ay + ha, y2 = by + hb;
    if (ax === bx) { // satu kolom: tersambung langsung bila berdekatan, melengkung keluar bila jauh
      const atas = ay < by, d1 = atas ? ay + tinggi(a) : ay, d2 = atas ? by : by + tinggi(b);
      if (Math.abs(d1 - d2) < 90) return `M${ax + L / 2} ${d1}L${bx + L / 2} ${d2}`;
      const k = ax === 0 ? -1 : 1, x = k < 0 ? ax : ax + L; return `M${x} ${y1}C${x + k * 44} ${y1} ${x + k * 44} ${y2} ${x} ${y2}`;
    }
    const kanan = ax < bx, x1 = kanan ? ax + L : ax, x2 = kanan ? bx : bx + L, m = (x1 + x2) / 2;
    return `M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
  };
  const urut = [...R].sort((a, b) => utama.has(a.join('-')) - utama.has(b.join('-')));
  const erd = document.getElementById('erd');
  /* di HP: hanya lima tabel inti, supaya terbaca tanpa digeser */
  const ringkas = () => {
    const D = { pasien: [0, 0], dokter_poli: [190, 0], booking: [95, 98], antrean: [0, 252], notifikasi_wa: [190, 252] }, l = 160;
    const g = Object.entries(D).map(([n, [x, y]]) => `<g class="${n === 'booking' ? 'inti' : ''}"><rect x="${x}" y="${y}" width="${l}" height="${tinggi(n)}" rx="5"/><text class="nm" x="${x + 12}" y="${y + 24}">${n}</text>${T[n].slice(2).map((s, i) => `<text class="kl" x="${x + 12}" y="${y + 45 + i * 19}">${s}</text>`).join('')}</g>`).join('');
    const p = ['M80 40L130 120', 'M270 40L220 120', 'M130 210L80 270', 'M220 210L270 270'].map(d => `<path class="utama" d="${d}"/>`).join('');
    return `<svg class="ringkas" viewBox="0 0 350 350" role="img" aria-label="Lima tabel inti: pasien, dokter_poli, booking, antrean, notifikasi_wa">${p}${g}</svg>`;
  };
  erd.innerHTML = `<svg class="lengkap" viewBox="-48 0 1012 716" role="img" aria-label="Diagram 19 tabel database antrean, berpusat di tabel booking">` +
    urut.map(r => `<path data-r="${r.join(' ')}" class="${utama.has(r.join('-')) ? 'utama' : ''}" d="${garis(r)}"/>`).join('') +
    Object.entries(T).map(([n, [x, y, ...k]]) => `<g data-t="${n}" class="${n === 'booking' ? 'inti' : ''}"><rect x="${x}" y="${y}" width="${L}" height="${tinggi(n)}" rx="5"/><text class="nm" x="${x + 12}" y="${y + 24}">${n}</text>${k.map((s, i) => `<text class="kl" x="${x + 12}" y="${y + 45 + i * 19}">${s}</text>`).join('')}</g>`).join('') + '</svg>' + ringkas();
  const gb = erd.firstChild;
  const sorot = n => {
    gb.classList.toggle('pilih', !!n);
    const ya = new Set([n]);
    $('path', gb).forEach(p => { const r = p.dataset.r.split(' '), k = !!n && r.includes(n); p.classList.toggle('ya', k); if (k) r.forEach(x => ya.add(x)); });
    $('g', gb).forEach(g => g.classList.toggle('ya', ya.has(g.dataset.t)));
  };
  gb.addEventListener('pointerover', e => sorot(e.target.closest('g')?.dataset.t));
  gb.addEventListener('pointerleave', () => sorot());

  /* ---- bahasa: teks Indonesia di HTML, Inggris di data-en ---- */
  const teks = $('[data-en]').map(e => [e, e.innerHTML, e.dataset.en]);
  const alt = $('[data-alt-en]').map(e => [e, e.alt, e.dataset.altEn]);
  const bungkus = () => $('.tulis,.judul-tangan').forEach(e => {
    const t = e.querySelector('.isi-tulis') || e;
    if (!t.querySelector('.kata')) t.innerHTML = t.innerHTML.split(/<br\s*\/?>/).map(b => `<span class="kata">${b}</span>`).join('<br>');
  });
  function bahasa(b, simpan) {
    akar.lang = b;
    teks.forEach(([e, id, en]) => { e.innerHTML = b === 'en' ? en : id; });
    alt.forEach(([e, id, en]) => { e.alt = b === 'en' ? en : id; });
    $('.bahasa button').forEach(t => t.setAttribute('aria-pressed', t.dataset.b === b));
    bungkus();
    if (simpan) try { localStorage.setItem('bahasa-portfolio', b); } catch {}
  }
  let awal = new URLSearchParams(location.search).get('bahasa');
  if (!awal) try { awal = localStorage.getItem('bahasa-portfolio'); } catch {}
  bahasa(awal === 'en' || awal === 'id' ? awal : /^(id|ms)/.test(navigator.language) ? 'id' : 'en');
  $('.bahasa button').forEach(t => t.addEventListener('click', () => bahasa(t.dataset.b, true)));

  /* ---- salin alamat email ---- */
  const salin = document.querySelector('.salin');
  salin.addEventListener('click', async () => {
    const a = salin.parentElement.querySelector('a');
    try { await navigator.clipboard.writeText(a.textContent); }
    catch { getSelection().selectAllChildren(a); if (!document.execCommand('copy')) return; getSelection().removeAllRanges(); }
    salin.classList.add('sudah'); setTimeout(() => salin.classList.remove('sudah'), 2500);
  });

  /* ---- tulisan tangan muncul saat terlihat ---- */
  const lihat = new IntersectionObserver(d => d.forEach(x => { if (x.isIntersecting) { x.target.classList.add('tampak'); lihat.unobserve(x.target); } }), { threshold: .35 });
  $('.catat,.judul-tangan,.tulis').forEach(e => lihat.observe(e));

  /* ---- rekaman diputar hanya saat terlihat; gambar diam dipakai bila gerak dikurangi ---- */
  if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
    const putar = new IntersectionObserver(d => d.forEach(({ target: f, isIntersecting: ya }) => {
      let v = f.querySelector('video');
      if (ya && !v) {
        v = Object.assign(document.createElement('video'), { src: f.dataset.video, muted: true, loop: true, playsInline: true });
        v.setAttribute('aria-hidden', 'true'); v.style.opacity = 0;
        v.addEventListener('playing', () => { v.style.opacity = 1; }, { once: true }); f.append(v);
      }
      if (v) ya ? v.play().catch(() => {}) : v.pause();
    }), { threshold: .3 });
    $('.gerak').forEach(f => putar.observe(f));
  }

  /* ---- klip konten: satu yang bersuara dalam satu waktu ---- */
  $('.putar').forEach(t => t.addEventListener('click', () => {
    const k = t.parentElement, v = k.querySelector('video');
    $('.klip video').forEach(x => x !== v && x.pause());
    if (matchMedia('(max-width:860px)').matches) { document.querySelectorAll('.klip.main').forEach(x => { if (x !== k) { x.classList.remove('main'); x.querySelector('video').controls = false; } }); requestAnimationFrame(() => k.scrollIntoView({ block: 'center', behavior: 'smooth' })); }
    k.classList.add('main'); v.controls = true; v.play().catch(() => {}); v.focus({ preventScroll: true });
  }));
  document.addEventListener('play', e => $('.klip video').forEach(x => x !== e.target && e.target.closest('.klip') && x.pause()), true);

  /* ---- kepala mengikuti warna lembar di bawahnya ---- */
  const kepala = document.querySelector('.kepala');
  const ganti = new IntersectionObserver(d => d.forEach(x => { if (x.isIntersecting) { const g = getComputedStyle(x.target); kepala.style.setProperty('--kl', g.backgroundColor); kepala.style.setProperty('--kt', g.color); } }), { rootMargin: '-30px 0px -96% 0px' });
  $('.lembar').forEach(l => ganti.observe(l));

  /* ---- penunjuk halaman: halaman aktif, warna, dan daftar di HP ---- */
  const peta = document.querySelector('.peta'), tombol = peta.querySelector('.buka-peta'), lembar = $('.lembar'), baris = $('a', peta);
  const warna = lembar.map(l => { const g = getComputedStyle(l); return [g.backgroundColor, g.color, g.getPropertyValue('--c').trim() || g.color]; });
  const di = y => { let i = 0; while (i < lembar.length - 1 && lembar[i + 1].offsetTop <= y) i++; return i; };
  let kini = -1, bingkai = 0;

  /* ---- nama besar mengecil ke pojok kiri atas mengikuti gulir ---- */
  const h1 = document.querySelector('.nama-besar'), huruf = $('span', h1), tuju = [document.querySelector('.n1'), document.querySelector('.n2')], ini = $('.ini');
  const diam = matchMedia('(prefers-reduced-motion:reduce)');
  let ukuran = null;
  const ukur = () => {
    h1.classList.remove('lepas'); h1.style.height = ''; huruf.forEach(s => { s.style.transform = ''; });
    const h = huruf.map((s, i) => {
      const a = s.getBoundingClientRect(), b = tuju[i].getBoundingClientRect(), fb = parseFloat(getComputedStyle(tuju[i]).fontSize);
      return { x: a.left, y: a.top + scrollY, t: a.height, k: fb / parseFloat(getComputedStyle(s).fontSize), tx: b.left, ty: b.top + b.height / 2, fb };
    });
    const bawah = h[1].y + h[1].t - kepala.offsetHeight, l = lembar[0].offsetHeight;
    ukuran = { h, jarak: diam.matches ? bawah : Math.max(80, Math.min(bawah, Math.max(l * .3, l - innerHeight * .4 - 16))) };
    if (!diam.matches) { h1.style.height = h1.offsetHeight + 'px'; h1.classList.add('lepas'); } // terkunci ke layar supaya tidak bergetar saat digulir
  };
  const gerakNama = (y, bagian) => {
    if (!ukuran) ukur();
    const p = Math.min(1, Math.max(0, y / ukuran.jarak));
    if (!diam.matches && p < 1) { // 0-0,82: mengecil bertumpuk; 0,82-1: nama belakang naik ke samping nama depan
      const q = Math.min(1, p / .82), u = Math.max(0, (p - .82) / .18);
      ukuran.h.forEach((o, i) => {
        const k = 1 + (o.k - 1) * q, x0 = i ? ukuran.h[0].tx : o.tx, x = (o.x + (x0 - o.x) * q) + (i ? (o.tx - x0) * Math.min(1, u * 1.7) : 0);
        const c0 = o.y + o.t / 2, c1 = o.ty + (i ? o.fb * .92 * (1 - Math.max(0, (u - .4) / .6)) : 0), c = c0 + (c1 - c0) * q;
        huruf[i].style.transform = `translate(${x}px,${c - o.t * k / 2}px) scale(${k})`;
      });
    }
    h1.style.opacity = !diam.matches && p >= 1 ? 0 : 1;
    const b = p < 1 ? 'awal' : bagian;
    kepala.toggleAttribute('data-besar', p < 1); kepala.toggleAttribute('data-bagian', b !== 'awal');
    ini.forEach(e => e.toggleAttribute('data-ya', e.dataset.h === b));
  };
  const tandai = () => {
    bingkai = 0;
    const y = scrollY, h = innerHeight, hp = innerWidth <= 860;
    const j = y + h >= akar.scrollHeight - 2 ? lembar.length - 1 : di(y + h * .4), [l, t] = warna[di(y + (hp ? h - 38 : h / 2))];
    peta.style.setProperty('--pl', l); peta.style.setProperty('--pt', t);
    kepala.style.setProperty('--kc', warna[di(y + kepala.offsetHeight / 2)][2]);
    gerakNama(y, lembar[j].id.replace(/-\d$/, ''));
    if (j === kini) return;
    kini = j; tombol.dataset.ke = `${j + 1}/${lembar.length}`;
    baris.forEach((a, i) => i === j ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
  };
  const minta = () => { if (!bingkai) bingkai = requestAnimationFrame(tandai); };
  addEventListener('scroll', minta, { passive: true }); const ulang = () => { ukuran = null; minta(); };
  addEventListener('resize', ulang); addEventListener('load', ulang); diam.addEventListener('change', ulang); document.fonts?.ready.then(ulang); tandai();
  const bukaPeta = ya => { peta.classList.toggle('buka', ya); tombol.setAttribute('aria-expanded', ya); if (ya) { const d = peta.querySelector('ol'), a = baris[kini]; d.scrollTop = a.offsetTop - d.clientHeight / 2; } };
  tombol.addEventListener('click', () => bukaPeta(!peta.classList.contains('buka')));
  document.addEventListener('click', e => { if (e.target.closest('.peta a')) { bukaPeta(false); peta.setAttribute('data-tutup', ''); } else if (!e.target.closest('.peta')) bukaPeta(false); });
  peta.addEventListener('pointerleave', () => peta.removeAttribute('data-tutup'));
  /* layar sentuh lebar (tablet): ketukan pertama membuka daftar, ketukan kedua baru pindah halaman */
  let sentuh = false;
  peta.addEventListener('pointerdown', e => { sentuh = e.pointerType === 'touch'; }, true);
  peta.addEventListener('click', e => { if (sentuh && innerWidth > 860 && e.target.closest('ol') && !peta.classList.contains('buka')) { e.preventDefault(); e.stopPropagation(); bukaPeta(true); } }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && peta.classList.contains('buka')) { bukaPeta(false); tombol.focus(); } });

  /* ===== Gerak yang terikat pada gulir. Semua bisa mundur: posisi selalu dihitung dari letak gulir. =====
     KEKUATAN: seberapa jauh komponen bergerak (0 mati, 1 biasa). KELENTURAN: seberapa lembut ia menyusul gulir.
     Di koreografi(): m = keadaan saat lembar masuk, k = saat keluar; di tengahnya setiap komponen di tempat aslinya.
     x y dalam rem, r rx ry dalam derajat, s skala, c bagian yang masih tertutup (0 sampai 1). */
  const KEKUATAN = 1, KELENTURAN = 1;
  const jarakNama = () => { if (!ukuran) ukur(); return ukuran.jarak; };
  class Gerak {
  constructor() {
    const c = s => document.querySelector(s);
    this.kepala = kepala; this.muka = c('.muka'); this.ikut = c('.ikut'); this.jarum = c('.jarum'); this.jarum2 = c('.dua .jarum');
    this.lembar = lembar; this.no = Object.fromEntries(lembar.map((l, i) => [l.id, i]));
    this.kartu = c('#xpand .layar'); this.kirim = c('#xpand-2 .geser>.hp:last-child');
  }

  koreografi(hp) {
    const daftar = [], g = (i) => (i % 2 ? 1 : -1);
    const t = (id, pilih, m, k) => { const l = this.no[id]; this.lembar[l].querySelectorAll(pilih).forEach((el, i) => daftar.push({ el, l, m: m && m(i), k: k && k(i) })); };
    if (hp) {
      Object.keys(this.no).forEach((id, l) => {
        t(id, '.intip', (i) => ({ y: 1.5, r: g(i) * 2 }));
        t(id, '.layar.p', (i) => ({ y: 2, r: g(i + l) * 2.5 }));
        t(id, '.hp-tunggal', () => ({ ry: 40 }));
        t(id, '.geser>*', (i) => ({ ry: 25, s: .94 }));
        t(id, 'li', (i) => ({ y: .9 }));
      });
      t('konten', '.panggung>.p:nth-child(2)', () => ({ c: 1 }));
      t('konten-2', '.panggung>.p:nth-child(2)', () => ({ y: 2 }));
      t('konten-3', '.panggung>.p:nth-child(2)', () => ({ y: 2, r: 2 }));
      t('konten-4', '.logo-premiere', () => ({ r: -180 }));
      t('tentang', '.potret', () => ({ s: 1.3 }), () => ({ s: 1.15 }));
      t('kontak', '.baris', (i) => ({ x: g(i) * 5 }));
      t('kontak', '.tanda', () => ({ c: 1, r: -14 }));
      return daftar;
    }
    t('awal', '.pembuka', null, () => ({ y: -9, x: 6 }));
    t('awal', '.intip:not([href="#xpand"])', null, (i) => [{ y: -12, r: 9 }, { y: 5, r: -10 }, { y: -17, r: 13 }][i]);
    t('xpand-2', '.geser>.hp', (i) => ({ x: 23.4 - i * 15.6, y: 15 + i, r: -15 + i * 10 }), (i) => [{ y: -13, r: -5 }, { y: -2, r: 3 }, { y: -17, r: -4 }, null][i]);
    t('xpand-2', '.hp-tunggal', () => ({ ry: -80, x: 9 }), () => ({ y: -9, r: 5 }));
    t('autocars', '.layar', () => ({ x: -62, r: -10 }), () => ({ x: -26, r: -5 }));
    t('autocars-2', '.isi+.layar', () => ({ rx: 58, y: 10, s: .84 }), () => ({ x: -14, r: 3 }));
    t('autocars-2', '.layar:last-child', () => ({ x: 58, r: 9 }), () => ({ x: 24, y: -8, r: -5 }));
    t('autocars-3', '.syarat', (i) => ({ x: g(i) * (30 + i * 6), r: g(i) * 5 }), (i) => ({ y: -3 - i * 2 }));
    t('autocars-3', '.temu', () => ({ x: 26, r: 18, s: .6 }), () => ({ y: -9 }));
    t('autocars-3', '.coba li', (i) => ({ x: i < 4 ? -14 - i * 7 : 14 + (i - 4) * 7 }));
    t('realtime', '.layar', (i) => i ? { x: 40, r: 9 } : { x: -62, r: -7 }, (i) => i ? { y: -9, r: 3 } : { x: -16, r: -3 });
    t('realtime', '.sinkron li', (i) => ({ y: 9 + i * 7 }));
    t('neyra', '.layar', () => ({ y: 12, x: 26, r: 11, s: .9 }), () => ({ rx: -32, y: -6, s: .9 }));
    t('neyra-2', '.layar', () => ({ x: 74 }), () => ({ x: -46 }));
    t('neyra-2', '.akses li', (i) => ({ x: -14 - i * 9 }));
    t('neyra-2', '.angka>div', (i) => ({ y: 16 + i * 12, r: i ? 14 : -14 }));
    t('rsia-2', '.layar', () => ({ x: 34, ry: -52 }), () => ({ x: 18, r: 5 }));
    t('rsia-2', '.tolak li', (i) => ({ x: -14 - i * 10 }));
    t('konten', '.panggung>.p:nth-child(2)', () => ({ c: 1 }), () => ({ x: 14, r: 4 }));
    t('konten', '.hasil li', (i) => ({ x: -16 - i * 12 }));
    t('konten', '.angka>div', (i) => ({ y: 10 + i * 9 }));
    t('konten-2', '.panggung>.p:nth-child(2)', () => ({ x: -46 }), () => ({ x: -18 }));
    t('konten-2', '.geser>*', (i) => ({ y: i ? -34 : 34, r: i ? 9 : -9 }), (i) => ({ y: i ? -5 : -20, r: i ? -4 : 4 }));
    t('konten-3', '.panggung>.p:nth-child(2)', () => ({ x: -44, r: -9 }), () => ({ x: -12, r: -4 }));
    t('konten-3', '.geser>*', (i) => [{ y: 34, r: 6 }, { y: -30, r: -12 }, { x: 24, r: 16 }][i], (i) => ({ y: [-18, 14, -26][i] }));
    t('konten-4', '.logo-premiere', () => ({ x: -22, r: -400 }), () => ({ x: 12, r: 200 }));
    t('konten-4', '.layar', () => ({ x: 82 }), () => ({ x: -40 }));
    t('konten-4', '.jalur li', (i) => ({ y: 7 + i * 5 }));
    t('konten-5', '.geser:not(.empat)>*', (i) => ({ x: 15.6 - i * 15.6, y: 20, r: (i - 1) * 15 }), (i) => ({ y: [-16, 6, -22][i], r: [-5, 3, 5][i] }));
    t('konten-5', '.empat>*', (i) => ({ y: -18 - i * 9, r: g(i) * 10 }), (i) => ({ y: g(i) * 6 }));
    t('konten-5', '.alat li', (i) => ({ x: 14 + i * 12 }));
    t('konten-5', '.alat img', () => ({ r: 300 }));
    t('konten-6', '.geser>*', (i) => ({ ry: [-85, 70, 85][i], x: [10, 14, 20][i], s: .8 }), (i) => ({ y: [-6, -22, 12][i], r: [-3, 4, -5][i] }));
    t('tentang', '.potret', () => ({ s: 1.35, y: -7 }), () => ({ y: 9 }));
    t('tentang', '.riwayat li', (i) => ({ x: 12 + i * 7 }));
    t('tentang', '.kecil>div', (i) => ({ y: 10 + i * 9, r: [-7, 6, -5][i] }));
    t('kontak', '.baris', (i) => ({ x: g(i) * 42 }));
    t('kontak', '.tanda', () => ({ c: 1, r: -32, x: 8 }));
    return daftar;
  }

  nyalakan() {
    const r = akar;
    this.kecil = matchMedia('(max-width:860px)').matches;
    r.dataset.gerak = this.kecil ? 'hp' : 'laptop';
    this.gerakan = this.koreografi(this.kecil);
    this.tabel = [...r.querySelectorAll(this.kecil ? '.erd .ringkas g' : '.erd .lengkap g')].map((g, i) => {
      const k = g.querySelector('rect'), n = (a) => +k.getAttribute(a);
      const dx = n('x') + n('width') / 2 - (this.kecil ? 175 : 611), dy = n('y') + n('height') / 2 - (this.kecil ? 165 : 262), j = Math.hypot(dx, dy) || 1;
      const inti = g.classList.contains('inti');
      return { g, x: inti ? 0 : dx / j * (260 + i % 4 * 70), y: inti ? 0 : dy / j * (220 + i % 3 * 80), r: inti ? -360 : (i % 2 ? 1 : -1) * (35 + i % 5 * 18), s: inti ? 1.1 : 0 };
    });
    this.kabel = [...r.querySelectorAll(this.kecil ? '.erd .ringkas path' : '.erd .lengkap path')];
    this.kabel.forEach((p) => p.setAttribute('pathLength', 1));
    this.ukurGerak();
    this.s = scrollY; this.gambar();
  }

  padamkan() {
    const r = akar;
    cancelAnimationFrame(this.bingkaiGerak); this.bingkaiGerak = 0;
    delete r.dataset.gerak;
    ['translate', 'rotate', 'scale', 'transform', 'clipPath', 'willChange'].forEach((k) => this.gerakan?.concat({ el: this.kartu }).forEach(({ el }) => { if (el) { el.style[k] = ''; el._g = ''; } }));
    this.tabel?.forEach(({ g }) => { g.style.transform = ''; });
    this.kabel?.forEach((p) => { p.style.strokeDasharray = p.style.strokeDashoffset = ''; });
    this.kirim.style.visibility = ''; this.layarHp = null; this.capErd = null;
    this.gerakan = null;
  }

  letak(e) {
    let x = 0, y = 0, n = e;
    while (n) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x, y, w: e.offsetWidth, h: e.offsetHeight };
  }

  ukurGerak() {
    if (!this.gerakan) return;
    if (matchMedia('(max-width:860px)').matches !== this.kecil) { this.padamkan(); this.nyalakan(); return; }
    const r = akar, L = this.lembar;
    this.rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    this.V = innerHeight; this.maks = Math.max(1, r.scrollHeight - this.V);
    this.kotak = L.map((l) => ({ a: l.offsetTop, h: l.offsetHeight, diam: Math.min(l.offsetTop, this.maks) }));
    if (this.kecil) this.gerakan.forEach((g) => { const k = this.letak(g.el); g.a = k.y; g.h = k.h; });
    this.wajah = this.letak(r.querySelector('.wajah')); this.jarumY = this.letak(this.jarum.parentElement).y;
    this.kartu = L[1].querySelector('.layar');
    if (!this.kecil) {
      this.asal = this.letak(L[0].querySelector('.intip .layar')); this.tempat = this.letak(this.kartu);
      const kiri = this.letak(L[2].querySelector('.panggung')).x / this.rem, luar = r.clientWidth / this.rem + 3;
      /* singgahan HP yang mengikut: lembar, x, y, lebar, gambar (urutan di .ikut) */
      this.singgah = [['xpand-2', kiri + 51.8, 20.6, 14, 0], ['autocars', kiri + 40.4, 12.8, 12.2, 1], ['autocars-3', luar, 14, 13, 1], ['autocars-2', kiri + 69.7, 19.4, 13.7, 2], ['neyra', kiri + 70.3, 16, 15, 3], ['neyra-2', luar, 14, 14, 3], ['rsia', luar, 26, 14, 4], ['rsia-2', kiri + 70.4, 18, 14, 4], ['realtime', luar, 14, 14, 4], ['konten', luar, 10, 14, 4]].map(([id, ...a]) => [this.no[id], ...a])
        .map(([l, x, y, w, g]) => ({ s: this.kotak[l].diam, x, y: this.letak(L[l].querySelector('.panggung')).y / this.rem + y, w, g }));
    }
    this.mintaGambar();
  }

  mintaGambar() {
    if (this.bingkaiGerak || !this.gerakan) return;
    this.lalu = performance.now();
    const jalan = (t) => {
      const tuju = scrollY, dt = Math.min(64, Math.max(1, t - this.lalu)); this.lalu = t;
      const lentur = KELENTURAN * 95;
      this.s += (tuju - this.s) * (lentur < 1 ? 1 : 1 - Math.exp(-dt / lentur));
      if (Math.abs(tuju - this.s) < .3) this.s = tuju;
      this.gambar();
      this.bingkaiGerak = this.s === tuju ? 0 : requestAnimationFrame(jalan);
    };
    this.bingkaiGerak = requestAnimationFrame(jalan);
  }

  loncat() { if (this.gerakan) { this.s = scrollY; this.gambar(); } }

  gambar() {
    const { s, V, kotak, rem } = this, kuat = KEKUATAN;
    const jepit = (n) => Math.min(1, Math.max(0, n)), lerp = (a, b, p) => a + (b - a) * p;
    const lengkung = (n) => { const p = jepit((n - .05) / .95); return Math.pow(p, 1.4); };
    const masuk = kotak.map((k) => (k.diam - s) / V), keluar = kotak.map((k) => (s - Math.max(k.a, k.a + k.h - V)) / V);
    this.gerakan.forEach((g) => {
      const uj = this.kecil ? Math.min(.9, Math.max(0, (g.a - this.maks - V * .6) / (V * .48))) : 0, e = this.kecil ? ((g.a - s - V * .6) / (V * .48) - uj) / (1 - uj) : masuk[g.l], u = this.kecil ? (s + V * .1 - g.a - (g.l ? g.h : 0)) / (V * .4) : keluar[g.l];
      const p = g.m ? lengkung(e) : 0, q = g.k ? lengkung(u) : 0;
      this.pakai(g.el, p ? g.m : g.k, p || q, kuat, (p || q) > 0 && e < 1.1 && u < 1.1);
    });

    /* Wajah: menggelinding dari sampul ke kepala, lalu lingkarannya mencatat sejauh mana halaman dibaca */
    const w = this.wajah, kc = this.kecil, pw = jepit(s / jarakNama()), px = pw * pw * (3 - 2 * pw), py = pw * pw;
    const ax = w.x + w.w / 2, bx = rem * (kc ? 2.35 : 2.85) + (kc ? 0 : Math.max(0, akar.clientWidth / 2 - rem * 45)), ukuran = rem * (kc ? 2.1 : 2.6);
    const muka = this.muka.style;
    muka.width = muka.height = w.w + 'px';
    muka.transform = `translate(${lerp(ax, bx, px) - w.w / 2}px,${lerp(w.y + w.h / 2, this.kepala.offsetHeight / 2, py) - w.h / 2}px) scale(${lerp(1, ukuran / w.w, px)})`;
    this.muka.querySelector('img').style.rotate = `${(bx < ax ? -720 : 720) * px}deg`;
    this.muka.dataset.sampai = pw === 1 ? 'ya' : '';
    this.muka.querySelector('circle').style.strokeDashoffset = 1 - jepit(s / this.maks);

    if (!kc) {
      /* Kartu XPAND di sampul membesar menjadi layar proyeknya */
      const a = this.asal, b = this.tempat, p = jepit(s / kotak[1].diam), h = p * p * (3 - 2 * p), q = lengkung(keluar[1]);
      const x = lerp(a.x, b.x, 1 - (1 - p) * (1 - p)) - b.x + q * 20 * rem * kuat, y = lerp(a.y, b.y, p) - b.y, k = lerp(a.w / b.w, 1, h);
      const st = this.kartu.style;
      st.translate = p < 1 || q ? `${x}px ${y}px` : ''; st.scale = p < 1 ? k : ''; st.rotate = p < 1 || q ? `${Math.sin(p * Math.PI) * -7 + q * 6}deg` : '';

      /* HP yang mengikut: tetap di layar, berputar, dan berganti proyek di setiap perpindahan */
      const S = this.singgah, n = S.length, ik = this.ikut;
      let i = 0; while (i < n - 2 && s >= S[i + 1].s) i++;
      const A = S[i], B = S[i + 1], z = jepit((s - A.s) / (B.s - A.s)), t = jepit((z - .06) / .88), g = t * t * (3 - 2 * t), pt = jepit((z - .22) / .56), put = pt * pt * (3 - 2 * pt);
      const tampak = s > S[0].s && s < S[n - 1].s;
      this.kirim.style.visibility = s > S[0].s ? 'hidden' : '';
      ik.style.visibility = tampak ? 'visible' : 'hidden';
      if (tampak) {
        const lebar = lerp(A.w, B.w, g) / 15.6;
        ik.style.transform = `translate(${lerp(A.x, B.x, g)}rem,${lerp(A.y, B.y, g)}rem) scale(${lebar})`;
        ik.firstElementChild.style.transform = `perspective(70rem) rotateZ(${Math.sin(put * Math.PI) * 9}deg) rotateY(${put < .5 ? put * 180 : put * 180 - 180}deg)`;
        const no = put < .5 ? A.g : B.g;
        if (no !== this.layarHp) { this.layarHp = no; ik.querySelectorAll('img').forEach((m, j) => { m.style.opacity = j === no ? 1 : 0; }); }
      }
    }

    /* Database: tabel beterbangan lalu merakit diri, sesudah itu relasinya tersambung */
    const nr = this.no.rsia, erd = kc ? (kotak[nr].a + kotak[nr].h * .45 - s - V * .3) / (V * .7) : masuk[nr];
    const te = jepit((erd - .2) / .8), f = te * te * (3 - 2 * te), kb = jepit((erd - .02) / .3), cap = f.toFixed(4) + kb.toFixed(4);
    if (cap !== this.capErd) {
      this.capErd = cap;
      this.tabel.forEach((o) => { o.g.style.transform = f ? `translate(${o.x * f * kuat}px,${o.y * f * kuat}px) rotate(${o.r * f * kuat}deg) scale(${1 + o.s * f})` : ''; });
      this.kabel.forEach((k, i) => { const c = jepit(kb * 1.6 - (i % 7) * .1); k.style.strokeDasharray = kb ? '1 1' : ''; k.style.strokeDashoffset = kb ? c : ''; });
    }

    /* Jarum Premiere berjalan di atas linimasa */
    const nl = this.no['konten-4'], jl = kc ? (s + V * .55 - this.jarumY) / (V * .5) : (.34 - masuk[nl]) / .8;
    const kj = `${11.75 + 83.99 * jepit(jl)}%`; this.jarum.style.left = kj; if (this.jarum2) this.jarum2.style.left = kj;
  }

  pakai(el, v, p, kuat, sibuk) {
    const n = (k) => (v?.[k] || 0) * p * kuat, b = (x) => Math.round(x * 1000) / 1000, st = el.style;
    const cap = p ? [n('x'), n('y'), n('r'), n('rx'), n('ry'), p].map(b).join() : '-';
    if (cap === el._g) return;
    el._g = cap;
    st.willChange = sibuk ? 'translate,rotate' : '';
    st.translate = n('x') || n('y') ? `${b(n('x'))}rem ${b(n('y'))}rem` : '';
    st.rotate = n('r') ? `${b(n('r'))}deg` : '';
    st.scale = p && v.s ? b(1 + (v.s - 1) * p) : '';
    if (v && ('rx' in v || 'ry' in v) || st.transform) st.transform = n('rx') || n('ry') ? `perspective(80rem) rotateX(${b(n('rx'))}deg) rotateY(${b(n('ry'))}deg)` : '';
    if (v && 'c' in v || st.clipPath) st.clipPath = p && v.c ? `inset(-5% ${b(Math.min(1, p * 1.35) * 103)}% -5% -3%)` : '';
  }
  }

  /* judul Kontak dipecah per baris supaya tiap baris bisa datang dari arah berbeda */
  const pecah = () => $('#kontak h2').forEach(h => { if (!h.querySelector('.baris')) h.innerHTML = h.innerHTML.split(/<br\s*\/?>/).map(b => `<span class="baris">${b}</span>`).join(''); });
  const gerak = new Gerak();
  const pembuka = []; // animasi pembuka, dihentikan kalau halaman dicetak
  const mulaiGerak = () => { pecah(); gerak.nyalakan(); ulang(); };
  if (!diam.matches) {
    mulaiGerak();
    /* teks di luar koreografi muncul sekali saat terlihat */
    const terikat = new Set(gerak.gerakan.map(g => g.el).concat([gerak.kartu, erd, ...$('.hp-tunggal')]));
    const muncul = new IntersectionObserver(d => d.forEach(x => { if (x.isIntersecting || x.boundingClientRect.bottom < 0) { x.target.classList.add('masuk'); x.target.classList.remove('tunggu'); muncul.unobserve(x.target); } }), { threshold: .08 });
    lembar.slice(1).forEach(l => $('.panggung>:not(.tulis):not(.geser):not(.judul-tangan)', l).forEach(e => { if (!terikat.has(e)) { e.classList.add('tunggu'); muncul.observe(e); } }));
    if (scrollY < 50) {
      const naik = (e, y, jeda) => pembuka.push(e.animate([{ opacity: 0, transform: `translateY(${y}rem)` }, { opacity: 1, transform: 'none' }], { duration: 900, delay: jeda, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
      $('.intip').forEach((e, i) => naik(e, 5, 560 + i * 80)); naik(document.querySelector('.pembuka'), 1.2, 420);
      if (!gerak.kecil) naik(gerak.kartu, 13, 560);
      gerak.muka.firstElementChild.animate([{ opacity: 0, transform: 'translateX(9rem) rotate(200deg)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 380, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    }
  }
  /* saat dicetak semua komponen kembali ke tempat aslinya, sesudahnya gerak dinyalakan lagi */
  addEventListener('beforeprint', () => { pembuka.splice(0).forEach(a => a.cancel()); if (gerak.gerakan) gerak.padamkan(); });
  addEventListener('afterprint', () => { if (!diam.matches && !gerak.gerakan) mulaiGerak(); });
  addEventListener('scroll', () => gerak.mintaGambar(), { passive: true });
  new ResizeObserver(() => gerak.ukurGerak()).observe(document.querySelector('main'));
  addEventListener('resize', () => gerak.ukurGerak());
  document.fonts?.ready.then(() => gerak.ukurGerak());
  diam.addEventListener('change', () => { if (diam.matches) { $('.tunggu').forEach(e => e.classList.remove('tunggu')); gerak.padamkan(); ulang(); } else mulaiGerak(); });
  $('.bahasa button').forEach(t => t.addEventListener('click', () => { if (gerak.gerakan) { gerak.padamkan(); mulaiGerak(); } }));

  /* ---- pindah halaman: dekat digulir halus, jauh memudar lalu langsung sampai ---- */
  let jalan = 0;
  const lompat = y => scrollTo({ top: y, behavior: 'instant' });
  const berhenti = () => cancelAnimationFrame(jalan);
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(n => addEventListener(n, berhenti, { passive: true }));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'), l = a && document.getElementById(a.getAttribute('href').slice(1));
    if (!l || diam.matches || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); berhenti();
    const dari = scrollY, akhir = Math.min(l.offsetTop, akar.scrollHeight - innerHeight), d = akhir - dari;
    const usai = () => { gerak.loncat(); l.setAttribute('tabindex', '-1'); l.focus({ preventScroll: true }); };
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    if (Math.abs(d) < 2) return usai();
    if (Math.abs(d) > innerHeight * 2.2) {
      const m = document.querySelector('main'), pergi = m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-in', fill: 'forwards' });
      pergi.onfinish = () => { lompat(akhir); usai(); m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }); pergi.cancel(); };
      return;
    }
    const lama = Math.min(1500, 620 + Math.abs(d) * .6), t0 = performance.now();
    const langkah = t => {
      const p = Math.min(1, Math.max(0, (t - t0) / lama));
      lompat(dari + d * (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2));
      if (p < 1) jalan = requestAnimationFrame(langkah); else { l.setAttribute('tabindex', '-1'); l.focus({ preventScroll: true }); }
    };
    jalan = requestAnimationFrame(langkah);
  });
})();
