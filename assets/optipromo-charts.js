// optipromo-charts.js - Visualisasi Fungsi Keanggotaan Fuzzy (Palet Lembut 60-30-10)
function createFuzzyChart(canvasId, type, currentValue) {
  const ctx = document.getElementById(canvasId);
  if (!ctx) return null;

  let xValues = [];
  let datasets = [];
  let xLabel = '';

  if (type === 'stok') {
    xLabel = 'Sisa Stok Produk (Unit)';
    for (let x = 0; x <= 100; x += 1) {
      xValues.push(x);
    }

    const sedikitData = xValues.map(x => muTrapesiumKiri(x, 15, 30));
    const sedangData  = xValues.map(x => muSegitiga(x, 20, 45, 70));
    const banyakData  = xValues.map(x => muTrapesiumKanan(x, 60, 80));

    datasets = [
      {
        label: 'Sedikit [0-30]',
        data: sedikitData,
        borderColor: '#C44D68',
        backgroundColor: 'rgba(196, 77, 104, 0.08)',
        borderWidth: 2,
        fill: true,
        tension: 0.1,
        pointRadius: 0
      },
      {
        label: 'Sedang [20-70]',
        data: sedangData,
        borderColor: '#9E777F',
        backgroundColor: 'rgba(158, 119, 127, 0.08)',
        borderWidth: 2,
        fill: true,
        tension: 0.1,
        pointRadius: 0
      },
      {
        label: 'Banyak [60-100]',
        data: banyakData,
        borderColor: '#4A3B3E',
        backgroundColor: 'rgba(74, 59, 62, 0.08)',
        borderWidth: 2,
        fill: true,
        tension: 0.1,
        pointRadius: 0
      }
    ];

    if (currentValue !== undefined && currentValue !== null) {
      const markerData = xValues.map(x => (Math.round(x) === Math.round(currentValue) ? 1.05 : null));
      datasets.push({
        label: `Input (${currentValue})`,
        data: markerData,
        borderColor: '#C44D68',
        backgroundColor: '#C44D68',
        borderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        showLine: false
      });
    }

  } else if (type === 'penjualan') {
    xLabel = 'Penjualan Bulanan (Unit/Bulan)';
    for (let y = 0; y <= 50; y += 0.5) {
      xValues.push(y);
    }

    const sepiData   = xValues.map(y => muTrapesiumKiri(y, 10, 20));
    const normalData = xValues.map(y => muSegitiga(y, 15, 25, 35));
    const larisData  = xValues.map(y => muTrapesiumKanan(y, 30, 40));

    datasets = [
      {
        label: 'Sepi [0-20]',
        data: sepiData,
        borderColor: '#C44D68',
        backgroundColor: 'rgba(196, 77, 104, 0.08)',
        borderWidth: 2,
        fill: true,
        tension: 0.1,
        pointRadius: 0
      },
      {
        label: 'Normal [15-35]',
        data: normalData,
        borderColor: '#9E777F',
        backgroundColor: 'rgba(158, 119, 127, 0.08)',
        borderWidth: 2,
        fill: true,
        tension: 0.1,
        pointRadius: 0
      },
      {
        label: 'Laris [30-50]',
        data: larisData,
        borderColor: '#4A3B3E',
        backgroundColor: 'rgba(74, 59, 62, 0.08)',
        borderWidth: 2,
        fill: true,
        tension: 0.1,
        pointRadius: 0
      }
    ];

    if (currentValue !== undefined && currentValue !== null) {
      const markerData = xValues.map(y => (Math.abs(y - currentValue) < 0.3 ? 1.05 : null));
      datasets.push({
        label: `Input (${currentValue})`,
        data: markerData,
        borderColor: '#C44D68',
        backgroundColor: '#C44D68',
        borderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        showLine: false
      });
    }
  }

  if (window[canvasId + '_instance']) {
    window[canvasId + '_instance'].destroy();
  }

  const chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: xValues,
      datasets: datasets
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top',
          labels: {
            color: '#7A6F72',
            font: { family: "'Plus Jakarta Sans', sans-serif", size: 11, weight: '500' },
            boxWidth: 10,
            usePointStyle: true,
            pointStyle: 'circle'
          }
        },
        tooltip: {
          backgroundColor: '#2A2426',
          titleColor: '#FFFFFF',
          bodyColor: '#EADBD8',
          borderColor: '#E8DCDA',
          borderWidth: 1,
          padding: 8,
          displayColors: true,
          cornerRadius: 8
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: xLabel,
            color: '#A39699',
            font: { size: 11, weight: '600' }
          },
          grid: { color: '#F3ECE9' },
          ticks: { color: '#8A7D80', maxTicksLimit: 10, font: { size: 10 } }
        },
        y: {
          min: 0,
          max: 1.15,
          title: {
            display: true,
            text: 'Derajat Keanggotaan (μ)',
            color: '#A39699',
            font: { size: 11, weight: '600' }
          },
          grid: { color: '#F3ECE9' },
          ticks: { color: '#8A7D80', stepSize: 0.25, font: { size: 10 } }
        }
      }
    }
  });

  window[canvasId + '_instance'] = chart;
  return chart;
}
