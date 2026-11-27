# Digital Forensics Evidence Management API

Backend REST API untuk **Sistem Manajemen Bukti Forensik Digital (DFEMS)**: kasus, barang bukti, investigator, Chain of Custody, dan verifikasi integritas SHA-256.

## 1. Teknologi

- Node.js 20.19.0 atau lebih baru (disarankan versi LTS).
- ExpressJS 5.
- MongoDB dengan Mongoose 9.
- MongoDB Community Server (lokal) atau MongoDB Atlas (cloud).
- Postman.

## 2. Persiapan

Periksa Node.js dan npm:

```bash
node -v
npm -v
```

Untuk MongoDB lokal, pastikan service MongoDB sedang berjalan. Alternatifnya, siapkan cluster MongoDB Atlas dan connection string-nya.

## 3. Instalasi di Windows (VS Code / PowerShell)

Buka terminal di dalam folder `digital-forensics-system` (folder yang berisi `package.json`), kemudian jalankan:

```bash
npm install
```

Jika PowerShell memblokir `npm.ps1`, gunakan `npm.cmd install`.

Salin file konfigurasi contoh menjadi `.env` jika belum ada.

**PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Command Prompt (CMD):**

```cmd
copy .env.example .env
```

Isi konfigurasi:

```env
MONGODB_URI=mongodb://127.0.0.1:27017
DB_NAME=dfems
PORT=3000
NODE_ENV=development
```

Jika menggunakan MongoDB Atlas, ganti `MONGODB_URI` dengan connection string dari Atlas. Jika password mengandung karakter khusus seperti `@`, `#`, atau `/`, lakukan URL-encoding. Jangan mengunggah file `.env` ke GitHub.

## 4. Menjalankan aplikasi

Opsional, isi database dengan data contoh:

```bash
npm run seed
```

Seed hanya memasukkan data jika seluruh collection DFEMS masih kosong. Hash pada data contoh dibuat dari teks, bukan dari file bukti asli.

Jalankan server:

```bash
npm start
```

Untuk mode pengembangan dengan auto-restart:

```bash
npm run dev
```

Jika berhasil:

- API: `http://localhost:3000`
- Health check: `http://localhost:3000/api/health`

Server hanya mulai listen setelah koneksi MongoDB berhasil.

## 5. Menu CLI

Biarkan server berjalan, lalu buka terminal kedua:

```bash
npm run cli
```

CLI mengakses REST API, sehingga datanya sama dengan yang terlihat di Postman dan MongoDB. Relasi dipilih dari daftar bernomor. Ketik `batal` pada isian teks atau `0` pada daftar pilihan untuk membatalkan.

## 6. Struktur folder

```text
digital-forensics-system/
├── postman/
│   └── Digital-Forensics-Management-API.postman_collection.json
├── src/
│   ├── config/database.js
│   ├── controllers/      # Menerima request dan mengirim response
│   ├── middlewares/      # errorHandler.js, notFound.js
│   ├── models/           # Schema Mongoose
│   ├── routes/           # Definisi endpoint
│   ├── services/         # Logika bisnis dan validasi relasi
│   ├── utils/            # AppError, appendOnly, constants, findOrFail
│   ├── validators/       # Validasi body dan query parameter
│   ├── app.js
│   ├── cli.js
│   ├── seed.js
│   └── server.js
├── tests/                # Unit test validator
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

Alur request: `Routes -> Controllers -> Validators -> Services -> Models`. Controller memakai `try...catch` dan meneruskan error ke `errorHandler.js`.

## 7. Struktur data

Semua dokumen memiliki `_id` (ObjectId). Field relasi memakai `_id` dokumen tujuan, bukan kode seperti `CASE-001`.

| Collection | Field wajib | Field opsional (default) |
|---|---|---|
| Investigator | `investigatorId`, `name`, `email`, `role`, `department` | `status` (`Active`) |
| Case | `caseId`, `caseName` | `description`, `investigatorId`, `priority` (`Medium`), `status` (`Open`) |
| Evidence | `evidenceId`, `caseId`, `evidenceName`, `evidenceType`, `fileName`, `hashValue`, `collectedBy` | `fileSize`, `collectionDate` (waktu server), `status` (`Registered`) |
| CustodyLog | `evidenceId`, `action`, `performedBy` | `timestamp` (waktu server), `notes` |
| IntegrityCheck | `evidenceId`, `currentHash` (dikirim klien) | `originalHash`, `algorithm`, `verificationStatus`, `verificationDate` diisi server |

Nilai pilihan:

| Field | Nilai |
|---|---|
| Case `priority` | Low, Medium, High |
| Case `status` | Open, In Progress, Closed |
| `evidenceType` | Disk Image, Memory Dump, Network Capture, Document, Executable |
| Evidence `status` | Registered, Under Analysis, Analysis Completed, Archived |
| Investigator `status` | Active, Inactive |
| Custody `action` | Evidence Collected, Evidence Registered, Evidence Transferred, Under Analysis, Analysis Completed, Evidence Archived |

Field yang tidak dikenal ditolak dengan `400`. `fileSize` harus berupa angka JSON, bukan teks.

## 8. Daftar endpoint API

Base URL: `http://localhost:3000`

### Cases, Evidence, Investigators

