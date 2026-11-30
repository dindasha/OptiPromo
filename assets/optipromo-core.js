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
    { id: 1, stok: 'Sedikit', penjualan: 'Sepi', z: 10, labelZ: 'Kecil (10%)', strategi: 'Flash Sale Ringan / Voucher Terbatas' },
    { id: 2, stok: 'Sedikit', penjualan: 'Normal', z: 0, labelZ: 'Nol (0%)', strategi: 'Pertahankan Harga Normal' },
    { id: 3, stok: 'Sedikit', penjualan: 'Laris', z: 0, labelZ: 'Nol (0%)', strategi: 'Pertahankan Harga & Siapkan Pengadaan Ulang (Restock Alert)' },
    { id: 4, stok: 'Sedang', penjualan: 'Sepi', z: 25, labelZ: 'Sedang (25%)', strategi: 'Promosi Bundling & Diskon Katalog Kategori' },
    { id: 5, stok: 'Sedang', penjualan: 'Normal', z: 10, labelZ: 'Kecil (10%)', strategi: 'Diskon Reguler / Minimal Belanja' },
    { id: 6, stok: 'Sedang', penjualan: 'Laris', z: 0, labelZ: 'Nol (0%)', strategi: 'Pertahankan Margin Keuntungan Maksimal' },
    { id: 7, stok: 'Banyak', penjualan: 'Sepi', z: 50, labelZ: 'Tinggi (50%)', strategi: 'Mega Clearance Sale / Cuci Gudang Prioritas' },
    { id: 8, stok: 'Banyak', penjualan: 'Normal', z: 25, labelZ: 'Sedang (25%)', strategi: 'Promo Diskon Bertingkat & Flash Deals' },
    { id: 9, stok: 'Banyak', penjualan: 'Laris', z: 10, labelZ: 'Kecil (10%)', strategi: 'Diskon Pendorong Volume (Volume Discount)' }
  ],
  testCases: [
    { no: 1, nama: 'Kasus Uji 1 (Manual 1)', stok: 65, penjualan: 18, desc: 'Kondisi Stok Menuju Banyak, Penjualan Agak Sepi' },
    { no: 2, nama: 'Kasus Uji 2 (Manual 2)', stok: 25, penjualan: 32, desc: 'Kondisi Stok Sedikit-Sedang, Penjualan Normal-Laris' },
    { no: 3, nama: 'Ekstrem Bawah Minimal', stok: 0, penjualan: 0, desc: 'Stok Habis & Penjualan Nol' },
    { no: 4, nama: 'Ekstrem Atas Maksimal', stok: 100, penjualan: 50, desc: 'Stok Maksimal & Penjualan Sangat Laris' },
    { no: 5, nama: 'Stok Sedikit & Laris', stok: 10, penjualan: 45, desc: 'Permintaan Tinggi Barang Hampir Habis' },
    { no: 6, nama: 'Stok Banyak & Macet/Sepi', stok: 90, penjualan: 5, desc: 'Deadstock / Barang Menumpuk Penjualan Macet' },
    { no: 7, nama: 'Titik Transisi Stok (20)', stok: 20, penjualan: 25, desc: 'Titik Temu Sedikit & Sedang' },
    { no: 8, nama: 'Titik Transisi Stok (70)', stok: 70, penjualan: 25, desc: 'Titik Temu Sedang & Banyak' },
    { no: 9, nama: 'Titik Transisi Jual (15)', stok: 45, penjualan: 15, desc: 'Titik Temu Sepi & Normal pada Puncak Sedang' },
    { no: 10, nama: 'Titik Transisi Jual (35)', stok: 45, penjualan: 35, desc: 'Titik Temu Normal & Laris pada Puncak Sedang' }
  ]
};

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
  let tier = 'Harga Normal';
  let badgeColor = 'emerald';
  let strategiPromo = '';
  let aksiStok = '';

  if (diskonFinal >= 35) {
    tier = 'Mega Clearance (Cuci Gudang)';
    badgeColor = 'rose';
    strategiPromo = 'Terapkan diskon agresif flash-sale ' + diskonFinal.toFixed(1) + '%, pasang banner utama beranda e-commerce, dan tawarkan bundling multi-item untuk likuidasi stok secara cepat.';
    aksiStok = 'Hentikan pengadaan ulang (PO) sementara waktu. Evaluasi biaya simpan gudang dan percepat perputaran ruang simpan sebelum terjadi depresiasi produk.';
  } else if (diskonFinal >= 18) {
    tier = 'Promo Terarah / Penetrasi Pasar';
    badgeColor = 'amber';
    strategiPromo = 'Berikan potongan harga ' + diskonFinal.toFixed(1) + '% dengan skema minimal pembelian tertentu atau kupon voucher kategori agar perputaran barang tetap stabil.';
    aksiStok = 'Pertahankan level stok pada ambang aman. Pantau tren mingguan sebelum memutuskan repeat order.';
  } else if (diskonFinal > 3) {
    tier = 'Diskon Ringan Pendorong Volume';
    badgeColor = 'cyan';
    strategiPromo = 'Gunakan diskon pancingan ' + diskonFinal.toFixed(1) + '% (misal cashback koin atau subsidi gratis ongkir) untuk mempertahankan retensi pelanggan.';
    aksiStok = 'Kondisi barang perputaran baik. Siapkan buffer stock untuk mengantisipasi lonjakan musiman.';
  } else {
    tier = 'Harga Normal (Tanpa Diskon)';
    badgeColor = 'emerald';
    strategiPromo = 'Produk memiliki daya tarik dan permintaan organik yang kuat. Pertahankan harga normal untuk memaksimalkan profit margin.';
    aksiStok = (stok <= 25) 
      ? 'PERINGATAN RESTOCK: Stok berada pada zona kritis (' + stok + ' unit). Segera terbitkan Purchase Order (PO) agar tidak terjadi kehilangan potensi penjualan.' 
      : 'Stok dalam batas optimal operasional harian.';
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
    muTrapesiumKiri,
    muTrapesiumKanan,
    muSegitiga,
    fuzzifikasiStok,
    fuzzifikasiPenjualan,
    hitungOptiPromoFuzzy
  };
}
