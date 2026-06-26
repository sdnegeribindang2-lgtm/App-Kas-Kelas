export interface Account {
  id?: string;
  username: string;
  password?: string;
  role: 'kepsek' | 'guru';
  kelas: string; // 'kelas1' ... 'kelas6', empty for kepsek
  nama: string;
  nip?: string;
}

export interface SchoolSettings {
  nama_kabupaten: string;
  nama_sekolah: string;
  alamat: string;
  email: string;
  logo_kabupaten: string; // base64 WebP
  logo_sekolah: string; // base64 WebP
  nama_kepsek?: string;
  nip_kepsek?: string;
  updated_at?: any;
}

export interface Transaction {
  id?: string;
  jenis: 'masuk' | 'keluar';
  jumlah: number;
  keterangan: string;
  nama_pembayar: string;
  tanggal: string; // YYYY-MM-DD
  created_by: string; // username
  created_at?: any;
}

export interface ClassInfo {
  saldo: number;
  total_masuk: number;
  total_keluar: number;
  updated_at?: any;
}

export interface Student {
  id?: string;
  nama: string;
  nisn: string; // 10 digit
  nis: string;
  kelas: string; // e.g. 'kelas1'
  added_by: string;
  added_at?: any;
  status: 'aktif' | 'nonaktif';
  catatan?: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
  }
}
