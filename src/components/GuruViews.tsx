import React, { useState, useEffect } from "react";
import {
  LayoutDashboard, Receipt, History, Users, Plus, Minus, Search, Calendar,
  ChevronRight, ArrowUpRight, ArrowDownRight, Edit2, UserPlus, ToggleLeft, ToggleRight, X,
  Award, Trash2
} from "lucide-react";
import {
  getClassInfo, getRecentTransactions, addTransaction, getClassTransactions,
  getStudents, addStudent, updateStudent, deactivateStudent, deleteTransaction
} from "../services";
import { Account, Transaction, Student, ClassInfo } from "../types";

// Rupiah Formatter Utility
export const formatRupiah = (val: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0
  }).format(val);
};

// Indonesian Month List
export const monthsList = [
  { value: "01", label: "Januari" },
  { value: "02", label: "Februari" },
  { value: "03", label: "Maret" },
  { value: "04", label: "April" },
  { value: "05", label: "Mei" },
  { value: "06", label: "Juni" },
  { value: "07", label: "Juli" },
  { value: "08", label: "Agustus" },
  { value: "09", label: "September" },
  { value: "10", label: "Oktember" }, // Standard Indo: Oktober
  { value: "11", label: "November" },
  { value: "12", label: "Desember" }
];

/* ==========================================================================
   1. GURU DASHBOARD COMPONENT
   ========================================================================== */
interface GuruDashboardProps {
  user: Account;
  onNavigate: (tab: string, preSelectType?: "masuk" | "keluar") => void;
  addToast: (text: string, type: "success" | "error") => void;
}

