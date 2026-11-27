import 'dotenv/config';
import { createHash } from 'node:crypto';
import { closeDatabase, connectDatabase } from './config/database.js';
import Case from './models/Case.js';
import CustodyLog from './models/CustodyLog.js';
import Evidence from './models/Evidence.js';
import IntegrityCheck from './models/IntegrityCheck.js';
import Investigator from './models/Investigator.js';
import { verifyIntegrity } from './services/integrityService.js';

// Hash contoh dibuat dari teks, bukan dari file bukti asli.
const sampleHash = (content) => createHash('sha256').update(content).digest('hex');

async function seedDatabase() {
  try {
    await connectDatabase();

    const counts = await Promise.all(
      [Investigator, Case, Evidence, CustodyLog, IntegrityCheck].map((model) => model.countDocuments())
    );
    const existingCount = counts.reduce((sum, count) => sum + count, 0);

    if (existingCount > 0) {
      console.log(`Seed dibatalkan: database sudah berisi ${existingCount} dokumen.`);
      return;
    }

    const [andi, siti] = await Investigator.create([
      { investigatorId: 'INV-001', name: 'Andi Pratama', email: 'andi@dfems.test', role: 'Forensic Analyst', department: 'Digital Forensics Lab' },
      { investigatorId: 'INV-002', name: 'Siti Rahma', email: 'siti@dfems.test', role: 'Incident Responder', department: 'Cyber Security' }
    ]);

    const [leakCase, malwareCase] = await Case.create([
      { caseId: 'CASE-001', caseName: 'Kebocoran Data Server', description: 'Dugaan eksfiltrasi data dari server internal.', investigatorId: andi._id, priority: 'High', status: 'In Progress' },
      { caseId: 'CASE-002', caseName: 'Infeksi Malware Workstation', description: 'Workstation menjalankan proses mencurigakan.', investigatorId: siti._id }
    ]);

    const [diskImage, memoryDump] = await Evidence.create([
      { evidenceId: 'EVD-001', caseId: leakCase._id, evidenceName: 'Image Disk Server Utama', evidenceType: 'Disk Image', fileName: 'server-utama.E01', fileSize: 5368709120, hashValue: sampleHash('server-utama'), collectedBy: andi._id, status: 'Under Analysis' },
      { evidenceId: 'EVD-002', caseId: malwareCase._id, evidenceName: 'Dump Memori Workstation', evidenceType: 'Memory Dump', fileName: 'workstation.mem', fileSize: 8589934592, hashValue: sampleHash('workstation'), collectedBy: siti._id }
    ]);

    await CustodyLog.create({ evidenceId: diskImage._id, action: 'Evidence Collected', performedBy: andi._id, notes: 'Disita dari ruang server.' });
    await CustodyLog.create({ evidenceId: diskImage._id, action: 'Evidence Transferred', performedBy: siti._id, notes: 'Diserahkan ke laboratorium forensik.' });
    await CustodyLog.create({ evidenceId: memoryDump._id, action: 'Evidence Collected', performedBy: siti._id, notes: 'Diambil sebelum perangkat dimatikan.' });

    await verifyIntegrity({ evidenceId: diskImage._id, currentHash: diskImage.hashValue });

    console.log('✅ Data contoh berhasil ditambahkan: 2 investigator, 2 kasus, 2 barang bukti, 3 riwayat custody, 1 pemeriksaan integritas.');
  } catch (error) {
    console.error('❌ Seed gagal:', error.message);
    process.exitCode = 1;
  } finally {
    await closeDatabase();
  }
}

seedDatabase();
