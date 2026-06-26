import {
  db,
  doc,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  runTransaction,
  serverTimestamp,
  handleFirestoreError
} from "./firebase";
import { Account, SchoolSettings, Transaction, Student, ClassInfo, OperationType } from "./types";

// Seed Accounts
export async function seedAccountsIfEmpty() {
  const path = 'accounts';
  try {
    const snap = await getDocs(collection(db, path));
    if (!snap.empty) return;
    const defaults = [
      { username: 'kepsek', password: 'kepsek123', role: 'kepsek', kelas: '', nama: 'Kepala Sekolah', nip: '19750812 200312 1 002' },
      { username: 'guru1', password: 'guru1123', role: 'guru', kelas: 'kelas1', nama: 'Guru Kelas 1', nip: '19820415 200801 2 005' },
      { username: 'guru2', password: 'guru2123', role: 'guru', kelas: 'kelas2', nama: 'Guru Kelas 2', nip: '19850320 201002 1 003' },
      { username: 'guru3', password: 'guru3123', role: 'guru', kelas: 'kelas3', nama: 'Guru Kelas 3', nip: '19881102 201503 2 001' },
      { username: 'guru4', password: 'guru4123', role: 'guru', kelas: 'kelas4', nama: 'Guru Kelas 4', nip: '19900512 201801 1 004' },
      { username: 'guru5', password: 'guru5123', role: 'guru', kelas: 'kelas5', nama: 'Guru Kelas 5', nip: '19930724 202012 2 002' },
      { username: 'guru6', password: 'guru6123', role: 'guru', kelas: 'kelas6', nama: 'Guru Kelas 6', nip: '19951011 202203 1 001' },
    ];
    for (const akun of defaults) {
      await addDoc(collection(db, path), akun);
    }
    console.log("Accounts seeded successfully.");
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Seed Settings
export async function seedSettingsIfEmpty() {
  const path = 'settings/sekolah';
  try {
    const ref = doc(db, 'settings', 'sekolah');
    const snap = await getDoc(ref);
    if (snap.exists()) return;
    await setDoc(ref, {
      nama_kabupaten: 'PAMEKASAN',
      nama_sekolah: 'SD Negeri Bindang 2',
      alamat: 'Jl. Raya Bindang, Kec. Pasean, Kab. Pamekasan',
      email: 'sdnegeribindang2@gmail.com',
      logo_kabupaten: '',
      logo_sekolah: '',
      nama_kepsek: 'M. TOHA, S.Pd., M.Si.',
      nip_kepsek: '19750812 200312 1 002',
      updated_at: serverTimestamp()
    });
    console.log("Settings seeded successfully.");
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Login verification
export async function loginUser(username: string, passwordInput: string): Promise<Account | null> {
  const path = 'accounts';
  try {
    const q = query(collection(db, path), where('username', '==', username));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    
    let matchedAccount: Account | null = null;
    snap.forEach((doc) => {
      const data = doc.data();
      if (data.password === passwordInput) {
        matchedAccount = {
          id: doc.id,
          username: data.username,
          role: data.role,
          kelas: data.kelas || '',
          nama: data.nama,
          nip: data.nip || ''
        };
      }
    });
    return matchedAccount;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

// Get school settings
export async function getSchoolSettings(): Promise<SchoolSettings> {
  const path = 'settings/sekolah';
  try {
    const ref = doc(db, 'settings', 'sekolah');
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as SchoolSettings;
    }
    return {
      nama_kabupaten: 'PAMEKASAN',
      nama_sekolah: 'SD Negeri ...',
      alamat: 'Jl. ... Desa ..., Kec. ..., Kab. Pamekasan',
      email: 'sekolah@example.com',
      logo_kabupaten: '',
      logo_sekolah: '',
      nama_kepsek: 'M. TOHA, S.Pd., M.Si.',
      nip_kepsek: '19750812 200312 1 002'
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    throw error;
  }
}

// Save school settings
export async function saveSchoolSettings(settings: Partial<SchoolSettings>) {
  const path = 'settings/sekolah';
  try {
    const ref = doc(db, 'settings', 'sekolah');
    await updateDoc(ref, {
      ...settings,
      updated_at: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Get accounts list (Kepsek)
export async function getAccounts(): Promise<Account[]> {
  const path = 'accounts';
  try {
    const snap = await getDocs(collection(db, path));
    const accounts: Account[] = [];
    snap.forEach((doc) => {
      const data = doc.data();
      accounts.push({
        id: doc.id,
        username: data.username,
        password: data.password, // needed for Kepsek manage password
        role: data.role,
        kelas: data.kelas || '',
        nama: data.nama,
        nip: data.nip || ''
      });
    });
    return accounts;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    throw error;
  }
}

// Change account password
export async function changePassword(accountId: string, newPassword: string) {
  const path = `accounts/${accountId}`;
  try {
    const ref = doc(db, 'accounts', accountId);
    await updateDoc(ref, {
      password: newPassword
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Update account profile
export async function updateAccountProfile(accountId: string, nama: string, nip: string) {
  const path = `accounts/${accountId}`;
  try {
    const ref = doc(db, 'accounts', accountId);
    await updateDoc(ref, {
      nama: nama,
      nip: nip
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

// Get class info summary
export async function getClassInfo(kelasId: string): Promise<ClassInfo> {
  const path = `kas/${kelasId}/info/main`;
  try {
    const ref = doc(db, 'kas', kelasId, 'info', 'main');
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as ClassInfo;
    }
    // Try fallback to kas/{kelasId}
    const fallbackRef = doc(db, 'kas', kelasId);
    const fallbackSnap = await getDoc(fallbackRef);
    if (fallbackSnap.exists()) {
      const data = fallbackSnap.data();
      if (data.saldo !== undefined) {
        return data as ClassInfo;
      }
    }
    // Return empty if not exist
    return {
      saldo: 0,
      total_masuk: 0,
      total_keluar: 0
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    throw error;
  }
}

// Save or initialize Class Info (runs inside transaction usually)
export async function saveClassInfo(kelasId: string, info: ClassInfo) {
  try {
    const ref1 = doc(db, 'kas', kelasId, 'info', 'main');
    const ref2 = doc(db, 'kas', kelasId);
    await setDoc(ref1, {
      ...info,
      updated_at: serverTimestamp()
    }, { merge: true });
    await setDoc(ref2, {
      ...info,
      updated_at: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.error("Error saving class info:", err);
  }
}

// Add transaction with runTransaction (atomic update)
export async function addTransaction(kelasId: string, transData: Omit<Transaction, 'id' | 'created_at'>) {
  const path = `kas/${kelasId}/transaksi`;
  try {
    await runTransaction(db, async (transaction) => {
      // 1. Get info references
      const infoRefMain = doc(db, 'kas', kelasId, 'info', 'main');
      const infoRefDoc = doc(db, 'kas', kelasId);
      
      const infoSnap = await transaction.get(infoRefMain);
      let currentInfo: ClassInfo = { saldo: 0, total_masuk: 0, total_keluar: 0 };
      
      if (infoSnap.exists()) {
        currentInfo = infoSnap.data() as ClassInfo;
      } else {
        // Try fallback
        const fallbackSnap = await transaction.get(infoRefDoc);
        if (fallbackSnap.exists() && fallbackSnap.data().saldo !== undefined) {
          currentInfo = fallbackSnap.data() as ClassInfo;
        }
      }

      // 2. Compute new figures
      const jumlah = transData.jumlah;
      let newSaldo = currentInfo.saldo;
      let newTotalMasuk = currentInfo.total_masuk || 0;
      let newTotalKeluar = currentInfo.total_keluar || 0;

      if (transData.jenis === 'masuk') {
        newSaldo += jumlah;
        newTotalMasuk += jumlah;
      } else {
        newSaldo -= jumlah;
        newTotalKeluar += jumlah;
      }

      const updatedInfo = {
        saldo: newSaldo,
        total_masuk: newTotalMasuk,
        total_keluar: newTotalKeluar,
        updated_at: serverTimestamp()
      };

      // 3. Add the transaction doc reference
      const transColRef = collection(db, 'kas', kelasId, 'transaksi');
      const newTransRef = doc(transColRef); // Generate auto id

      transaction.set(newTransRef, {
        ...transData,
        created_at: serverTimestamp()
      });

      // 4. Update the summaries
      transaction.set(infoRefMain, updatedInfo, { merge: true });
      transaction.set(infoRefDoc, updatedInfo, { merge: true });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Get recent transactions (Guru Dashboard)
export async function getRecentTransactions(kelasId: string, limitCount: number = 10): Promise<Transaction[]> {
  const path = `kas/${kelasId}/transaksi`;
  try {
    const colRef = collection(db, 'kas', kelasId, 'transaksi');
    const q = query(colRef);
    const snap = await getDocs(q);
    const list: Transaction[] = [];
    snap.forEach((doc) => {
      const data = doc.data();
      list.push({
        id: doc.id,
        jenis: data.jenis,
        jumlah: data.jumlah,
        keterangan: data.keterangan,
        nama_pembayar: data.nama_pembayar || '',
        tanggal: data.tanggal,
        created_by: data.created_by,
        created_at: data.created_at
      });
    });
    // Sort in memory: newest first (tanggal desc, then created_at desc)
    list.sort((a, b) => {
      const dateA = a.tanggal || '';
      const dateB = b.tanggal || '';
      if (dateA !== dateB) {
        return dateB.localeCompare(dateA); // desc
      }
      const timeA = a.created_at?.seconds || 0;
      const timeB = b.created_at?.seconds || 0;
      return timeB - timeA; // desc
    });
    return list.slice(0, limitCount);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    throw error;
  }
}

// Get all transactions for specific class to build running balances
export async function getClassTransactions(kelasId: string): Promise<Transaction[]> {
  const path = `kas/${kelasId}/transaksi`;
  try {
    const colRef = collection(db, 'kas', kelasId, 'transaksi');
    const q = query(colRef);
    const snap = await getDocs(q);
    const list: Transaction[] = [];
    snap.forEach((doc) => {
      const data = doc.data();
      list.push({
        id: doc.id,
        jenis: data.jenis,
        jumlah: data.jumlah,
        keterangan: data.keterangan,
        nama_pembayar: data.nama_pembayar || '',
        tanggal: data.tanggal,
        created_by: data.created_by,
        created_at: data.created_at
      });
    });
    // Sort in memory: oldest first (tanggal asc, then created_at asc)
    list.sort((a, b) => {
      const dateA = a.tanggal || '';
      const dateB = b.tanggal || '';
      if (dateA !== dateB) {
        return dateA.localeCompare(dateB); // asc
      }
      const timeA = a.created_at?.seconds || 0;
      const timeB = b.created_at?.seconds || 0;
      return timeA - timeB; // asc
    });
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    throw error;
  }
}

// Delete a transaction atomically and recalculate class summary
export async function deleteTransaction(kelasId: string, transId: string) {
  const path = `kas/${kelasId}/transaksi/${transId}`;
  try {
    await runTransaction(db, async (transaction) => {
      // 1. Get transaction doc to see how much we should deduct
      const transRef = doc(db, 'kas', kelasId, 'transaksi', transId);
      const transSnap = await transaction.get(transRef);
      if (!transSnap.exists()) {
        throw new Error("Transaksi tidak ditemukan.");
      }
      const transData = transSnap.data();
      const { jenis, jumlah } = transData;

      // 2. Get info references
      const infoRefMain = doc(db, 'kas', kelasId, 'info', 'main');
      const infoRefDoc = doc(db, 'kas', kelasId);
      
      const infoSnap = await transaction.get(infoRefMain);
      let currentInfo: ClassInfo = { saldo: 0, total_masuk: 0, total_keluar: 0 };
      
      if (infoSnap.exists()) {
        currentInfo = infoSnap.data() as ClassInfo;
      } else {
        // Try fallback
        const fallbackSnap = await transaction.get(infoRefDoc);
        if (fallbackSnap.exists() && fallbackSnap.data().saldo !== undefined) {
          currentInfo = fallbackSnap.data() as ClassInfo;
        }
      }

      // 3. Compute new figures (reverse the previous transaction effect)
      let newSaldo = currentInfo.saldo;
      let newTotalMasuk = currentInfo.total_masuk || 0;
      let newTotalKeluar = currentInfo.total_keluar || 0;

      if (jenis === 'masuk') {
        newSaldo -= jumlah;
        newTotalMasuk -= jumlah;
      } else {
        newSaldo += jumlah;
        newTotalKeluar -= jumlah;
      }

      const updatedInfo = {
        saldo: Math.max(0, newSaldo),
        total_masuk: Math.max(0, newTotalMasuk),
        total_keluar: Math.max(0, newTotalKeluar),
        updated_at: serverTimestamp()
      };

      // 4. Delete the transaction document
      transaction.delete(transRef);

      // 5. Update the summaries
      transaction.set(infoRefMain, updatedInfo, { merge: true });
      transaction.set(infoRefDoc, updatedInfo, { merge: true });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    throw error;
  }
}

// Get student list for a class
export async function getStudents(kelasId: string): Promise<Student[]> {
  const path = `siswa/${kelasId}/daftar`;
  try {
    const colRef = collection(db, 'siswa', kelasId, 'daftar');
    const snap = await getDocs(colRef);
    const list: Student[] = [];
    snap.forEach((doc) => {
      const data = doc.data();
      list.push({
        id: doc.id,
        nama: data.nama,
        nisn: data.nisn,
        nis: data.nis || '',
        kelas: data.kelas || kelasId,
        added_by: data.added_by || '',
        status: data.status || 'aktif',
        catatan: data.catatan || ''
      });
    });
    // Alphabetical order
    list.sort((a, b) => a.nama.localeCompare(b.nama));
    return list;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    throw error;
  }
}

// Add student with NISN duplication validation (within class or global? prompt says: NISN (10 digit, cek duplikat))
// Let's check duplicates within this class or across all classes
export async function addStudent(kelasId: string, studentData: Omit<Student, 'id' | 'added_at'>, creatorUsername: string): Promise<{ success: boolean; error?: string }> {
  const path = `siswa/${kelasId}/daftar`;
  try {
    // 1. Verify NISN length
    if (studentData.nisn.length !== 10) {
      return { success: false, error: "NISN harus tepat 10 digit." };
    }

    // 2. Check duplicate NISN (global scan or class-based scan)
    // To be 100% sure we scan duplicates properly, we can check globally or at least in this class
    // Let's do a cross-class duplicate check by querying standard collections
    // Since we don't have a flat list of students but rather nested under `/siswa/{kelasId}/daftar`,
    // let's scan each class (kelas1 to kelas6) to check if NISN exists
    const classes = ['kelas1', 'kelas2', 'kelas3', 'kelas4', 'kelas5', 'kelas6'];
    for (const cId of classes) {
      const colRef = collection(db, 'siswa', cId, 'daftar');
      const q = query(colRef, where('nisn', '==', studentData.nisn));
      const snap = await getDocs(q);
      if (!snap.empty) {
        return { success: false, error: `Siswa dengan NISN ${studentData.nisn} sudah terdaftar di ${cId.toUpperCase().replace('KELAS', 'Kelas ')}.` };
      }
    }

    // 3. Add student
    const colRef = collection(db, 'siswa', kelasId, 'daftar');
    await addDoc(colRef, {
      ...studentData,
      added_by: creatorUsername,
      added_at: serverTimestamp()
    });

    return { success: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return { success: false, error: "Gagal menyimpan data siswa ke database." };
  }
}

// Update student profile
export async function updateStudent(kelasId: string, studentId: string, studentData: Partial<Student>): Promise<{ success: boolean; error?: string }> {
  const path = `siswa/${kelasId}/daftar/${studentId}`;
  try {
    // Check duplicate NISN if NISN is changed
    if (studentData.nisn) {
      if (studentData.nisn.length !== 10) {
        return { success: false, error: "NISN harus tepat 10 digit." };
      }

      const classes = ['kelas1', 'kelas2', 'kelas3', 'kelas4', 'kelas5', 'kelas6'];
      for (const cId of classes) {
        const colRef = collection(db, 'siswa', cId, 'daftar');
        const q = query(colRef, where('nisn', '==', studentData.nisn));
        const snap = await getDocs(q);
        let duplicate = false;
        snap.forEach((doc) => {
          if (doc.id !== studentId) {
            duplicate = true;
          }
        });
        if (duplicate) {
          return { success: false, error: `NISN ${studentData.nisn} sudah terdaftar di kelas lain.` };
        }
      }
    }

    const ref = doc(db, 'siswa', kelasId, 'daftar', studentId);
    await updateDoc(ref, studentData);
    return { success: true };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
    return { success: false, error: "Gagal memperbarui data siswa." };
  }
}

// Toggle student status (deactivate student)
export async function deactivateStudent(kelasId: string, studentId: string, newStatus: 'aktif' | 'nonaktif') {
  const path = `siswa/${kelasId}/daftar/${studentId}`;
  try {
    const ref = doc(db, 'siswa', kelasId, 'daftar', studentId);
    await updateDoc(ref, {
      status: newStatus
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// Get all class summaries for Kepsek
export async function getAllClassSummaries(): Promise<{ kelasId: string; label: string; saldo: number; masuk: number; keluar: number }[]> {
  const classes = [
    { id: 'kelas1', label: 'Kelas 1' },
    { id: 'kelas2', label: 'Kelas 2' },
    { id: 'kelas3', label: 'Kelas 3' },
    { id: 'kelas4', label: 'Kelas 4' },
    { id: 'kelas5', label: 'Kelas 5' },
    { id: 'kelas6', label: 'Kelas 6' }
  ];

  const list = [];
  for (const c of classes) {
    try {
      const info = await getClassInfo(c.id);
      list.push({
        kelasId: c.id,
        label: c.label,
        saldo: info.saldo || 0,
        masuk: info.total_masuk || 0,
        keluar: info.total_keluar || 0
      });
    } catch (err) {
      console.error(`Error loading info for ${c.id}:`, err);
      list.push({
        kelasId: c.id,
        label: c.label,
        saldo: 0,
        masuk: 0,
        keluar: 0
      });
    }
  }
  return list;
}