export const GuruDashboard: React.FC<GuruDashboardProps> = ({ user, onNavigate, addToast }) => {
  const [classInfo, setClassInfo] = useState<ClassInfo | null>(null);
  const [recentTrans, setRecentTrans] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [transIdToDelete, setTransIdToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const info = await getClassInfo(user.kelas);
      setClassInfo(info);
      const list = await getRecentTransactions(user.kelas, 10);
      setRecentTrans(list);
    } catch (err) {
      console.error(err);
      addToast("Gagal memuat data dashboard.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const confirmDeleteTrans = async () => {
    if (!transIdToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTransaction(user.kelas, transIdToDelete);
      addToast("Transaksi berhasil dihapus dari sistem!", "success");
      setTransIdToDelete(null);
      loadData();
    } catch (err) {
      console.error(err);
      addToast("Gagal menghapus transaksi.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user.kelas]);

  if (isLoading) {
    return (
      <div className="space-y-4 animate-fade-in p-1">
        {/* Skeleton Saldo */}
        <div className="h-36 bg-gray-200 rounded-3xl animate-pulse" />
        {/* Skeleton Cards Mini */}
        <div className="grid grid-cols-2 gap-3">
          <div className="h-20 bg-gray-200 rounded-2xl animate-pulse" />
          <div className="h-20 bg-gray-200 rounded-2xl animate-pulse" />
        </div>
        {/* Skeleton Quick Actions */}
        <div className="grid grid-cols-2 gap-3">
          <div className="h-12 bg-gray-200 rounded-xl animate-pulse" />
          <div className="h-12 bg-gray-200 rounded-xl animate-pulse" />
        </div>
        {/* Skeleton List */}
        <div className="space-y-2 mt-4">
          <div className="h-5 w-28 bg-gray-200 rounded animate-pulse mb-3" />
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 animate-fade-in pb-8">
      {/* Saldo Besar (Green Theme - Bento Styled) */}
      <div className="bg-[#059669] rounded-3xl p-5 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-emerald-100 text-xs font-bold uppercase tracking-widest leading-none mb-1.5 opacity-80">
            SALDO KAS KELAS {user.kelas.toUpperCase().replace("KELAS", " ")}
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight">
            {formatRupiah(classInfo?.saldo || 0)}
          </h2>
          <div className="flex justify-between mt-4 text-[11px] font-semibold">
            <div className="bg-white/10 px-3.5 py-2 rounded-xl border border-white/10">
              <span>Masuk: </span>
              <span className="font-bold text-white">{formatRupiah(classInfo?.total_masuk || 0)}</span>
            </div>
            <div className="bg-white/10 px-3.5 py-2 rounded-xl border border-white/10">
              <span>Keluar: </span>
              <span className="font-bold text-emerald-100">{formatRupiah(classInfo?.total_keluar || 0)}</span>
            </div>
          </div>
        </div>
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      {/* Mini Cards (Total Masuk / Total Keluar) - Bento Style */}
      <div className="grid grid-cols-2 gap-3">
        {/* Pemasukan */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-green-600 bg-green-50 px-2.5 py-0.5 rounded-lg uppercase tracking-wide">
                Pemasukan
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-2.5 mb-0.5">Total Terkumpul</p>
            <p className="text-sm font-extrabold text-gray-800 tracking-tight">{formatRupiah(classInfo?.total_masuk || 0)}</p>
          </div>
        </div>

        {/* Pengeluaran */}
        <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold text-red-600 bg-red-50 px-2.5 py-0.5 rounded-lg uppercase tracking-wide">
                Pengeluaran
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
            </div>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mt-2.5 mb-0.5">Total Digunakan</p>
            <p className="text-sm font-extrabold text-gray-800 tracking-tight">{formatRupiah(classInfo?.total_keluar || 0)}</p>
          </div>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onNavigate("transaksi", "masuk")}
          className="h-12 bg-green-50 hover:bg-green-100 active:bg-green-200 text-green-700 font-bold text-xs uppercase tracking-wider rounded-xl transition-all border border-green-200/50 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Pemasukan
        </button>

        <button
          onClick={() => onNavigate("transaksi", "keluar")}
          className="h-12 bg-red-50 hover:bg-red-100 active:bg-red-200 text-red-700 font-bold text-xs uppercase tracking-wider rounded-xl transition-all border border-red-200/50 flex items-center justify-center gap-2 cursor-pointer shadow-sm"
        >
          <Minus className="w-4 h-4" />
          Pengeluaran
        </button>
      </div>

      {/* Recent Transactions (Bento Style Card Wrapper) */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-50">
          <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest">
            10 Transaksi Terakhir
          </h3>
          <button
            onClick={() => onNavigate("riwayat")}
            className="text-[10px] font-bold uppercase tracking-wide text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            Lihat Semua
          </button>
        </div>

        {recentTrans.length === 0 ? (
          <div className="p-6 text-center text-gray-400 text-xs font-semibold">
            Belum ada transaksi di kelas ini.
          </div>
        ) : (
          <div className="space-y-3">
            {recentTrans.map((t) => (
              <div
                key={t.id}
                className="flex items-center gap-3 border-b border-gray-50 last:border-0 pb-2.5 last:pb-0"
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    t.jenis === "masuk"
                      ? "bg-green-50 text-green-600"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {t.jenis === "masuk" ? (
                    <ArrowUpRight className="w-4.5 h-4.5 stroke-[2.5]" />
                  ) : (
                    <ArrowDownRight className="w-4.5 h-4.5 stroke-[2.5]" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <p className="text-xs font-bold text-gray-700 truncate">{t.keterangan}</p>
                    <p className="text-[9px] text-gray-400 font-semibold shrink-0 ml-2">{t.tanggal}</p>
                  </div>
                  <p className={`text-[11px] font-extrabold mt-0.5 ${t.jenis === "masuk" ? "text-green-600" : "text-red-600"}`}>
                    {t.jenis === "masuk" ? "+" : "-"} {formatRupiah(t.jumlah)}
                  </p>
                </div>
                {/* Delete button */}
                <button
                  onClick={() => setTransIdToDelete(t.id || "")}
                  className="p-1.5 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded-lg transition-all shrink-0 cursor-pointer"
                  title="Hapus Transaksi"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Custom Delete Confirmation Modal */}
      {transIdToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-scale-up text-center">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-800 mb-2">Hapus Transaksi</h3>
            <p className="text-xs text-gray-500 mb-6 leading-relaxed">
              Apakah Anda yakin ingin menghapus transaksi ini? Tindakan ini akan mengupdate saldo kas secara otomatis.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                disabled={isDeleting}
                onClick={() => setTransIdToDelete(null)}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                disabled={isDeleting}
                onClick={confirmDeleteTrans}
                className="px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   2. FORM ADD TRANSACTION COMPONENT
   ========================================================================== */
interface FormTambahTransaksiProps {
  user: Account;
  initialType?: "masuk" | "keluar";
  onSuccess: () => void;
  addToast: (text: string, type: "success" | "error") => void;
}

export const FormTambahTransaksi: React.FC<FormTambahTransaksiProps> = ({ user, initialType, onSuccess, addToast }) => {
  const [jenis, setJenis] = useState<"masuk" | "keluar">(initialType || "masuk");
  const [nominalStandar, setNominalStandar] = useState<string>(() => {
    return localStorage.getItem("nominal_kas_standar") || "5000";
  });
  const [isEditingStandar, setIsEditingStandar] = useState<boolean>(false);
  const [tempStandar, setTempStandar] = useState<string>(() => {
    return localStorage.getItem("nominal_kas_standar") || "5000";
  });
  const [jumlah, setJumlah] = useState<string>(() => {
    return localStorage.getItem("nominal_kas_standar") || "5000";
  });
  const [keterangan, setKeterangan] = useState<string>("");
  const [namaPembayar, setNamaPembayar] = useState<string>("");
  const [tanggal, setTanggal] = useState<string>(new Date().toISOString().split("T")[0]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [students, setStudents] = useState<Student[]>([]);

  useEffect(() => {
    if (user.kelas) {
      getStudents(user.kelas)
        .then(setStudents)
        .catch((err) => console.error("Error loading students for form:", err));
    }
  }, [user.kelas]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keterangan.trim()) {
      addToast("Keterangan transaksi harus diisi.", "error");
      return;
    }
    const numAmount = parseInt(jumlah.replace(/[^0-9]/g, ""), 10);
    if (isNaN(numAmount) || numAmount <= 0) {
      addToast("Jumlah nominal uang tidak valid.", "error");
      return;
    }
    if (!tanggal) {
      addToast("Silakan tentukan tanggal transaksi.", "error");
      return;
    }

    setIsLoading(true);
    try {
      await addTransaction(user.kelas, {
        jenis,
        jumlah: numAmount,
        keterangan: keterangan.trim(),
        nama_pembayar: namaPembayar.trim(),
        tanggal,
        created_by: user.username
      });
      addToast(`Transaksi ${jenis === "masuk" ? "Pemasukan" : "Pengeluaran"} sukses ditambahkan!`, "success");
      onSuccess();
    } catch (err) {
      console.error(err);
      addToast("Gagal menyimpan transaksi ke database.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-md p-5 animate-slide-up pb-8">
      <h2 className="text-lg font-black text-gray-800 uppercase tracking-wider mb-5">
        Catat Transaksi Baru
      </h2>

      {/* Jenis Selector (Toggle Tab) */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-gray-100 rounded-xl mb-5">
        <button
          type="button"
          onClick={() => setJenis("masuk")}
          className={`h-11 rounded-lg font-bold text-sm transition-all cursor-pointer ${
            jenis === "masuk"
              ? "bg-green-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Pemasukan (+)
        </button>
        <button
          type="button"
          onClick={() => setJenis("keluar")}
          className={`h-11 rounded-lg font-bold text-sm transition-all cursor-pointer ${
            jenis === "keluar"
              ? "bg-red-600 text-white shadow-sm"
              : "text-gray-600 hover:text-gray-900"
          }`}
        >
          Pengeluaran (-)
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nominal Jumlah */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
            Nominal Rupiah (Rp)
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 font-bold text-gray-400 text-sm">
              Rp
            </span>
            <input
              type="number"
              pattern="[0-9]*"
              inputMode="numeric"
              value={jumlah}
              onChange={(e) => setJumlah(e.target.value)}
              placeholder="0"
              className="w-full h-12 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm font-bold focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-none transition-all"
              required
            />
          </div>

          {/* Quick select / custom preset setting */}
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs">
            {nominalStandar && (
              <button
                type="button"
                onClick={() => setJumlah(nominalStandar)}
                className="px-2.5 py-1 rounded-lg border border-blue-200 bg-blue-50 text-blue-700 font-bold transition-all hover:bg-blue-100 flex items-center gap-1 cursor-pointer"
                title="Gunakan nominal kas standar"
              >
                🎯 Kas Standar ({parseInt(nominalStandar).toLocaleString('id-ID')})
              </button>
            )}

            <div className="inline-flex items-center gap-1.5 ml-auto">
              {isEditingStandar ? (
                <div className="flex items-center gap-1 border border-blue-300 rounded-lg p-0.5 bg-white">
                  <input
                    type="number"
                    value={tempStandar}
                    onChange={(e) => setTempStandar(e.target.value)}
                    className="w-16 h-6 px-1.5 text-xs font-bold text-gray-800 focus:outline-none bg-transparent"
                    placeholder="Standar"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.setItem("nominal_kas_standar", tempStandar);
                      setNominalStandar(tempStandar);
                      setJumlah(tempStandar);
                      setIsEditingStandar(false);
                      addToast("Nominal kas standar disimpan!", "success");
                    }}
                    className="px-2 py-0.5 bg-blue-600 text-white rounded font-bold hover:bg-blue-700 text-[10px] cursor-pointer"
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingStandar(false)}
                    className="px-1.5 py-0.5 text-gray-400 hover:text-gray-600 text-[10px] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setTempStandar(nominalStandar);
                    setIsEditingStandar(true);
                  }}
                  className="text-blue-600 hover:text-blue-800 font-bold underline text-[10px] uppercase tracking-wider cursor-pointer"
                >
                  Set Kas Standar
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Hubungkan ke Siswa (Only for Pemasukan) */}
        {jenis === "masuk" && students.length > 0 && (
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
              Siswa yang Membayar (Opsional)
            </label>
            <select
              value={namaPembayar}
              onChange={(e) => {
                const val = e.target.value;
                setNamaPembayar(val);
                if (val) {
                  setKeterangan(`Setor Kas - ${val}`);
                }
              }}
              className="w-full h-12 px-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all cursor-pointer"
            >
              <option value="">-- Pilih Nama Siswa --</option>
              {students
                .filter((s) => s.status === "aktif")
                .map((s) => (
                  <option key={s.id} value={s.nama}>
                    {s.nama} (NISN: {s.nisn})
                  </option>
                ))}
            </select>
          </div>
        )}

        {/* Keterangan */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
            Keterangan / Deskripsi
          </label>
          <input
            type="text"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            placeholder="Contoh: Pembayaran Kas Minggu 1, Beli Spidol, dll"
            className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-none transition-all"
            required
          />
        </div>

        {/* Tanggal */}
        <div>
          <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
            Tanggal Transaksi
          </label>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-none transition-all"
            required
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className={`w-full h-12 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer ${
            jenis === "masuk"
              ? "bg-green-600 hover:bg-green-700 active:bg-green-800"
              : "bg-red-600 hover:bg-red-700 active:bg-red-800"
          }`}
        >
          {isLoading ? "Menyimpan..." : "Simpan Transaksi"}
        </button>
      </form>
    </div>
  );
};

/* ==========================================================================
   3. REKAP KAS SISWA COMPONENT
   ========================================================================== */
interface RekapKasSiswaProps {
  user: Account;
  addToast: (text: string, type: "success" | "error") => void;
}

export const RekapKasSiswa: React.FC<RekapKasSiswaProps> = ({ user, addToast }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>( "");
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);
  const [transIdToDelete, setTransIdToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const sList = await getStudents(user.kelas);
      const tList = await getClassTransactions(user.kelas);
      setStudents(sList);
      setTransactions(tList);
    } catch (err) {
      console.error(err);
      addToast("Gagal memuat rekap kas siswa.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const confirmDeleteTrans = async () => {
    if (!transIdToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTransaction(user.kelas, transIdToDelete);
      addToast("Transaksi pembayaran berhasil dihapus!", "success");
      setTransIdToDelete(null);
      loadData();
    } catch (err) {
      console.error(err);
      addToast("Gagal menghapus transaksi.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user.kelas]);

  // Matches a student's name in transactions checking both nama_pembayar and keterangan (description)
  const getStudentTransactions = (studentName: string) => {
    const sName = studentName.toLowerCase().trim();
    const sWords = sName.split(/\s+/).filter((w) => w.length >= 2 && !["bin", "binti", "dan"].includes(w));

    return transactions.filter((t) => {
      if (t.jenis !== "masuk") return false;

      const pName = t.nama_pembayar ? t.nama_pembayar.toLowerCase().trim() : "";
      const desc = t.keterangan ? t.keterangan.toLowerCase().trim() : "";

      // 1. Direct exact or partial match with nama_pembayar
      if (pName && (pName === sName || pName.includes(sName) || sName.includes(pName))) {
        return true;
      }

      // 2. Direct exact or partial match with keterangan (e.g. description is "Kas - Ahmad")
      if (desc && (desc.includes(sName) || sName.includes(desc))) {
        return true;
      }

      // 3. Word-by-word intersection check (e.g. "Ahmad" matches "Ahmad Fauzi")
      if (sWords.length > 0) {
        const matchesWordsInDesc = sWords.some((sw) => desc.includes(sw));
        const matchesWordsInPName = pName && sWords.some((sw) => pName.includes(sw));
        if (matchesWordsInDesc || matchesWordsInPName) {
          return true;
        }
      }

      return false;
    });
  };

  const getStudentTotalPaid = (studentName: string) => {
    return getStudentTransactions(studentName).reduce((sum, t) => sum + t.jumlah, 0);
  };

  const activeStudents = students.filter((s) => s.status === "aktif");

  // Filtered list of students with their totals calculated
  const studentsWithTotals = students.map((s) => {
    const sTrans = getStudentTransactions(s.nama);
    const totalPaid = sTrans.reduce((sum, t) => sum + t.jumlah, 0);
    return {
      ...s,
      transactions: sTrans,
      totalPaid
    };
  });

  // Sort students alphabetically by name
  studentsWithTotals.sort((a, b) => a.nama.localeCompare(b.nama));

  const filteredStudents = studentsWithTotals.filter((s) =>
    s.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.nisn.includes(searchQuery) ||
    s.nis.includes(searchQuery)
  );

  // Stats calculation
  const totalCollectedFromStudents = studentsWithTotals.reduce((sum, s) => sum + s.totalPaid, 0);
  const totalStudentsCount = students.length;
  const averagePayment = totalStudentsCount > 0 ? Math.round(totalCollectedFromStudents / totalStudentsCount) : 0;

  // Highest payer student
  const highestPayer = studentsWithTotals.length > 0
    ? [...studentsWithTotals].sort((a, b) => b.totalPaid - a.totalPaid)[0]
    : null;

  return (
    <div className="space-y-4 animate-fade-in pb-8">
      {/* Search Input */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama siswa atau NISN..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
          />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Kas Terbayar</p>
          <p className="text-base font-black text-green-600 mt-2">{formatRupiah(totalCollectedFromStudents)}</p>
          <p className="text-[9px] font-semibold text-gray-500 mt-1">Dari total {totalStudentsCount} siswa</p>
        </div>
        <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col justify-between">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Rata-rata Setor</p>
          <p className="text-base font-black text-blue-600 mt-2">{formatRupiah(averagePayment)}</p>
          <p className="text-[9px] font-semibold text-gray-500 mt-1">Pembayaran per siswa</p>
        </div>
      </div>

      {highestPayer && highestPayer.totalPaid > 0 && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 p-4 rounded-3xl shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 stroke-[2]" />
          </div>
          <div>
            <p className="text-[9px] font-bold text-amber-700 uppercase tracking-wider leading-none">Setoran Tertinggi</p>
            <p className="text-xs font-bold text-gray-800 mt-1.5">{highestPayer.nama}</p>
            <p className="text-[10px] font-bold text-amber-600 mt-0.5">Total Setor: {formatRupiah(highestPayer.totalPaid)}</p>
          </div>
        </div>
      )}

      {/* Student List */}
      <div>
        <h3 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-2.5">
          Rekap Kas Siswa
        </h3>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center text-gray-400 text-xs font-semibold">
            Tidak ada data siswa ditemukan.
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredStudents.map((s) => {
              const isExpanded = expandedStudentId === s.id;
              return (
                <div
                  key={s.id}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-200"
                >
                  {/* Student Card Header */}
                  <div
                    onClick={() => setExpandedStudentId(isExpanded ? null : s.id || "")}
                    className="p-3.5 flex items-center justify-between gap-3 cursor-pointer hover:bg-gray-50 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                        s.status === "aktif" ? "bg-blue-50 text-blue-600" : "bg-gray-100 text-gray-400"
                      }`}>
                        {s.nama.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-800 leading-snug truncate">
                          {s.nama}
                        </p>
                        <p className="text-[10px] text-gray-500 font-mono leading-none mt-1">
                          NISN: {s.nisn} • {s.status === "aktif" ? "Aktif" : "Nonaktif"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 text-right">
                      <div>
                        <p className="text-xs font-black text-blue-600">
                          {formatRupiah(s.totalPaid)}
                        </p>
                        <p className="text-[9px] font-bold text-gray-400 leading-none mt-1">
                          {s.transactions.length}x Bayar
                        </p>
                      </div>
                      <ChevronRight className={`w-4 h-4 text-gray-400 transition-all duration-200 shrink-0 ${
                        isExpanded ? "rotate-90 text-gray-600" : ""
                      }`} />
                    </div>
                  </div>

                  {/* Expanded Transaction Details */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 bg-gray-50/50 p-3.5 space-y-2">
                      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">Riwayat Setoran</p>
                      {s.transactions.length === 0 ? (
                        <p className="text-[10px] text-gray-400 font-semibold italic">Siswa ini belum pernah membayar kas.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {s.transactions.map((t) => (
                            <div key={t.id} className="flex items-center justify-between text-[11px] bg-white p-2.5 rounded-xl border border-gray-100">
                              <div className="flex-1 min-w-0 pr-2">
                                <p className="font-bold text-gray-700">{t.keterangan}</p>
                                <p className="text-[9px] text-gray-400 font-mono mt-0.5">{t.tanggal}</p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0">
                                <span className="font-extrabold text-green-600">+{formatRupiah(t.jumlah)}</span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setTransIdToDelete(t.id || "");
                                  }}
                                  className="p-1 hover:bg-red-50 text-gray-400 hover:text-red-600 rounded transition-all cursor-pointer"
                                  title="Hapus Pembayaran"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Custom Delete Confirmation Modal */}
      {transIdToDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-sm w-full shadow-2xl animate-scale-up text-center">
            <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-gray-800 mb-2">Hapus Pembayaran</h3>
            <p className="text-xs text-gray-500 mb-6 leading-relaxed">
              Apakah Anda yakin ingin menghapus transaksi pembayaran ini? Tindakan ini akan mengupdate saldo kas dan rekap siswa secara otomatis.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                disabled={isDeleting}
                onClick={() => setTransIdToDelete(null)}
                className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Batal
              </button>
              <button
                disabled={isDeleting}
                onClick={confirmDeleteTrans}
                className="px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   4. SISWA MANAGEMENT COMPONENT
   ========================================================================== */
interface SiswaManagementProps {
  user: Account;
  addToast: (text: string, type: "success" | "error") => void;
}

export const SiswaManagement: React.FC<SiswaManagementProps> = ({ user, addToast }) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Form states for add / edit
  const [showModal, setShowModal] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [currentStudentId, setCurrentStudentId] = useState<string>("");

  const [inputNama, setInputNama] = useState<string>("");
  const [inputNisn, setInputNisn] = useState<string>("");
  const [inputNis, setInputNis] = useState<string>("");
  const [inputCatatan, setInputCatatan] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const loadStudents = async () => {
    setIsLoading(true);
    try {
      const list = await getStudents(user.kelas);
      setStudents(list);
    } catch (err) {
      console.error(err);
      addToast("Gagal memuat data siswa.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, [user.kelas]);

  // Client-side search and filtering
  useEffect(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) {
      setFilteredStudents(students);
    } else {
      setFilteredStudents(
        students.filter(
          (s) =>
            s.nama.toLowerCase().includes(q) ||
            s.nisn.includes(q) ||
            s.nis.includes(q)
        )
      );
    }
  }, [students, searchQuery]);

  const activeSiswaCount = students.filter((s) => s.status === "aktif").length;

  const handleOpenAdd = () => {
    setIsEditing(false);
    setCurrentStudentId("");
    setInputNama("");
    setInputNisn("");
    setInputNis("");
    setInputCatatan("");
    setShowModal(true);
  };

  const handleOpenEdit = (s: Student) => {
    setIsEditing(true);
    setCurrentStudentId(s.id || "");
    setInputNama(s.nama);
    setInputNisn(s.nisn);
    setInputNis(s.nis);
    setInputCatatan(s.catatan || "");
    setShowModal(true);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputNama.trim()) {
      addToast("Nama lengkap siswa wajib diisi.", "error");
      return;
    }
    if (inputNisn.length !== 10 || !/^[0-9]+$/.test(inputNisn)) {
      addToast("NISN harus tepat 10 digit angka.", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEditing) {
        // Edit
        const res = await updateStudent(user.kelas, currentStudentId, {
          nama: inputNama.trim(),
          nisn: inputNisn,
          nis: inputNis.trim(),
          catatan: inputCatatan.trim()
        });
        if (res.success) {
          addToast("Data siswa berhasil diperbarui!", "success");
          setShowModal(false);
          loadStudents();
        } else {
          addToast(res.error || "Gagal memperbarui data siswa.", "error");
        }
      } else {
        // Add new
        const res = await addStudent(
          user.kelas,
          {
            nama: inputNama.trim(),
            nisn: inputNisn,
            nis: inputNis.trim(),
            kelas: user.kelas,
            status: "aktif",
            catatan: inputCatatan.trim(),
            added_by: user.username
          },
          user.username
        );
        if (res.success) {
          addToast("Siswa baru berhasil terdaftar!", "success");
          setShowModal(false);
          loadStudents();
        } else {
          addToast(res.error || "Gagal menyimpan siswa.", "error");
        }
      }
    } catch (err) {
      console.error(err);
      addToast("Terjadi kesalahan pada database.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleStatus = async (s: Student) => {
    const nextStatus = s.status === "aktif" ? "nonaktif" : "aktif";
    try {
      await deactivateStudent(user.kelas, s.id || "", nextStatus);
      addToast(
        `Status ${s.nama} diubah menjadi ${nextStatus === "aktif" ? "Aktif" : "Nonaktif"}`,
        "success"
      );
      loadStudents();
    } catch (err) {
      console.error(err);
      addToast("Gagal mengubah status keaktifan siswa.", "error");
    }
  };

  return (
    <div className="space-y-4 animate-fade-in pb-8">
      {/* Search and Student Count Header */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h3 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider">
              Kapasitas Siswa Kelas
            </h3>
            <p className="text-md font-extrabold text-blue-700">
              {activeSiswaCount} Siswa Aktif
            </p>
          </div>
          <button
            onClick={handleOpenAdd}
            className="h-10 px-3 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-sm shadow-blue-500/10 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Tambah Siswa
          </button>
        </div>

        {/* Search Field */}
        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama atau NISN..."
            className="w-full h-11 pl-9 pr-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:ring-2 focus:ring-blue-500/15 focus:outline-none transition-all"
          />
        </div>
      </div>

      {/* Student List */}
      <div>
        <h3 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-2.5">
          Daftar Siswa Kelas
        </h3>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-14 bg-gray-200 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center text-gray-400 text-sm">
            {students.length === 0
              ? "Belum ada siswa di kelas ini. Silakan tambahkan siswa baru."
              : "Siswa yang dicari tidak ditemukan."}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredStudents.map((s) => (
              <div
                key={s.id}
                className={`bg-white p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  s.status === "aktif"
                    ? "border-gray-100 shadow-sm"
                    : "border-gray-200/50 bg-gray-50/50 opacity-60"
                }`}
              >
                <div className="min-w-0 flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl font-bold text-xs flex items-center justify-center shrink-0 ${
                      s.status === "aktif"
                        ? "bg-blue-50 text-blue-600"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {s.nama.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-gray-800 truncate leading-snug">
                      {s.nama}
                    </p>
                    <p className="text-[10px] text-gray-500 truncate leading-none mt-1">
                      NISN: {s.nisn}
                    </p>
                  </div>
                </div>

                {/* Edit and Status Controls */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={() => handleOpenEdit(s)}
                    className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700 transition-all cursor-pointer"
                    title="Ubah Profil Siswa"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => handleToggleStatus(s)}
                    className={`p-1.5 rounded-lg transition-all cursor-pointer ${
                      s.status === "aktif"
                        ? "text-blue-600 hover:bg-blue-50"
                        : "text-gray-400 hover:bg-gray-100"
                    }`}
                    title={s.status === "aktif" ? "Nonaktifkan Siswa" : "Aktifkan Siswa"}
                  >
                    {s.status === "aktif" ? (
                      <ToggleRight className="w-5 h-5" />
                    ) : (
                      <ToggleLeft className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Slide-Up Form Modal (Siswa Form) */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-40 flex items-end justify-center no-print">
          {/* Backdrop Click Dismiss */}
          <div className="absolute inset-0" onClick={() => setShowModal(false)} />
          
          <div className="relative bg-white w-full max-w-[430px] rounded-t-3xl shadow-xl z-50 p-5 space-y-4 animate-slide-up pb-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider">
                {isEditing ? "Ubah Profil Siswa" : "Daftarkan Siswa Baru"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-4">
              {/* Nama */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                  Nama Lengkap Siswa
                </label>
                <input
                  type="text"
                  value={inputNama}
                  onChange={(e) => setInputNama(e.target.value)}
                  placeholder="Masukkan nama lengkap siswa"
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
                  required
                />
              </div>

              {/* NISN */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                  NISN (10 Digit Angka)
                </label>
                <input
                  type="text"
                  maxLength={10}
                  value={inputNisn}
                  onChange={(e) => setInputNisn(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="Contoh: 0123456789"
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center cursor-pointer"
              >
                {isSubmitting ? "Memproses..." : "Simpan Data Siswa"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
