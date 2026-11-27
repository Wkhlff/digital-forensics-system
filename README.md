# Digital Forensics Evidence Management System (DFEMS)

REST API untuk mengelola kasus, barang bukti digital, investigator, Chain of Custody, dan verifikasi integritas SHA-256.

Stack: **Node.js**, **Express.js 5**, **MongoDB**, **Mongoose 9**.

## Instalasi

Prasyarat: Node.js 20.19 atau lebih baru, serta MongoDB (lokal atau MongoDB Atlas).

```bash
cd digital-forensics-system
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm start                # atau: npm run dev (restart otomatis saat file berubah)
```

Cek server: `GET http://localhost:3000/api/health`

## Konfigurasi Environment

| Variabel | Keterangan | Contoh |
|---|---|---|
| `PORT` | Port server (default `3000`) | `3000` |
| `NODE_ENV` | `development` menampilkan detail error 500; gunakan `production` saat deploy | `development` |
| `MONGODB_URI` | Connection string MongoDB (wajib) | `mongodb://127.0.0.1:27017/dfems` |

Untuk MongoDB Atlas: `mongodb+srv://<user>:<password>@<cluster>/dfems`

## Struktur Proyek

```
digital-forensics-system/
├── src/
│   ├── config/database.js
│   ├── models/          # Schema Mongoose
│   ├── controllers/     # Menangani request/response
│   ├── routes/          # Definisi endpoint
│   ├── services/        # Logika bisnis dan validasi relasi
│   ├── middleware/errorHandler.js
│   ├── utils/           # ApiError, helper validasi, plugin append-only
│   └── app.js
├── postman/DFEMS.postman_collection.json
├── server.js
├── .env.example
└── package.json
```

Alur request: `Routes -> Controllers -> Services -> Models`. Setiap handler asynchronous di controller memakai `try...catch` (error dari service diteruskan ke `errorHandler.js`).

## Konvensi

- Parameter `:id` / `:evidenceId` dan field relasi (`caseId`, `evidenceId`, `investigatorId`, `collectedBy`, `performedBy`) pada payload dan query memakai **`_id` MongoDB** (ObjectId).
- Kode bisnis seperti `CASE-001` disimpan pada field `caseId` milik Case, `evidenceId` milik Evidence, dan `investigatorId` milik Investigator. Jadi `caseId` pada **Evidence** adalah `_id` kasus, bukan `CASE-001`.
- `PUT` bersifat parsial: cukup kirim field yang ingin diubah.

Format respons:

```json
{ "success": true, "message": "...", "count": 1, "data": {} }
```

```json
{ "success": false, "message": "Validasi data gagal", "errors": [{ "field": "name", "message": "name wajib diisi" }] }
```

| Status | Arti |
|---|---|
| `200` | Berhasil membaca, mengubah, atau menghapus |
| `201` | Data baru berhasil dibuat |
| `400` | Input tidak valid (field wajib, enum, format ObjectId/hash/JSON) |
| `404` | Data, data relasi yang dirujuk, atau endpoint tidak ditemukan |
| `409` | Data unik duplikat, hapus/ubah ditolak karena relasi |
| `500` | Kesalahan server |

## Daftar Endpoint

### Investigators
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/investigators` | Tambah investigator |
| GET | `/api/investigators?status=&role=` | Daftar dan filter (`role` tidak membedakan huruf besar/kecil) |
| GET | `/api/investigators/:id` | Detail |
| PUT | `/api/investigators/:id` | Ubah |
| DELETE | `/api/investigators/:id` | Hapus; `409` jika terhubung dengan Case, Evidence, atau CustodyLog |

### Cases
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/cases` | Tambah kasus |
| GET | `/api/cases?search=&status=&priority=` | Daftar; `search` mencari pada `caseName` |
| GET | `/api/cases/:id` | Detail dengan data investigator |
| PUT | `/api/cases/:id` | Ubah |
| DELETE | `/api/cases/:id` | Hapus; `409` jika masih memiliki evidence |

### Evidence
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/evidence` | Tambah barang bukti |
| GET | `/api/evidence?search=&status=&type=&caseId=` | Daftar; `search` mencari pada `evidenceName`; `evidenceType` setara dengan `type` |
| GET | `/api/evidence/:id` | Detail dengan data kasus dan pengumpul |
| PUT | `/api/evidence/:id` | Ubah; `hashValue` terkunci setelah ada riwayat (`409`) |
| DELETE | `/api/evidence/:id` | Hapus; `409` jika tercatat di CustodyLog atau IntegrityCheck |

### Chain of Custody (append-only)
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/custody` | Tambah riwayat |
| GET | `/api/custody?performedBy=&sort=asc\|desc` | Seluruh riwayat, urut `timestamp` (default `desc`) |
| GET | `/api/custody/:evidenceId` | Riwayat satu barang bukti, kronologis |