Ganti `{modul}` dengan `cases`, `evidence`, atau `investigators`.

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/{modul}` | Mengambil seluruh data (mendukung query) |
| GET | `/api/{modul}/:id` | Mengambil satu data |
| POST | `/api/{modul}` | Menambahkan data |
| PUT | `/api/{modul}/:id` | Mengganti data; seluruh field wajib harus dikirim, field opsional yang tidak dikirim tetap |
| PATCH | `/api/{modul}/:id` | Mengubah sebagian field |
| DELETE | `/api/{modul}/:id` | Menghapus data |

Aturan relasi (`409`):

- Kasus tidak dapat dihapus jika masih memiliki evidence.
- Evidence tidak dapat dihapus jika tercatat di CustodyLog atau IntegrityCheck, dan `hashValue`-nya terkunci.
- Investigator tidak dapat dihapus jika terhubung dengan Case, Evidence, atau CustodyLog.

### Chain of Custody (append-only)

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/api/custody` | Seluruh riwayat |
| GET | `/api/custody/:evidenceId` | Riwayat satu barang bukti, kronologis |
| POST | `/api/custody` | Menambahkan riwayat |

Tidak ada PUT, PATCH, atau DELETE. Koreksi dilakukan dengan menambah catatan baru.

### Evidence Integrity

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/api/integrity/verify` | Membandingkan hash dan menyimpan hasilnya |
| GET | `/api/integrity` | Seluruh hasil pemeriksaan |
| GET | `/api/integrity/:evidenceId` | Riwayat pemeriksaan satu barang bukti |

Perbandingan bersifat simulasi berdasarkan payload; tidak ada pembacaan file. Hasil `Mismatch` tetap dibalas `201`.

### Query parameter

| Endpoint | Parameter |
|---|---|
| `/api/cases` | `search` (atau `q`), `status`, `priority`, `sort` = `newest`/`oldest` |
| `/api/evidence` | `search` (atau `q`), `status`, `type` (atau `evidenceType`), `caseId`, `sort` = `newest`/`oldest` |
| `/api/investigators` | `status`, `role`, `sort` = `name_asc`/`name_desc` |
| `/api/custody` | `performedBy`, `sort` = `newest`/`oldest` (atau `desc`/`asc`) |

```text
GET http://localhost:3000/api/cases?search=kebocoran&status=Open&priority=High
```

## 9. Contoh request

Gunakan header `Content-Type: application/json`. Ganti `<...>` dengan `_id` dari response sebelumnya.

**POST `/api/investigators`**

```json
{
  "investigatorId": "INV-010",
  "name": "Budi Santoso",
  "email": "budi@dfems.test",
  "role": "Forensic Analyst",
  "department": "Digital Forensics Lab",
  "status": "Active"
}
```

**POST `/api/cases`**

```json
{
  "caseId": "CASE-010",
  "caseName": "Investigasi Phishing",
  "description": "Email mencurigakan diterima beberapa karyawan.",
  "investigatorId": "<_id investigator>",
  "priority": "High",
  "status": "Open"
}
```

**POST `/api/evidence`**

```json
{
  "evidenceId": "EVD-010",
  "caseId": "<_id case>",
  "evidenceName": "Lampiran Email",
  "evidenceType": "Document",
  "fileName": "invoice.pdf",
  "fileSize": 245760,
  "hashValue": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  "collectedBy": "<_id investigator>",
  "collectionDate": "2026-11-20T09:00:00.000Z",
  "status": "Registered"
}
```

**PATCH `/api/cases/:id`**

```json
{ "status": "In Progress" }
```

**PATCH `/api/evidence/:id`**

```json
{ "status": "Under Analysis" }
```

**PATCH `/api/investigators/:id`**

```json
{ "department": "Cyber Crime Unit" }
```

PUT memakai bentuk body yang sama dengan POST.

**POST `/api/custody`**

```json
{
  "evidenceId": "<_id evidence>",
  "action": "Evidence Collected",
  "performedBy": "<_id investigator>",
  "notes": "Diambil dari server email."
}
```

**POST `/api/integrity/verify`**

```json
{
  "evidenceId": "<_id evidence>",
  "currentHash": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
}
```

## 10. Pengujian menggunakan Postman

1. Jalankan MongoDB dan server.
2. Buka Postman, pilih **Import**.
3. Pilih `postman/Digital-Forensics-Management-API.postman_collection.json`.
4. Pastikan collection variable `baseUrl` bernilai `http://localhost:3000`.
5. Jalankan seluruh collection secara berurutan dengan **Run**. ID disimpan otomatis ke collection variables.

Koleksi ini menyimpan data uji ke database.

## 11. HTTP Status Code

| Status Code | Penggunaan |
|---|---|
| 200 OK | GET, PUT, PATCH, DELETE berhasil |
| 201 Created | Data berhasil ditambahkan |
| 400 Bad Request | Body, query, atau ID tidak valid |
| 404 Not Found | Endpoint, data, atau data relasi tidak ditemukan |
| 409 Conflict | Data duplikat atau ditolak karena relasi |
| 500 Internal Server Error | Kesalahan internal aplikasi |
| 503 Service Unavailable | MongoDB tidak dapat dijangkau |

Response sukses memakai `success`, `message`, `data`, dan `total` untuk daftar. Response error memakai `success: false`, `message`, serta `details` jika ada rincian validasi.

## 12. Unit test validasi

Tidak memerlukan koneksi MongoDB:

```bash
npm test
```

## 13. Alur demonstrasi yang disarankan

1. Jelaskan struktur folder dan alur request.
2. Jalankan `npm run seed`, lalu `npm start`.
3. Uji GET dan query parameter di Postman.
4. Tambahkan Investigator, Case, lalu Evidence.
5. Catat Chain of Custody dan verifikasi hash (`Match` dan `Mismatch`).
6. Tunjukkan error `400`, `404`, dan `409`.
7. Tunjukkan menu CLI dengan `npm run cli`.

## Batasan

- Belum ada autentikasi dan otorisasi.
- Append-only dijaga di level API dan model; akses langsung ke database tetap dapat mengubah data.
- `timestamp` custody dapat diisi klien.
- Validasi relasi saat hapus tidak memakai transaksi.
