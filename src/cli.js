// Menu CLI DFEMS. Mengakses REST API, jadi server (npm start) harus berjalan.
import 'dotenv/config';
import readline from 'node:readline';
import {
  CASE_PRIORITIES,
  CASE_STATUSES,
  CUSTODY_ACTIONS,
  EVIDENCE_STATUSES,
  EVIDENCE_TYPES,
  INVESTIGATOR_STATUSES
} from './utils/constants.js';

const API = `http://localhost:${process.env.PORT || 3000}/api`;

// ---------- Input ----------
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const lines = rl[Symbol.asyncIterator]();

class Cancelled extends Error {}

const ask = async (label) => {
  rl.setPrompt(label);
  rl.prompt();
  const { value, done } = await lines.next();
  if (done) process.exit(0);
  return value.trim();
};

// Isian teks. Ketik "batal" untuk kembali.
const input = async (label, { required = false, current } = {}) => {
  const hint = current !== undefined ? ` [${current}]` : required ? '' : ' (boleh kosong)';
  for (;;) {
    const value = await ask(`${label}${hint}: `);
    if (value.toLowerCase() === 'batal') throw new Cancelled();
    if (value || !required) return value || undefined;
    console.log('  Wajib diisi.');
  }
};

// Pilih salah satu dari daftar bernomor
const choose = async (label, items, { toText = String, optional = false } = {}) => {
  if (items.length === 0) {
    console.log(`  Belum ada data ${label}.`);
    if (optional) return undefined;
    throw new Cancelled();
  }
  console.log(`\n${label}:`);
  items.forEach((item, i) => console.log(`  ${i + 1}. ${toText(item)}`));
  console.log(optional ? '  (Enter = lewati, 0 = batal)' : '  (0 = batal)');

  for (;;) {
    const answer = await ask('Pilih nomor: ');
    if (answer === '' && optional) return undefined;
    if (answer === '0') throw new Cancelled();
    const item = items[Number(answer) - 1];
    if (item !== undefined) return item;
    console.log('  Nomor tidak tersedia.');
  }
};

const confirm = async (label) => (await ask(`${label} (y/n): `)).toLowerCase() === 'y';

