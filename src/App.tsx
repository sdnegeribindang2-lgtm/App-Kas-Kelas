import React, { useState, useEffect } from "react";
import {
  LayoutDashboard, Receipt, History, Users, LogOut, KeyRound, Settings,
  GraduationCap, Building2, ChevronRight, X, Printer, ArrowUpRight, ArrowDownRight, FileText
} from "lucide-react";
import { testConnection } from "./firebase";
import { seedAccountsIfEmpty, seedSettingsIfEmpty, getSchoolSettings, getClassTransactions, getAccounts } from "./services";
import { Account, SchoolSettings, Transaction } from "./types";
import { ToastContainer, ToastMessage } from "./components/Toast";
import { LoginScreen } from "./components/LoginScreen";
import { KopSurat } from "./components/KopSurat";

// Import Role Specific Views
import { GuruDashboard, FormTambahTransaksi, RekapKasSiswa, SiswaManagement, formatRupiah } from "./components/GuruViews";
import { KepsekDashboard, RekapPeriode, KelolaPassword, PengaturanSekolah } from "./components/KepsekViews";

export default function App() {
  const [user, setUser] = useState<Account | null>(null);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [preselectedType, setPreselectedType] = useState<"masuk" | "keluar">("masuk");
  
  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isLoadingSettings, setIsLoadingSettings] = useState<boolean>(true);

  // Print engine states
  const [printContent, setPrintContent] = useState<React.ReactNode | null>(null);

  // Kepsek tap class to view recent transactions modal
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [selectedClassLabel, setSelectedClassLabel] = useState<string | null>(null);
  const [classDetailTrans, setClassDetailTrans] = useState<Transaction[]>([]);
  const [isLoadingClassDetail, setIsLoadingClassDetail] = useState<boolean>(false);

  // Seed & connection init
  useEffect(() => {
    const initApp = async () => {
      await testConnection();
      await seedAccountsIfEmpty();
      await seedSettingsIfEmpty();
      await loadSettings();
    };
    initApp();

    // Check sessionStorage
    const storedUsername = sessionStorage.getItem("username");
    const storedRole = sessionStorage.getItem("role");
    const storedKelas = sessionStorage.getItem("kelas");
    const storedNama = sessionStorage.getItem("nama");
    const storedId = sessionStorage.getItem("id");
    const storedNip = sessionStorage.getItem("nip") || "";

    if (storedUsername && storedRole && storedNama) {
      setUser({
        id: storedId || "",
        username: storedUsername,
        role: storedRole as "kepsek" | "guru",
        kelas: storedKelas || "",
        nama: storedNama,
        nip: storedNip
      });

      // Fetch fresh profile from database to reflect name updates immediately
      getAccounts().then((accounts) => {
        const currentAcc = accounts.find((a) => a.username === storedUsername);
        if (currentAcc) {
          setUser({
            id: currentAcc.id || "",
            username: currentAcc.username,
            role: currentAcc.role,
            kelas: currentAcc.kelas || "",
            nama: currentAcc.nama,
            nip: currentAcc.nip || ""
          });
          sessionStorage.setItem("nama", currentAcc.nama);
          sessionStorage.setItem("nip", currentAcc.nip || "");
        }
      }).catch((err) => {
        console.error("Failed to sync user profile on mount:", err);
      });
    }
  }, []);

  const loadSettings = async () => {
    try {
      const data = await getSchoolSettings();
      setSchoolSettings(data);
    } catch (err) {
      console.error("Error loading settings:", err);
    } finally {
      setIsLoadingSettings(false);
    }
  };

  // Toast Helper
  const addToast = (text: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now().toString() + "_" + Math.random().toString(36).substring(2, 11);
    setToasts((prev) => [...prev, { id, text, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Handle Login
  const handleLoginSuccess = (account: Account) => {
    sessionStorage.setItem("username", account.username);
    sessionStorage.setItem("role", account.role);
    sessionStorage.setItem("kelas", account.kelas);
    sessionStorage.setItem("nama", account.nama);
    sessionStorage.setItem("id", account.id || "");
    sessionStorage.setItem("nip", account.nip || "");
    setUser(account);
    setActiveTab("dashboard");
  };

  // Handle Logout
  const handleLogout = () => {
    sessionStorage.clear();
    setUser(null);
    addToast("Anda telah keluar dari sistem.", "info");
  };

  // Handle bottom navigation tab switching with optional transactional data preset
  const handleNavigate = (tabName: string, preSelectType?: "masuk" | "keluar") => {
    if (preSelectType) {
      setPreselectedType(preSelectType);
    }
    setActiveTab(tabName);
  };

  // Kepsek view details of a specific class
  const handleOpenClassDetail = async (kelasId: string, label: string) => {
    setSelectedClassId(kelasId);
    setSelectedClassLabel(label);
    setIsLoadingClassDetail(true);
    try {
      const list = await getClassTransactions(kelasId);
      // Sort newest first, take 10
      list.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
      setClassDetailTrans(list.slice(0, 10));
    } catch (err) {
      console.error(err);
      addToast("Gagal memuat rincian kas kelas.", "error");
    } finally {
      setIsLoadingClassDetail(false);
    }
  };

  // Print trigger
  useEffect(() => {
    if (printContent) {
      const timer = setTimeout(() => {
        window.print();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [printContent]);

  // Loading indicator on boots
  if (isLoadingSettings) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="flex flex-col items-center gap-3">
          <svg className="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm font-semibold text-gray-500">Menghubungkan ke database...</span>
        </div>
      </div>
    );
  }

  // Under print mode, we replace normal viewport completely to ensure beautiful rendering
  if (printContent) {
    return (
      <div className="bg-gray-100 min-h-screen pb-12 print:bg-white print:pb-0 print:min-h-0">
        {/* Print Preview Header Bar - Hidden when printing */}
        <div className="bg-white border-b border-gray-200 sticky top-0 px-4 py-3 shadow-sm flex items-center justify-between z-50 print:hidden">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
            <h2 className="text-xs font-black uppercase tracking-wider text-gray-800">
              Pratinjau Dokumen Cetak
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => window.print()}
              className="h-9 px-4 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
            >
              Cetak Sekarang
            </button>
            <button
              onClick={() => setPrintContent(null)}
              className="h-9 px-4 bg-gray-200 hover:bg-gray-300 active:bg-gray-400 text-gray-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              Kembali
            </button>
          </div>
        </div>

        {/* The document layout */}
        <div className="max-w-[800px] mx-auto bg-white p-6 md:p-10 md:my-6 md:rounded-3xl shadow-md border border-gray-200 print:shadow-none print:border-none print:p-0 print:m-0">
          {printContent}
        </div>
      </div>
    );
  }

  // Not Logged In View
  if (!user) {
    return (
      <>
        <ToastContainer toasts={toasts} onClose={removeToast} />
        <LoginScreen
          settings={schoolSettings || { nama_kabupaten: "PAMEKASAN", nama_sekolah: "SD Negeri ...", alamat: "", email: "", logo_kabupaten: "", logo_sekolah: "" }}
          onLoginSuccess={handleLoginSuccess}
          addToast={addToast}
        />
      </>
    );
  }

  /* ==========================================================================
     ROLE AND NAV DEFINITIONS
     ========================================================================== */
  const renderViewContent = () => {
    if (user.role === "guru") {
      switch (activeTab) {
        case "dashboard":
          return <GuruDashboard user={user} onNavigate={handleNavigate} addToast={addToast} />;
        case "transaksi":
          return (
            <FormTambahTransaksi
              user={user}
              initialType={preselectedType}
              onSuccess={() => handleNavigate("dashboard")}
              addToast={addToast}
            />
          );
        case "rekap":
          return <RekapKasSiswa user={user} addToast={addToast} />;
        case "siswa":
          return <SiswaManagement user={user} addToast={addToast} />;
        default:
          return <GuruDashboard user={user} onNavigate={handleNavigate} addToast={addToast} />;
      }
    } else {
      // Kepsek
      switch (activeTab) {
        case "dashboard":
          return <KepsekDashboard onSelectClassDetail={handleOpenClassDetail} addToast={addToast} />;
        case "rekap":
          return (
            <RekapPeriode
              settings={schoolSettings || { nama_kabupaten: "PAMEKASAN", nama_sekolah: "SD Negeri ...", alamat: "", email: "", logo_kabupaten: "", logo_sekolah: "" }}
              addToast={addToast}
              onPrintRequest={(node) => setPrintContent(node)}
            />
          );
        case "password":
          return <KelolaPassword addToast={addToast} />;
        case "pengaturan":
          return <PengaturanSekolah addToast={addToast} />;
        default:
          return <KepsekDashboard onSelectClassDetail={handleOpenClassDetail} addToast={addToast} />;
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col justify-between items-center relative">
      {/* Dynamic Toast Alerts */}
      <ToastContainer toasts={toasts} onClose={removeToast} />

      {/* Main Centered Responsive Container */}
      <div className="w-full max-w-[430px] md:max-w-5xl lg:max-w-6xl bg-[#F9FAFB] min-h-screen flex flex-col relative shadow-2xl border-x border-gray-100 pb-24 transition-all">
        {/* Top Header Panel */}
        <header className="bg-white px-5 py-4 border-b border-gray-100 sticky top-0 z-30 flex items-center justify-between no-print shadow-sm">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 overflow-hidden flex items-center justify-center">
              {schoolSettings?.logo_sekolah ? (
                <img src={schoolSettings.logo_sekolah} alt="logo" className="w-full h-full object-contain" />
              ) : (
                <GraduationCap className="w-6 h-6 stroke-[1.5]" />
              )}
            </div>
            <div>
              <h1 className="text-sm font-black text-gray-900 tracking-tight leading-none uppercase">
                {schoolSettings?.nama_sekolah || "SD Negeri ..."}
              </h1>
              <p className="text-[10px] text-gray-500 font-bold mt-1 tracking-wide">
                {user.role === "kepsek" ? "KEPALA SEKOLAH" : `GURU ${user.kelas.toUpperCase().replace("KELAS", "KELAS ")}`}
              </p>
            </div>
          </div>
          <div className="text-xs font-bold text-gray-800 bg-gray-50 px-3 py-1.5 rounded-lg border border-gray-100 max-w-[150px] md:max-w-[300px] truncate">
            {user.role === "kepsek" ? (schoolSettings?.nama_kepsek || user.nama) : user.nama}
          </div>
        </header>

        {/* Dynamic Display Panel */}
        <main className="flex-1 p-4 overflow-y-auto no-print">
          {renderViewContent()}
        </main>

        {/* Dynamic Bottom Navigation bar per Role */}
        <nav className="fixed bottom-0 w-full max-w-[430px] md:max-w-5xl lg:max-w-6xl h-18 bg-white/95 backdrop-blur-md border-t border-gray-100 flex items-center justify-around px-2 z-30 shadow-[0_-4px_16px_rgba(0,0,0,0.03)] no-print">
          {user.role === "guru" ? (
            <>
              {/* Guru Dashboard Tab */}
              <button
                onClick={() => handleNavigate("dashboard")}
                className={`flex flex-col items-center justify-center gap-1.5 flex-1 h-full cursor-pointer transition-all ${
                  activeTab === "dashboard" ? "text-blue-600 font-bold scale-105" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <LayoutDashboard className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] leading-none uppercase tracking-wide">Beranda</span>
              </button>

              {/* Guru Transaksi Tab */}
              <button
                onClick={() => handleNavigate("transaksi", "masuk")}
                className={`flex flex-col items-center justify-center gap-1.5 flex-1 h-full cursor-pointer transition-all ${
                  activeTab === "transaksi" ? "text-blue-600 font-bold scale-105" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <Receipt className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] leading-none uppercase tracking-wide">Catat</span>
              </button>

              {/* Guru Rekap Tab */}
              <button
                onClick={() => handleNavigate("rekap")}
                className={`flex flex-col items-center justify-center gap-1.5 flex-1 h-full cursor-pointer transition-all ${
                  activeTab === "rekap" ? "text-blue-600 font-bold scale-105" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <FileText className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] leading-none uppercase tracking-wide">Rekap Kas</span>
              </button>

              {/* Guru Siswa Tab */}
              <button
                onClick={() => handleNavigate("siswa")}
                className={`flex flex-col items-center justify-center gap-1.5 flex-1 h-full cursor-pointer transition-all ${
                  activeTab === "siswa" ? "text-blue-600 font-bold scale-105" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <Users className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] leading-none uppercase tracking-wide">Siswa</span>
              </button>
            </>
          ) : (
            <>
              {/* Kepsek Dashboard Tab */}
              <button
                onClick={() => handleNavigate("dashboard")}
                className={`flex flex-col items-center justify-center gap-1.5 flex-1 h-full cursor-pointer transition-all ${
                  activeTab === "dashboard" ? "text-blue-600 font-bold scale-105" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <LayoutDashboard className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] leading-none uppercase tracking-wide">Beranda</span>
              </button>

              {/* Kepsek Rekap Tab */}
              <button
                onClick={() => handleNavigate("rekap")}
                className={`flex flex-col items-center justify-center gap-1.5 flex-1 h-full cursor-pointer transition-all ${
                  activeTab === "rekap" ? "text-blue-600 font-bold scale-105" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <FileText className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] leading-none uppercase tracking-wide">Rekap</span>
              </button>

              {/* Kepsek Password Tab */}
              <button
                onClick={() => handleNavigate("password")}
                className={`flex flex-col items-center justify-center gap-1.5 flex-1 h-full cursor-pointer transition-all ${
                  activeTab === "password" ? "text-blue-600 font-bold scale-105" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <KeyRound className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] leading-none uppercase tracking-wide">Akses</span>
              </button>

              {/* Kepsek Pengaturan Tab */}
              <button
                onClick={() => handleNavigate("pengaturan")}
                className={`flex flex-col items-center justify-center gap-1.5 flex-1 h-full cursor-pointer transition-all ${
                  activeTab === "pengaturan" ? "text-blue-600 font-bold scale-105" : "text-gray-400 hover:text-gray-600"
                }`}
              >
                <Settings className="w-5 h-5 stroke-[2]" />
                <span className="text-[10px] leading-none uppercase tracking-wide">Sekolah</span>
              </button>
            </>
          )}

          {/* Universal Logout Tab */}
          <button
            onClick={handleLogout}
            className="flex flex-col items-center justify-center gap-1.5 flex-1 h-full cursor-pointer text-gray-400 hover:text-red-600 transition-all"
            title="Keluar dari sistem"
          >
            <LogOut className="w-5 h-5 stroke-[2]" />
            <span className="text-[10px] leading-none uppercase tracking-wide">Keluar</span>
          </button>
        </nav>
      </div>

      {/* Class Recent Transactions Drawer/Modal (Kepsek View Only) */}
      {selectedClassId && selectedClassLabel && (
        <div className="fixed inset-0 bg-black/40 z-40 flex items-end justify-center no-print">
          <div className="absolute inset-0" onClick={() => { setSelectedClassId(null); setSelectedClassLabel(null); }} />
          <div className="relative bg-white w-full max-w-[430px] rounded-t-3xl shadow-xl z-50 p-5 space-y-4 animate-slide-up pb-8 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider">
                  10 Transaksi Terakhir - {selectedClassLabel}
                </h3>
                <p className="text-[10px] text-blue-700 font-bold uppercase mt-1">
                  KAS INTERN MONITOR
                </p>
              </div>
              <button
                onClick={() => { setSelectedClassId(null); setSelectedClassLabel(null); }}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isLoadingClassDetail ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-14 bg-gray-200 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : classDetailTrans.length === 0 ? (
              <div className="text-center p-6 text-gray-400 text-xs">
                Belum ada rekaman transaksi untuk kelas ini.
              </div>
            ) : (
              <div className="space-y-2.5">
                {classDetailTrans.map((t) => (
                  <div
                    key={t.id}
                    className="p-3 rounded-xl border border-gray-100 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-gray-800 leading-snug">{t.keterangan}</p>
                      <p className="text-[10px] text-gray-500 mt-1">
                        {t.nama_pembayar ? `${t.nama_pembayar} • ` : ""}
                        {t.tanggal}
                      </p>
                    </div>
                    <span
                      className={`font-black shrink-0 ${
                        t.jenis === "masuk" ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {t.jenis === "masuk" ? "+" : "-"}
                      {formatRupiah(t.jumlah)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
