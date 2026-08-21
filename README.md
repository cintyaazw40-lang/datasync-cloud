# DataSync Cloud Dashboard (Receiver)

Server sederhana untuk menerima data sinkronisasi dari DataSync Edge Box (Raspberry Pi).

## Endpoint

- `GET /api/status` — cek server aktif
- `POST /api/sync/receive` — menerima data `{ produk, transaksi }` dari Edge Box
- `GET /api/sync/data` — lihat semua data yang sudah masuk
- `GET /api/sync/summary` — ringkasan (total produk, transaksi, omzet)

## Menjalankan lokal

```
npm install
npm start
```

## Deploy ke Render.com

1. Push folder ini ke repo GitHub baru (misal `datasync-cloud`)
2. Buka https://render.com, buat akun (bisa pakai GitHub)
3. New → Web Service → connect ke repo `datasync-cloud`
4. Build Command: `npm install`
5. Start Command: `npm start`
6. Deploy, tunggu sampai selesai, catat URL yang diberikan (misal `https://datasync-cloud.onrender.com`)

## Menghubungkan ke Edge Box (Raspberry Pi)

Di file `.env` pada `datasync-backend` (Raspberry Pi), tambahkan:

```
CLOUD_SYNC_URL=https://datasync-cloud.onrender.com
```

Lalu restart backend di Pi.
