const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const PORT = process.env.PORT || 3001;
const DATA_FILE = path.join(__dirname, 'cloud_data.json');

// --- Penyimpanan sederhana pakai file JSON ---
// (Render free tier disknya "ephemeral" / bisa reset saat redeploy,
//  tapi cukup untuk demo & pembuktian konsep sinkronisasi cloud)
function bacaData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { produk: [], transaksi: [], log: [] };
  }
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch {
    return { produk: [], transaksi: [], log: [] };
  }
}

function simpanData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// --- Endpoint status/cek server ---
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'DataSync Cloud Dashboard aktif',
    waktu_server: new Date().toISOString(),
  });
});

app.get('/api/status', (req, res) => {
  res.json({
    success: true,
    message: 'DataSync Cloud Dashboard aktif',
    waktu_server: new Date().toISOString(),
  });
});

// --- Endpoint utama: menerima data sync dari Edge Box (Raspberry Pi) ---
app.post('/api/sync/receive', (req, res) => {
  const { produk = [], transaksi = [] } = req.body;
  const data = bacaData();

  // Gabungkan produk baru (update kalau id sudah ada, tambah kalau belum)
  for (const p of produk) {
    const idx = data.produk.findIndex((x) => x.id === p.id);
    if (idx >= 0) data.produk[idx] = p;
    else data.produk.push(p);
  }

  // Gabungkan transaksi baru (hindari duplikat berdasarkan id)
  for (const t of transaksi) {
    const idx = data.transaksi.findIndex((x) => x.id === t.id);
    if (idx >= 0) data.transaksi[idx] = t;
    else data.transaksi.push(t);
  }

  data.log.push({
    waktu: new Date().toISOString(),
    jumlah_produk: produk.length,
    jumlah_transaksi: transaksi.length,
  });

  simpanData(data);

  console.log(
    `[Sync Diterima] ${produk.length} produk, ${transaksi.length} transaksi @ ${new Date().toISOString()}`
  );

  res.json({
    success: true,
    message: `Diterima: ${produk.length} produk, ${transaksi.length} transaksi.`,
  });
});

// --- Endpoint untuk lihat semua data yang sudah masuk (mini dashboard) ---
app.get('/api/sync/data', (req, res) => {
  const data = bacaData();
  res.json({ success: true, data });
});

// --- Endpoint ringkasan (dipakai halaman dashboard cloud) ---
app.get('/api/sync/summary', (req, res) => {
  const data = bacaData();
  const totalOmzet = data.transaksi.reduce((sum, t) => sum + (t.total || 0), 0);
  res.json({
    success: true,
    data: {
      total_produk: data.produk.length,
      total_transaksi: data.transaksi.length,
      total_omzet: totalOmzet,
      sync_terakhir: data.log.length ? data.log[data.log.length - 1].waktu : null,
    },
  });
});

app.listen(PORT, () => {
  console.log(`=== DataSync Cloud Dashboard ===`);
  console.log(`Server jalan di port ${PORT}`);
  console.log(`================================`);
});
