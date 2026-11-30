// optipromo-charts.js - Grafik fungsi keanggotaan fuzzy (SVG, tanpa library tambahan)
const GRAFIK_CONFIG = {
  stok: {
    min: 0, max: 100, tick: 20, judul: 'Stok tersisa (buah)',
    himpunan: [
      { nama: 'Sedikit', warna: '#a8325a', posisi: 8,  mu: x => muTrapesiumKiri(x, 15, 30) },
      { nama: 'Sedang',  warna: '#2a78d6', posisi: 45, mu: x => muSegitiga(x, 20, 45, 70) },
      { nama: 'Banyak',  warna: '#b7791f', posisi: 90, mu: x => muTrapesiumKanan(x, 60, 80) }
    ],
    titik: [0, 15, 20, 30, 45, 60, 70, 80, 100]
  },
  penjualan: {
    min: 0, max: 50, tick: 10, judul: 'Terjual per bulan (buah)',
    himpunan: [
      { nama: 'Sepi',   warna: '#a8325a', posisi: 5,  mu: y => muTrapesiumKiri(y, 10, 20) },
      { nama: 'Normal', warna: '#2a78d6', posisi: 25, mu: y => muSegitiga(y, 15, 25, 35) },
      { nama: 'Laris',  warna: '#b7791f', posisi: 45, mu: y => muTrapesiumKanan(y, 30, 40) }
    ],
    titik: [0, 10, 15, 20, 25, 30, 35, 40, 50]
  }
};

function createFuzzyChart(wadahId, type, currentValue) {
  const wadah = document.getElementById(wadahId);
  const cfg = GRAFIK_CONFIG[type];
  if (!wadah || !cfg) return;

  const adaNilai = currentValue !== undefined && currentValue !== null;

  function gambar() {
    const L = Math.max(260, wadah.clientWidth);
    const T = 230;
    const kiri = 34, kanan = 12, atas = 26, bawah = 46;
    const sx = x => kiri + (x - cfg.min) / (cfg.max - cfg.min) * (L - kiri - kanan);
    const sy = m => atas + (1 - m) * (T - atas - bawah);

    let isi = '';

    [0, 0.5, 1].forEach(m => {
      isi += `<line x1="${kiri}" x2="${L - kanan}" y1="${sy(m)}" y2="${sy(m)}" stroke="#e3dfe4"/>`;
      isi += `<text x="${kiri - 8}" y="${sy(m) + 4}" text-anchor="end" fill="#5f5a63">${angka(m, m === 0.5 ? 1 : 0)}</text>`;
    });
    for (let x = cfg.min; x <= cfg.max; x += cfg.tick) {
      isi += `<text x="${sx(x)}" y="${T - bawah + 18}" text-anchor="middle" fill="#5f5a63">${x}</text>`;
    }
    isi += `<text x="${(kiri + L - kanan) / 2}" y="${T - 6}" text-anchor="middle" fill="#5f5a63">${cfg.judul}</text>`;

    cfg.himpunan.forEach(h => {
      const garis = cfg.titik.map(x => `${sx(x)},${sy(h.mu(x))}`).join(' ');
      isi += `<polyline points="${garis}" fill="none" stroke="${h.warna}" stroke-width="2" stroke-linejoin="round"/>`;
      isi += `<text x="${sx(h.posisi)}" y="${atas - 10}" text-anchor="middle" fill="#232126" font-weight="600">${h.nama}</text>`;
    });

    if (adaNilai) {
      isi += `<line x1="${sx(currentValue)}" x2="${sx(currentValue)}" y1="${atas}" y2="${sy(0)}" stroke="#232126" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      cfg.himpunan.forEach(h => {
        const m = h.mu(currentValue);
        if (m > 0) isi += `<circle cx="${sx(currentValue)}" cy="${sy(m)}" r="5" fill="${h.warna}" stroke="#fff" stroke-width="2"/>`;
      });
    }

    isi += `<line class="bidik" y1="${atas}" y2="${sy(0)}" stroke="#77717b" visibility="hidden"/>`;

    const label = cfg.judul + ': derajat keanggotaan ' + cfg.himpunan.map(h => h.nama).join(', ') +
      (adaNilai ? `. Angka Anda ${angka(currentValue)}.` : '.');

    wadah.innerHTML =
      `<svg viewBox="0 0 ${L} ${T}" height="${T}" role="group" tabindex="0" aria-label="${label}">${isi}</svg>` +
      '<div class="petunjuk" aria-live="polite" hidden></div>';

    const svg = wadah.querySelector('svg');
    const bidik = wadah.querySelector('.bidik');
    const petunjuk = wadah.querySelector('.petunjuk');

    let posisiX = adaNilai ? Math.round(currentValue) : cfg.min;

    // Tampilkan nilai keanggotaan pada satu titik x
    function tunjuk(nilaiX) {
      const x = Math.round(Math.max(cfg.min, Math.min(cfg.max, nilaiX)));
      const kotak = svg.getBoundingClientRect();
      posisiX = x;
      bidik.setAttribute('x1', sx(x));
      bidik.setAttribute('x2', sx(x));
      bidik.setAttribute('visibility', 'visible');
      petunjuk.innerHTML = `<strong>${x} buah</strong><br>` +
        cfg.himpunan.map(h => `${h.nama}: ${angka(h.mu(x), 2)}`).join('<br>');
      petunjuk.hidden = false;
      const posisi = sx(x) / L * kotak.width;
      const geser = posisi + 12 + petunjuk.offsetWidth > kotak.width ? -petunjuk.offsetWidth - 12 : 12;
      petunjuk.style.left = (posisi + geser) + 'px';
    }
    function sembunyikan() {
      bidik.setAttribute('visibility', 'hidden');
      petunjuk.hidden = true;
    }

    svg.addEventListener('pointermove', e => {
      const kotak = svg.getBoundingClientRect();
      const px = (e.clientX - kotak.left) / kotak.width * L;
      tunjuk(cfg.min + (px - kiri) / (L - kiri - kanan) * (cfg.max - cfg.min));
    });
    svg.addEventListener('pointerleave', sembunyikan);
    svg.addEventListener('focus', () => tunjuk(posisiX));
    svg.addEventListener('blur', sembunyikan);
    svg.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') tunjuk(posisiX - 1);
      else if (e.key === 'ArrowRight') tunjuk(posisiX + 1);
      else if (e.key === 'Escape') sembunyikan();
      else return;
      e.preventDefault();
    });
  }

  gambar();

  // Gambar ulang saat lebar layar berubah
  let lebar = wadah.clientWidth;
  new ResizeObserver(() => {
    if (wadah.clientWidth && wadah.clientWidth !== lebar) {
      lebar = wadah.clientWidth;
      gambar();
    }
  }).observe(wadah);

  // Keterangan warna
  const legenda = document.getElementById(wadahId + 'Legenda');
  if (legenda) {
    legenda.innerHTML = cfg.himpunan
      .map(h => `<span><i style="background:${h.warna}"></i>${h.nama}</span>`).join('') +
      (adaNilai ? `<span><i class="garis-anda"></i>Angka Anda (${angka(currentValue)})</span>` : '');
  }
}