Tidak ada `PUT`/`DELETE`. Koreksi dilakukan dengan menambah catatan baru.

### Integrity
| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/api/integrity/verify` | Bandingkan `currentHash` dengan hash awal, lalu simpan hasilnya |
| GET | `/api/integrity` | Seluruh hasil pemeriksaan (terbaru dulu) |
| GET | `/api/integrity/:evidenceId` | Riwayat satu barang bukti, kronologis |

Perbandingan hash bersifat simulasi berdasarkan payload; tidak ada upload atau pembacaan file. Hasil `Mismatch` tetap merupakan pemeriksaan yang berhasil (`201`).

## Contoh Payload (Postman)

Ganti nilai `<...>` dengan `_id` dari respons sebelumnya. Urutan: Investigator → Case → Evidence → Custody → Integrity.

**POST `/api/investigators`**
```json
{
  "investigatorId": "INV-001",
  "name": "Andi Pratama",
  "email": "andi@dfems.test",
  "role": "Forensic Analyst",
  "department": "Digital Forensics Lab",
  "status": "Active"
}
```

**PUT `/api/investigators/:id`**
```json
{ "role": "Senior Forensic Analyst", "department": "Cyber Crime Unit" }
```

**POST `/api/cases`**
```json
{
  "caseId": "CASE-001",
  "caseName": "Investigasi Kebocoran Data Server",
  "description": "Dugaan eksfiltrasi data dari server internal.",
  "investigatorId": "<_id investigator>",
  "priority": "High",
  "status": "Open"
}
```

**PUT `/api/cases/:id`**
```json
{ "status": "In Progress", "priority": "Medium" }
```

**POST `/api/evidence`**
```json
{
  "evidenceId": "EVD-001",
  "caseId": "<_id case>",
  "evidenceName": "Image Disk Server Utama",
  "evidenceType": "Disk Image",
  "fileName": "server-utama.E01",
  "fileSize": 5368709120,
  "hashValue": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "collectedBy": "<_id investigator>",
  "collectionDate": "2026-11-20T09:00:00.000Z",
  "status": "Registered"
}
```

**PUT `/api/evidence/:id`**
```json
{ "status": "Under Analysis" }
```

**POST `/api/custody`** (`timestamp` opsional, default waktu server)
```json
{
  "evidenceId": "<_id evidence>",
  "action": "Evidence Collected",
  "performedBy": "<_id investigator>",
  "timestamp": "2026-11-20T09:00:00.000Z",
  "notes": "Disita dari ruang server."
}
```

**POST `/api/integrity/verify`** (hasil `Match`)
```json
{
  "evidenceId": "<_id evidence>",
  "currentHash": "E3B0C44298FC1C149AFBF4C8996FB92427AE41E4649B934CA495991B7852B855"
}
```

**POST `/api/integrity/verify`** (hasil `Mismatch`)
```json
{
  "evidenceId": "<_id evidence>",
  "currentHash": "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08"
}
```

Endpoint `GET` dan `DELETE` tidak memerlukan request body.

### Menjalankan Koleksi Postman

1. Di Postman, pilih **Import** lalu buka `postman/DFEMS.postman_collection.json`.
2. Sesuaikan variabel koleksi `baseUrl` jika port berbeda.
3. Jalankan seluruh koleksi secara berurutan dengan **Collection Runner**. ID disimpan otomatis, termasuk skenario error (`400`, `404`, `409`).

Dari terminal: `npx newman run postman/DFEMS.postman_collection.json`

Koleksi ini menyimpan data uji ke database, jadi gunakan database pengembangan.

## Keterbatasan

- **Belum ada autentikasi/otorisasi.** Siapa pun yang dapat mengakses API bisa membaca dan mengubah data. Tambahkan sebelum dipakai pada data nyata.
- Append-only pada CustodyLog dan IntegrityCheck dijaga di level API dan model Mongoose. Pengguna dengan akses langsung ke database tetap dapat mengubahnya.
- `timestamp` Chain of Custody dapat diisi oleh klien (untuk mencatat kejadian lampau), sehingga bukan jaminan waktu pencatatan.
- Perubahan pada Case dan Evidence (selain penguncian `hashValue`) tidak dicatat riwayatnya.
- Validasi relasi saat hapus tidak memakai transaksi; request bersamaan yang sangat berdekatan masih berpeluang meninggalkan referensi yatim.
