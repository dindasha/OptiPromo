// optipromo-core.js - Engine Logika Fuzzy Sugeno Orde Nol & Utilitas Bersama
// Proyek UAS Sistem Pakar - Universitas Lampung

const OPTIPROMO_CONFIG = {
  stok: {
    min: 0,
    max: 100,
    unit: 'Unit',
    categories: ['Sedikit', 'Sedang', 'Banyak']
  },
  penjualan: {
    min: 0,
    max: 50,
    unit: 'Unit/Bulan',
    categories: ['Sepi', 'Normal', 'Laris']
  },
  diskon: {
    min: 0,
    max: 50,
    unit: '%'
  },
  rules: [
    { id: 1, stok: 'Sedikit', penjualan: 'Sepi', z: 10, labelZ: 'Kecil (10%)', strategi: 'Voucher terbatas atau promo singkat' },
    { id: 2, stok: 'Sedikit', penjualan: 'Normal', z: 0, labelZ: 'Nol (0%)', strategi: 'Jual dengan harga normal' },
    { id: 3, stok: 'Sedikit', penjualan: 'Laris', z: 0, labelZ: 'Nol (0%)', strategi: 'Harga normal dan segera pesan stok baru' },
    { id: 4, stok: 'Sedang', penjualan: 'Sepi', z: 25, labelZ: 'Sedang (25%)', strategi: 'Paket hemat atau diskon untuk satu jenis produk' },
    { id: 5, stok: 'Sedang', penjualan: 'Normal', z: 10, labelZ: 'Kecil (10%)', strategi: 'Diskon biasa dengan minimal belanja' },
    { id: 6, stok: 'Sedang', penjualan: 'Laris', z: 0, labelZ: 'Nol (0%)', strategi: 'Harga normal agar untung tetap penuh' },
    { id: 7, stok: 'Banyak', penjualan: 'Sepi', z: 50, labelZ: 'Tinggi (50%)', strategi: 'Cuci gudang, utamakan produk ini' },
    { id: 8, stok: 'Banyak', penjualan: 'Normal', z: 25, labelZ: 'Sedang (25%)', strategi: 'Diskon bertingkat atau promo waktu terbatas' },
    { id: 9, stok: 'Banyak', penjualan: 'Laris', z: 10, labelZ: 'Kecil (10%)', strategi: 'Diskon untuk pembelian lebih dari satu' }
  ],
  // manual: isi dengan hasil hitung tangan (contoh: manual: 12.50). Biarkan null jika belum dihitung.
  testCases: [
    { no: 1, nama: 'Contoh hitung tangan 1', stok: 65, penjualan: 18, desc: 'Stok mulai banyak, penjualan agak sepi', manual: null },
    { no: 2, nama: 'Contoh hitung tangan 2', stok: 25, penjualan: 32, desc: 'Stok antara sedikit dan sedang, penjualan cukup laris', manual: null },
    { no: 3, nama: 'Angka paling kecil', stok: 0, penjualan: 0, desc: 'Stok habis dan tidak ada penjualan', manual: null },
    { no: 4, nama: 'Angka paling besar', stok: 100, penjualan: 50, desc: 'Stok penuh dan sangat laris', manual: null },
    { no: 5, nama: 'Stok sedikit tetapi laris', stok: 10, penjualan: 45, desc: 'Banyak dicari, barang hampir habis', manual: null },
    { no: 6, nama: 'Stok menumpuk', stok: 90, penjualan: 5, desc: 'Barang banyak, hampir tidak laku', manual: null },
    { no: 7, nama: 'Batas stok 20', stok: 20, penjualan: 25, desc: 'Peralihan sedikit ke sedang', manual: null },
    { no: 8, nama: 'Batas stok 70', stok: 70, penjualan: 25, desc: 'Peralihan sedang ke banyak', manual: null },
    { no: 9, nama: 'Batas penjualan 15', stok: 45, penjualan: 15, desc: 'Peralihan sepi ke normal, stok sedang', manual: null },
    { no: 10, nama: 'Batas penjualan 35', stok: 45, penjualan: 35, desc: 'Peralihan normal ke laris, stok sedang', manual: null }
  ]
};

// Tampilkan angka dengan koma desimal, contoh: 27,35
function angka(nilai, desimal) {
  const teks = desimal === undefined ? String(nilai) : Number(nilai).toFixed(desimal);
  return teks.replace('.', ',');
}

