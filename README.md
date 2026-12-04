# OptiPromo

OptiPromo adalah aplikasi web berbasis sisi klien (*client-side*) yang membantu pelaku usaha produk perawatan kulit (*skincare*) menentukan persentase diskon promosi secara terukur. Perhitungan menggunakan metode **Fuzzy Inference System (FIS) Sugeno Orde Nol** berdasarkan dua parameter utama: sisa stok barang di gudang dan jumlah penjualan bulanan.

---

## Latar Belakang Masalah

Produk *skincare* punya masa simpan (*shelf life*) dan batas pakai setelah dibuka (*period after opening*). Kalau ngasih diskon cuma pakai feeling atau patokan angka yang kaku, sering muncul dua masalah:
- **Stok kelamaan numpuk:** Barang bisa makin dekat tanggal kedaluwarsa dan uang modal ketahan di gudang.
- **Diskon kebesaran buat barang laris:** Untung jadi tipis dan stok bisa cepat habis sebelum sempat *restock*.

OptiPromo bikin perpindahan batas antar-kondisi stok dan penjualan terasa lebih halus, jadi saran diskon dan langkah lanjutan yang keluar bisa lebih pas sama kondisi barang.

---

## Isi Halaman & Fitur

- **Hitung Diskon (`index.html`):** Masukkan sisa stok (0–100 unit) dan penjualan per bulan (0–50 unit) lewat angka atau *slider*, bisa juga langsung coba pakai tombol contoh kasus.
- **Cara Menghitung (`hasil.html`):** Nunjukin rincian hitungannya dari awal sampai akhir (fuzzifikasi, aturan yang aktif, sampai hasil rata-rata terbobot) lengkap sama posisi angkanya di grafik.
- **Aturan & Pengujian (`aturan.html`):** Berisi tabel 9 aturan, alasan tiap aturan, grafik kurva yang bisa digeser/disorot, rumus kurva, dan daftar 10 data uji.
- **Tentang (`about.html`):** Penjelasan singkat masalahnya, cara kerja Sugeno Orde Nol, batasan aplikasi, dan pembagian tugas tim.

---

## Cara Kerja Fuzzy Sugeno Orde Nol

### 1. Input dan Output
| Bagian | Variabel | Rentang | Kelompok / Angka Acuan |
| :--- | :--- | :--- | :--- |
| **Input 1** | Sisa stok ($x$) | 0 – 100 unit | Sedikit, Sedang, Banyak |
| **Input 2** | Terjual per bulan ($y$) | 0 – 50 unit/bulan | Sepi, Normal, Laris |
| **Output** | Saran diskon ($z$) | 0% – 50% | Konstanta: `0%`, `10%`, `25%`, `50%` |

### 2. Tabel 9 Aturan (IF-THEN)
| Stok / Penjualan | Sepi | Normal | Laris |
| :--- | :---: | :---: | :---: |
| **Sedikit** | **R1:** 10% | **R2:** 0% | **R3:** 0% |
| **Sedang** | **R4:** 25% | **R5:** 10% | **R6:** 0% |
| **Banyak** | **R7:** 50% | **R8:** 25% | **R9:** 10% |

Tiap aturan dihitung kekuatannya pakai nilai paling kecil (MIN) antara derajat stok dan penjualan:
alpha_i = min(mu_Stok, mu_Penjualan)

Lalu hasilnya dirata-ratakan dengan bobotnya buat dapat persentase diskon akhir:
Z = total(alpha_i * z_i) / total(alpha_i)

---

## Susunan File

```text
OptiPromo/
├── index.html                 
├── hasil.html                  
├── aturan.html                
├── about.html                 
├── DESIGN.md                  
└── assets/
    ├── optipromo-core.js      
    ├── optipromo-charts.js     
    └── style.css               
