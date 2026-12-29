/* =====================================================================
   DATA HALAMAN CONTOH XPAND EUROPOINT
   Semua isi yang bisa berubah ada di file ini saja.

   ASLI  = diambil dari www.xpand-europoint.com pada 28-12-2026.
   CONTOH = karangan untuk peragaan, harus diganti sebelum dipakai sungguhan.

   Foto mobil di beranda ada di foto/hero-1080.webp (HP) dan foto/hero-2160.webp.
   Sumber: Moses Malik Roldan, Unsplash (bebas dipakai).
   ===================================================================== */
window.XPAND = {
  // Sengaja kosong di portfolio: WhatsApp terbuka dan pengunjung memilih kontaknya sendiri.
  // Saat dipakai sungguhan, isi angka saja, tanpa spasi atau tanda +.
  wa: '',

  // Merek: ASLI. Daftar tipe: model yang umum saja, tanpa kode bodi, bukan daftar dari XPAND.
  // logo: berkas di folder logo/. Tanpa logo, tombolnya menampilkan nama merek.
  mobil: [
    { merek: 'BMW',           logo: 'logo/bmw.webp',           tipe: ['Seri 3', 'Seri 5', 'Seri 7', 'X1', 'X3', 'X5'] },
    { merek: 'Mercedes-Benz', logo: 'logo/mercedes-benz.webp', tipe: ['A-Class', 'C-Class', 'E-Class', 'GLA', 'GLC', 'GLE'] },
    { merek: 'Volkswagen',    logo: 'logo/volkswagen.svg',    tipe: ['Golf', 'Polo', 'Scirocco', 'Beetle', 'Tiguan', 'Touran'] },
    { merek: 'Audi',          logo: 'logo/audi.webp',          tipe: ['A4', 'A5', 'A6', 'Q3', 'Q5', 'Q7'] },
    { merek: 'Porsche',       logo: 'logo/porsche.webp',       tipe: ['911', '718', 'Cayenne', 'Macan', 'Panamera', 'Taycan'] }
  ],

  // ASLI, keterangan diringkas dari situs XPAND.
  layanan: [
    { id: 'ppf',      nama: 'PPF',           ket: 'Film pelindung cat, full body atau area tertentu' },
    { id: 'wrapping', nama: 'Wrapping',      ket: 'Ganti warna tanpa menyentuh cat asli' },
    { id: 'coating',  nama: 'Coating',       ket: 'Kilau lebih dalam dan mudah dibersihkan' },
    { id: 'bodykit',  nama: 'Body kit',      ket: 'Dari ubahan halus sampai facelift' },
    { id: 'part',     nama: 'Part',          ket: 'Part interior dan eksterior, langsung dipasang' },
    { id: 'tuning',   nama: 'Engine tuning', ket: 'Remap ECU dan transmisi, intake, busi' }
  ],
  // ASLI, dari keterangan PPF di atas. Muncul setelah PPF dicentang.
  areaPpf: ['Full body', 'Area tertentu'],
  konsultasi: { nama: 'Belum yakin, mau konsultasi dulu', ket: 'Ceritakan kebutuhannya, jadwal boleh menyusul' },

  // Hari: 0 Minggu, 1 Senin, ... 6 Sabtu.
  jadwal: {
    // ASLI
    jamBuka: [
      ['Senin sampai Jumat', '10.00–17.00'],
      ['Sabtu', '10.00–15.00'],
      ['Minggu', 'Tutup']
    ],
    mingguTampil: 5,
    // CONTOH. Hari tanpa slot dianggap tutup.
    slot: {
      1: ['10.00', '11.30', '13.00', '14.30', '16.00'],
      2: ['10.00', '11.30', '13.00', '14.30', '16.00'],
      3: ['10.00', '11.30', '13.00', '14.30', '16.00'],
      4: ['10.00', '11.30', '13.00', '14.30', '16.00'],
      5: ['10.00', '11.30', '13.00', '14.30', '16.00'],
      6: ['10.00', '11.30', '13.00']
    },
    // CONTOH slot yang sudah terisi, per hari dalam seminggu.
    penuh: { 2: ['10.00'], 4: ['13.00', '14.30'], 6: ['10.00'] },
    // Tanggal libur tambahan, misalnya ['2027-03-10'].
    libur: []
  },

  // ASLI, dari halaman Cek Garansi XPAND.
  ketentuanGaransi: [
    ['Masa garansi', '5 tahun sejak dipasang'],
    ['Maintenance pertama', '1–2 minggu setelah pasang'],
    ['Maintenance berikutnya', 'Setiap 1 tahun']
  ],

  // CONTOH semua: nomor, pelat, mobil, dan tanggal di bawah ini karangan.
  // Nama paket film dan masa 5 tahun: ASLI, dari halaman Cek Garansi XPAND.
  // Maintenance pertama 1-2 minggu setelah pasang, lalu tiap 1 tahun: ASLI.
  garansi: [
    {
      nomor: 'XPE-2026-0101', pelat: 'B 1201 CTH',
      merek: 'BMW', tipe: 'Seri 3 (G20)',
      film: 'PRIME ONE', finishing: 'Gloss', area: 'Full body',
      pasang: '2026-05-12', masaTahun: 5, maintenancePertama: '2026-05-22'
    },
    {
      nomor: 'XPE-2025-0102', pelat: 'B 2702 CTH',
      merek: 'Mercedes-Benz', tipe: 'E-Class (W213)',
      film: 'PRIME COLORPPF', finishing: 'Satin', area: 'Full body',
      pasang: '2025-02-17', masaTahun: 5, maintenancePertama: '2025-02-27'
    },
    {
      nomor: 'XPE-2021-0103', pelat: 'B 8803 CTH',
      merek: 'Porsche', tipe: 'Macan',
      film: 'PRIME ONE', finishing: 'Gloss', area: 'Bagian depan',
      pasang: '2021-03-08', masaTahun: 5, maintenancePertama: '2021-03-18'
    }
  ],
  // Yang tampil sebagai tombol "coba nomor contoh"
  cobaGaransi: [
    { nomor: 'XPE-2026-0101', ket: 'Masih berlaku' },
    { nomor: 'B 2702 CTH',    ket: 'Pakai nomor polisi' },
    { nomor: 'XPE-2021-0103', ket: 'Sudah habis' }
  ]
};