// Kalimat awam untuk kelompok yang cocok, contoh: "antara sedang dan banyak"
function sebutKelompok(mu) {
  const aktif = Object.keys(mu).filter(k => mu[k] > 0);
  return aktif.length > 1 ? 'antara ' + aktif.join(' dan ') : aktif[0];
}

// Fungsi Keanggotaan Matematis
function muTrapesiumKiri(x, a, b) {
  if (x <= a) return 1;
  if (x >= b) return 0;
  return (b - x) / (b - a);
}

function muTrapesiumKanan(x, a, b) {
  if (x <= a) return 0;
  if (x >= b) return 1;
  return (x - a) / (b - a);
}

function muSegitiga(x, a, b, c) {
  if (x <= a || x >= c) return 0;
  if (x > a && x <= b) return (x - a) / (b - a);
  if (x > b && x < c) return (c - x) / (c - b);
  return 0;
}

// Fuzzifikasi Stok
// Sedikit: Trapesium Kiri [15, 30]
// Sedang:  Segitiga [20, 45, 70]
// Banyak:  Trapesium Kanan [60, 80]
function fuzzifikasiStok(x) {
  return {
    sedikit: muTrapesiumKiri(x, 15, 30),
    sedang: muSegitiga(x, 20, 45, 70),
    banyak: muTrapesiumKanan(x, 60, 80)
  };
}

// Fuzzifikasi Penjualan
// Sepi:   Trapesium Kiri [10, 20]
// Normal: Segitiga [15, 25, 35]
// Laris:  Trapesium Kanan [30, 40]
function fuzzifikasiPenjualan(y) {
  return {
    sepi: muTrapesiumKiri(y, 10, 20),
    normal: muSegitiga(y, 15, 25, 35),
    laris: muTrapesiumKanan(y, 30, 40)
  };
}