// ---------- Akses API ----------
const request = async (method, path, body) => {
  let response;
  try {
    response = await fetch(API + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(`Server tidak dapat dihubungi di ${API}. Jalankan "npm start" di terminal lain.`);
  }
  const result = await response.json();
  if (!result.success) {
    const details = (result.details || []).map((item) => `\n  - ${item}`).join('');
    throw new Error(result.message + details);
  }
  return result.data;
};

const get = (path) => request('GET', path);

const queryString = (params) => {
  const text = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
  return text ? `?${text}` : '';
};

// ---------- Tampilan ----------
const date = (value) => (value ? new Date(value).toLocaleString('id-ID') : '-');
// Data relasi bisa berupa objek (sudah di-populate) atau hanya ID
const named = (value, key) => (value && typeof value === 'object' ? value[key] : value || '-');

const show = (rows) => {
  if (rows.length === 0) return console.log('\n  Data kosong.');
  rows.forEach((row, i) => {
    console.log(`\n[${i + 1}]`);
    Object.entries(row).forEach(([key, value]) => console.log(`  ${key.padEnd(18)}: ${value ?? '-'}`));
  });
  console.log(`\nTotal: ${rows.length}`);
};

const view = {
  investigator: (d) => ({
    'ID Investigator': d.investigatorId,
    Nama: d.name,
    Email: d.email,
    Role: d.role,
    Departemen: d.department,
    Status: d.status,
  }),
  case: (d) => ({
    'ID Kasus': d.caseId,
    'Nama Kasus': d.caseName,
    Deskripsi: d.description,
    Prioritas: d.priority,
    Status: d.status,
    ...(d.investigatorId && typeof d.investigatorId === 'object' && { Investigator: d.investigatorId.name }),
    Dibuat: date(d.createdAt),
  }),
  evidence: (d) => ({
    'ID Bukti': d.evidenceId,
    'Nama Bukti': d.evidenceName,
    Jenis: d.evidenceType,
    'Nama File': d.fileName,
    'Ukuran (byte)': d.fileSize,
    'Hash SHA-256': d.hashValue,
    ...(d.caseId && typeof d.caseId === 'object' && { Kasus: d.caseId.caseName }),
    ...(d.collectedBy && typeof d.collectedBy === 'object' && { Pengumpul: d.collectedBy.name }),
    'Tanggal Koleksi': date(d.collectionDate),
    Status: d.status,
  }),
  custody: (d) => ({
    Waktu: date(d.timestamp),
    Bukti: named(d.evidenceId, 'evidenceName'),
    Aksi: d.action,
    Petugas: named(d.performedBy, 'name'),
    Catatan: d.notes,
  }),
  integrity: (d) => ({
    Waktu: date(d.verificationDate),
    Bukti: named(d.evidenceId, 'evidenceName'),
    'Hash Awal': d.originalHash,
    'Hash Sekarang': d.currentHash,
    Hasil: d.verificationStatus,
  }),
};

// ---------- Pilihan data relasi ----------
const pickInvestigator = async (options) =>
  (await choose('Investigator', await get('/investigators'), {
    ...options,
    toText: (d) => `${d.investigatorId} - ${d.name} (${d.role})`,
  }))?._id;

const pickCase = async (options) =>
  (await choose('Kasus', await get('/cases'), {
    ...options,
    toText: (d) => `${d.caseId} - ${d.caseName}`,
  }))?._id;

const pickEvidence = async (options) =>
  (await choose('Barang bukti', await get('/evidence'), {
    ...options,
    toText: (d) => `${d.evidenceId} - ${d.evidenceName}`,
  }))?._id;

// ---------- Definisi form untuk modul CRUD ----------
const text = (key, label, required = false) => ({
  key,
  ask: (editing, old) =>
    input(label, { required: required && !editing, current: editing ? (old[key] ?? '-') : undefined }),
});
const number = (key, label) => {
  const field = text(key, label);
  return {
    key,
    ask: async (...args) => {
      const value = await field.ask(...args);
      // Teks selain angka dikirim apa adanya agar ditolak validator server
      return value !== undefined && /^\d+$/.test(value) ? Number(value) : value;
    },
  };
};
const option = (key, label, values, required = false) => ({
  key,
  ask: (editing) => choose(label, values, { optional: editing || !required }),
});
const relation = (key, picker, required = false) => ({
  key,
  ask: (editing) => picker({ optional: editing || !required }),
});

const modules = {
  case: {
    title: 'Case Management',
    path: '/cases',
    label: (d) => `${d.caseId} - ${d.caseName}`,
    fields: [
      text('caseId', 'ID Kasus (misal CASE-001)', true),
      text('caseName', 'Nama Kasus', true),
      text('description', 'Deskripsi'),
      relation('investigatorId', pickInvestigator),
      option('priority', 'Prioritas', CASE_PRIORITIES),
      option('status', 'Status', CASE_STATUSES),
    ],
    filters: async () => ({
      search: await input('Cari nama kasus'),
      status: await choose('Status', CASE_STATUSES, { optional: true }),
      priority: await choose('Prioritas', CASE_PRIORITIES, { optional: true }),
    }),
  },
  evidence: {
    title: 'Evidence Management',
    path: '/evidence',
    label: (d) => `${d.evidenceId} - ${d.evidenceName}`,
    fields: [
      text('evidenceId', 'ID Bukti (misal EVD-001)', true),
      relation('caseId', pickCase, true),
      text('evidenceName', 'Nama Bukti', true),
      option('evidenceType', 'Jenis Bukti', EVIDENCE_TYPES, true),
      text('fileName', 'Nama File', true),
      number('fileSize', 'Ukuran file dalam byte'),
      text('hashValue', 'Hash SHA-256 (64 karakter)', true),
      relation('collectedBy', pickInvestigator, true),
      option('status', 'Status', EVIDENCE_STATUSES),
    ],
    filters: async () => ({
      search: await input('Cari nama bukti'),
      status: await choose('Status', EVIDENCE_STATUSES, { optional: true }),
      type: await choose('Jenis', EVIDENCE_TYPES, { optional: true }),
      caseId: await pickCase({ optional: true }),
    }),
  },
  investigator: {
    title: 'Investigator Management',
    path: '/investigators',
    label: (d) => `${d.investigatorId} - ${d.name}`,
    fields: [
      text('investigatorId', 'ID Investigator (misal INV-001)', true),
      text('name', 'Nama', true),
      text('email', 'Email', true),
      text('role', 'Role', true),
      text('department', 'Departemen', true),
      option('status', 'Status', INVESTIGATOR_STATUSES),
    ],
    filters: async () => ({
      status: await choose('Status', INVESTIGATOR_STATUSES, { optional: true }),
      role: await input('Role'),
    }),
  },
};

const fillForm = async (fields, editing = false, old = {}) => {
  const data = {};
  for (const field of fields) {
    const value = await field.ask(editing, old);
    if (value !== undefined) data[field.key] = value;
  }
  return data;
};

// ---------- Menu ----------
const runMenu = async (title, actions, exitLabel = 'Kembali') => {
  for (;;) {
    console.log(`\n=== ${title} ===`);
    actions.forEach(([label], i) => console.log(`${i + 1}. ${label}`));
    console.log(`0. ${exitLabel}`);

    const answer = await ask('Pilih menu: ');
    if (answer === '0') return;

    const action = actions[Number(answer) - 1];
    if (!action) {
      console.log('Menu tidak tersedia.');
      continue;
    }
    try {
      await action[1]();
    } catch (error) {
      console.log(error instanceof Cancelled ? '\nDibatalkan.' : `\nGagal: ${error.message}`);
    }
  }
};

const crudMenu = (name) => {
  const { title, path, label, fields, filters } = modules[name];
  const pick = async () => choose(title, await get(path), { toText: label });

  return runMenu(title, [
    ['Lihat semua', async () => show((await get(path)).map(view[name]))],
    ['Cari / filter', async () => show((await get(path + queryString(await filters()))).map(view[name]))],
    ['Lihat detail', async () => show([view[name](await get(`${path}/${(await pick())._id}`))])],
    [
      'Tambah',
      async () => {
        console.log('\nKetik "batal" pada isian teks untuk membatalkan.');
        await request('POST', path, await fillForm(fields));
        console.log('\nData berhasil ditambahkan.');
      },
    ],
    [
      'Ubah',
      async () => {
        const old = await pick();
        console.log('\nTekan Enter jika tidak ingin mengubah suatu isian.');
        const data = await fillForm(fields, true, old);
        if (Object.keys(data).length === 0) return console.log('\nTidak ada perubahan.');
        await request('PATCH', `${path}/${old._id}`, data);
        console.log('\nData berhasil diperbarui.');
      },
    ],
    [
      'Hapus',
      async () => {
        const item = await pick();
        if (!(await confirm(`Hapus ${label(item)}?`))) return console.log('\nDibatalkan.');
        await request('DELETE', `${path}/${item._id}`);
        console.log('\nData berhasil dihapus.');
      },
    ],
  ]);
};

const custodyMenu = () =>
  runMenu('Chain of Custody', [
    [
      'Tambah riwayat',
      async () => {
        const data = {
          evidenceId: await pickEvidence(),
          action: await choose('Aksi', CUSTODY_ACTIONS),
          performedBy: await pickInvestigator(),
          notes: await input('Catatan'),
        };
        await request('POST', '/custody', data);
        console.log('\nRiwayat berhasil dicatat.');
      },
    ],
    [
      'Lihat semua riwayat',
      async () => {
        const performedBy = await pickInvestigator({ optional: true });
        const sort = await choose('Urutan', ['Terbaru dulu', 'Terlama dulu'], { optional: true });
        const query = queryString({ performedBy, sort: sort === 'Terlama dulu' ? 'asc' : 'desc' });
        show((await get(`/custody${query}`)).map(view.custody));
      },
    ],
    [
      'Riwayat per barang bukti',
      async () => show((await get(`/custody/${await pickEvidence()}`)).map(view.custody)),
    ],
  ]);

const integrityMenu = () =>
  runMenu('Evidence Integrity', [
    [
      'Verifikasi hash',
      async () => {
        const evidenceId = await pickEvidence();
        const currentHash = await input('Hash SHA-256 saat ini', { required: true });
        const result = await request('POST', '/integrity/verify', { evidenceId, currentHash });
        console.log(`\nHasil verifikasi: ${result.verificationStatus.toUpperCase()}`);
      },
    ],
    ['Lihat semua pemeriksaan', async () => show((await get('/integrity')).map(view.integrity))],
    [
      'Riwayat per barang bukti',
      async () => show((await get(`/integrity/${await pickEvidence()}`)).map(view.integrity)),
    ],
  ]);

const dashboard = async () => {
  const [cases, evidence, investigators, custody, integrity] = await Promise.all(
    ['/cases', '/evidence', '/investigators', '/custody', '/integrity'].map(get)
  );
  console.log('\n=== Dashboard ===');
  console.log(`Total kasus          : ${cases.length}`);
  CASE_STATUSES.forEach((s) => console.log(`  - ${s.padEnd(17)}: ${cases.filter((c) => c.status === s).length}`));
  console.log(`Total barang bukti   : ${evidence.length}`);
  console.log(`Total investigator   : ${investigators.length}`);
  console.log(`Riwayat custody      : ${custody.length}`);
  console.log(`Pemeriksaan hash     : ${integrity.length}`);
  console.log(`  - Mismatch         : ${integrity.filter((i) => i.verificationStatus === 'Mismatch').length}`);
};

const main = async () => {
  try {
    await get('/health');
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }

  await runMenu('DIGITAL FORENSICS MANAGEMENT', [
    ['Case Management', () => crudMenu('case')],
    ['Evidence Management', () => crudMenu('evidence')],
    ['Investigator Management', () => crudMenu('investigator')],
    ['Chain of Custody', custodyMenu],
    ['Evidence Integrity', integrityMenu],
    ['Dashboard', dashboard],
  ], 'Keluar');

  console.log('\nSelesai.');
  rl.close();
};

main();