// Mesin Inferensi Sugeno & Defuzzifikasi (Weighted Average)
function hitungOptiPromoFuzzy(stokVal, penjualanVal) {
  const stok = Math.max(0, Math.min(100, Number(stokVal)));
  const penjualan = Math.max(0, Math.min(50, Number(penjualanVal)));

  const muS = fuzzifikasiStok(stok);
  const muP = fuzzifikasiPenjualan(penjualan);

  const firedRules = [
    {
      id: 1,
      ruleText: 'IF Stok Sedikit AND Penjualan Sepi THEN Diskon = 10%',
      stokSet: 'Sedikit',
      muStok: muS.sedikit,
      penjualanSet: 'Sepi',
      muPenjualan: muP.sepi,
      alpha: Math.min(muS.sedikit, muP.sepi),
      z: 10,
      bobot: Math.min(muS.sedikit, muP.sepi) * 10
    },
    {
      id: 2,
      ruleText: 'IF Stok Sedikit AND Penjualan Normal THEN Diskon = 0%',
      stokSet: 'Sedikit',
      muStok: muS.sedikit,
      penjualanSet: 'Normal',
      muPenjualan: muP.normal,
      alpha: Math.min(muS.sedikit, muP.normal),
      z: 0,
      bobot: Math.min(muS.sedikit, muP.normal) * 0
    },
    {
      id: 3,
      ruleText: 'IF Stok Sedikit AND Penjualan Laris THEN Diskon = 0%',
      stokSet: 'Sedikit',
      muStok: muS.sedikit,
      penjualanSet: 'Laris',
      muPenjualan: muP.laris,
      alpha: Math.min(muS.sedikit, muP.laris),
      z: 0,
      bobot: Math.min(muS.sedikit, muP.laris) * 0
    },
    {
      id: 4,
      ruleText: 'IF Stok Sedang AND Penjualan Sepi THEN Diskon = 25%',
      stokSet: 'Sedang',
      muStok: muS.sedang,
      penjualanSet: 'Sepi',
      muPenjualan: muP.sepi,
      alpha: Math.min(muS.sedang, muP.sepi),
      z: 25,
      bobot: Math.min(muS.sedang, muP.sepi) * 25
    },
    {
      id: 5,
      ruleText: 'IF Stok Sedang AND Penjualan Normal THEN Diskon = 10%',
      stokSet: 'Sedang',
      muStok: muS.sedang,
      penjualanSet: 'Normal',
      muPenjualan: muP.normal,
      alpha: Math.min(muS.sedang, muP.normal),
      z: 10,
      bobot: Math.min(muS.sedang, muP.normal) * 10
    },
    {
      id: 6,
      ruleText: 'IF Stok Sedang AND Penjualan Laris THEN Diskon = 0%',
      stokSet: 'Sedang',
      muStok: muS.sedang,
      penjualanSet: 'Laris',
      muPenjualan: muP.laris,
      alpha: Math.min(muS.sedang, muP.laris),
      z: 0,
      bobot: Math.min(muS.sedang, muP.laris) * 0
    },
    {
      id: 7,
      ruleText: 'IF Stok Banyak AND Penjualan Sepi THEN Diskon = 50%',
      stokSet: 'Banyak',
      muStok: muS.banyak,
      penjualanSet: 'Sepi',
      muPenjualan: muP.sepi,
      alpha: Math.min(muS.banyak, muP.sepi),
      z: 50,
      bobot: Math.min(muS.banyak, muP.sepi) * 50
    },
    {
      id: 8,
      ruleText: 'IF Stok Banyak AND Penjualan Normal THEN Diskon = 25%',
      stokSet: 'Banyak',
      muStok: muS.banyak,
      penjualanSet: 'Normal',
      muPenjualan: muP.normal,
      alpha: Math.min(muS.banyak, muP.normal),
      z: 25,
      bobot: Math.min(muS.banyak, muP.normal) * 25
    },
    {
      id: 9,
      ruleText: 'IF Stok Banyak AND Penjualan Laris THEN Diskon = 10%',
      stokSet: 'Banyak',
      muStok: muS.banyak,
      penjualanSet: 'Laris',
      muPenjualan: muP.laris,
      alpha: Math.min(muS.banyak, muP.laris),
      z: 10,
      bobot: Math.min(muS.banyak, muP.laris) * 10
    }
  ];

  let sumNumerator = 0;
  let sumDenominator = 0;

  firedRules.forEach(r => {
    sumNumerator += r.bobot;
    sumDenominator += r.alpha;
  });

  const diskonFinal = sumDenominator === 0 ? 0 : (sumNumerator / sumDenominator);

  // Rekomendasi Bisnis & Operasional
  let tier = '';
  let badgeColor = 'emerald';
  let strategiPromo = '';
  let aksiStok = '';

  const persen = angka(diskonFinal, 1) + '%';

  if (diskonFinal >= 35) {
    tier = 'Diskon besar';
    badgeColor = 'rose';
    strategiPromo = 'Beri potongan sekitar ' + persen + ' untuk waktu terbatas. Tampilkan di bagian depan toko atau jual sebagai paket hemat agar stok cepat berkurang.';
    aksiStok = 'Tunda dulu pembelian stok baru sampai stok berkurang. Periksa juga tanggal kedaluwarsanya.';
  } else if (diskonFinal >= 18) {
    tier = 'Diskon sedang';
    badgeColor = 'amber';
    strategiPromo = 'Beri potongan sekitar ' + persen + ', misalnya lewat voucher dengan minimal belanja.';
    aksiStok = 'Pantau penjualan setiap minggu sebelum memesan stok lagi.';
  } else if (diskonFinal > 3) {
    tier = 'Diskon kecil';
    badgeColor = 'cyan';
    strategiPromo = 'Potongan sekitar ' + persen + ' sudah cukup. Bisa juga diganti cashback atau gratis ongkir.';
    aksiStok = 'Periksa stok dan penjualan secara berkala sebelum memesan lagi.';
  } else {
    tier = 'Cukup harga normal';
    badgeColor = 'emerald';
    strategiPromo = 'Jual dengan harga normal supaya keuntungan tetap penuh.';
    aksiStok = (stok <= 25)
      ? 'Stok tinggal ' + angka(stok) + ' buah. Segera pesan lagi supaya tidak kehabisan.'
      : 'Stok masih cukup untuk saat ini.';
  }

  return {
    inputs: { stok, penjualan },
    fuzzifikasi: { muS, muP },
    firedRules,
    perhitungan: {
      sumNumerator,
      sumDenominator,
      diskonFinal,
      diskonFormatted: diskonFinal.toFixed(2)
    },
    rekomendasi: {
      tier,
      badgeColor,
      strategiPromo,
      aksiStok
    }
  };
}

// Export for node or browser
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    OPTIPROMO_CONFIG,
    angka,
    sebutKelompok,
    muTrapesiumKiri,
    muTrapesiumKanan,
    muSegitiga,
    fuzzifikasiStok,
    fuzzifikasiPenjualan,
    hitungOptiPromoFuzzy
  };
}
