import React, { useState, useEffect } from "react";
import {
  LayoutDashboard, Calendar, KeyRound, Settings, FileText, Printer,
  Upload, Trash2, ArrowUpRight, ArrowDownRight, Edit3, X, ChevronRight, Eye
} from "lucide-react";
import {
  getSchoolSettings, saveSchoolSettings, getAccounts, changePassword,
  updateAccountProfile, getAllClassSummaries, getClassTransactions
} from "../services";
import { Account, SchoolSettings, Transaction } from "../types";
import { KopSurat, defaultKabLogo, defaultSekLogo } from "./KopSurat";
import { formatRupiah, monthsList } from "./GuruViews";

/* ==========================================================================
   1. KEPSEK DASHBOARD COMPONENT
   ========================================================================== */
interface KepsekDashboardProps {
  onSelectClassDetail: (kelasId: string, label: string) => void;
  addToast: (text: string, type: "success" | "error") => void;
}

export const KepsekDashboard: React.FC<KepsekDashboardProps> = ({ onSelectClassDetail, addToast }) => {
  const [classSummaries, setClassSummaries] = useState<{ kelasId: string; label: string; saldo: number; masuk: number; keluar: number }[]>([]);
  const [totalKas, setTotalKas] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const list = await getAllClassSummaries();
      setClassSummaries(list);
      
      const total = list.reduce((sum, item) => sum + item.saldo, 0);
      setTotalKas(total);
    } catch (err) {
      console.error(err);
      addToast("Gagal memuat ringkasan kas kelas.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Find max saldo for percentage calculation in Horizontal CSS Bar Chart
  const maxSaldoVal = Math.max(...classSummaries.map((c) => Math.max(0, c.saldo)), 1);

  if (isLoading) {
    return (
      <div className="space-y-4 animate-fade-in p-1">
        <div className="h-32 bg-gray-200 rounded-3xl animate-pulse" />
        <div className="h-5 w-40 bg-gray-200 rounded animate-pulse mb-3" />
        <div className="grid grid-cols-2 gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-28 bg-gray-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const totalMasuk = classSummaries.reduce((sum, item) => sum + item.masuk, 0);
  const totalKeluar = classSummaries.reduce((sum, item) => sum + item.keluar, 0);

  return (
    <div className="space-y-5 animate-fade-in pb-8">
      {/* Total Kas Besar (Blue Theme - Bento Styled) */}
      <div className="bg-[#1D4ED8] rounded-3xl p-5 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-blue-100 text-xs font-bold uppercase tracking-widest leading-none mb-1.5 opacity-80">
            TOTAL SALDO KAS SEKOLAH
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight">
            {formatRupiah(totalKas)}
          </h2>
          <div className="flex justify-between mt-4 text-[11px] font-semibold">
            <div className="bg-white/10 px-3.5 py-2 rounded-xl border border-white/10">
              <span>Masuk: </span>
              <span className="font-bold text-white">{formatRupiah(totalMasuk)}</span>
            </div>
            <div className="bg-white/10 px-3.5 py-2 rounded-xl border border-white/10">
              <span>Keluar: </span>
              <span className="font-bold text-red-200">{formatRupiah(totalKeluar)}</span>
            </div>
          </div>
        </div>
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
      </div>

      {/* 6 Class Cards Grid (Bento Style) */}
      <div>
        <h3 className="text-xs font-extrabold text-gray-400 uppercase tracking-widest mb-3">
          Saldo Kas Tiap Kelas
        </h3>

        <div className="grid grid-cols-2 gap-3">
          {classSummaries.map((c) => {
            const pct = maxSaldoVal > 0 ? Math.min(100, Math.max(2, (c.saldo / maxSaldoVal) * 100)) : 0;
            // Status dots based on threshold
            const dotColor = c.saldo > 500000 ? "bg-green-500" : c.saldo >= 0 ? "bg-orange-400" : "bg-red-500";
            const barColor = c.saldo > 500000 ? "bg-green-500" : c.saldo >= 0 ? "bg-orange-400" : "bg-red-500";

            return (
              <div
                key={c.kelasId}
                className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-start mb-2.5">
                    <span className="text-[10px] font-extrabold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-lg uppercase tracking-wide">
                      {c.label.toUpperCase().replace("KELAS", "KLS")}
                    </span>
                    <div className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                  </div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">Saldo Kelas</p>
                  <p className="text-md font-extrabold text-gray-800 tracking-tight">{formatRupiah(c.saldo)}</p>
                </div>

                <div className="mt-3">
                  {/* Sleek mini progress bar matching the Bento Design */}
                  <div className="w-full bg-gray-100 h-1 rounded-full overflow-hidden">
                    <div className={`${barColor} h-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-gray-50 flex items-center justify-between text-[9px] text-gray-400 font-bold leading-none">
                    <span className="text-green-600">+{formatRupiah(c.masuk)}</span>
                    <span className="text-red-500">-{formatRupiah(c.keluar)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   2. REKAP PER PERIODE COMPONENT (KEPSEK)
   ========================================================================== */
interface RekapPeriodeProps {
  settings: SchoolSettings;
  addToast: (text: string, type: "success" | "error") => void;
  onPrintRequest: (printContent: React.ReactNode) => void;
}

type PeriodType = "harian" | "mingguan" | "bulanan" | "tahunan";

export const RekapPeriode: React.FC<RekapPeriodeProps> = ({ settings, addToast, onPrintRequest }) => {
  const [period, setPeriod] = useState<PeriodType>("bulanan");
  const [harianDate, setHarianDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [mingguanDate, setMingguanDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [bulananMonth, setBulananMonth] = useState<string>(String(new Date().getMonth() + 1).padStart(2, "0"));
  const [bulananYear, setBulananYear] = useState<string>(new Date().getFullYear().toString());
  const [tahunanYear, setTahunanYear] = useState<string>(new Date().getFullYear().toString());

  // Consolidating states
  const [rekapRows, setRekapRows] = useState<{ kelasId: string; label: string; masuk: number; keluar: number; saldo: number }[]>([]);
  const [dailyTransactions, setDailyTransactions] = useState<{ classLabel: string; t: Transaction }[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [accounts, setAccounts] = useState<Account[]>([]);

  // Filter per kelas state
  const [selectedClassFilter, setSelectedClassFilter] = useState<string>("all");
  const [classPeriodTransactions, setClassPeriodTransactions] = useState<Transaction[]>([]);

  // Drilldown states
  const [selectedClassId, setSelectedClassId] = useState<string>("");
  const [selectedClassLabel, setSelectedClassLabel] = useState<string>("");
  const [drilldownTrans, setDrilldownTrans] = useState<Transaction[]>([]);
  const [showDrilldownModal, setShowDrilldownModal] = useState<boolean>(false);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const list = await getAccounts();
        setAccounts(list);
      } catch (err) {
        console.error("Gagal memuat akun:", err);
      }
    };
    fetchAccounts();
  }, []);

  const classes = [
    { id: "kelas1", label: "Kelas 1" },
    { id: "kelas2", label: "Kelas 2" },
    { id: "kelas3", label: "Kelas 3" },
    { id: "kelas4", label: "Kelas 4" },
    { id: "kelas5", label: "Kelas 5" },
    { id: "kelas6", label: "Kelas 6" }
  ];

  // Helper to compute Weekly Dates (Mon-Sun)
  const getWeeklyBoundaries = (dateStr: string) => {
    const d = new Date(dateStr);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Adjust for sunday
    const monday = new Date(d.setDate(diff));
    const sunday = new Date(d.setDate(diff + 6));
    
    const formatDate = (date: Date) => {
      return date.toISOString().split("T")[0];
    };
    return { start: formatDate(monday), end: formatDate(sunday) };
  };

  const loadPeriodData = async () => {
    setIsLoading(true);
    try {
      if (period === "harian") {
        // Harian -> Show exact transaction details for that day across all classes or selected class
        const list: { classLabel: string; t: Transaction }[] = [];
        for (const c of classes) {
          if (selectedClassFilter !== "all" && c.id !== selectedClassFilter) {
            continue;
          }
          const trans = await getClassTransactions(c.id);
          const filtered = trans.filter((t) => t.tanggal === harianDate);
          filtered.forEach((t) => {
            list.push({ classLabel: c.label, t });
          });
        }
        setDailyTransactions(list);
        setClassPeriodTransactions([]);
      } else {
        // Mingguan, Bulanan, Tahunan -> Class summary table
        let filterStart = "";
        let filterEnd = "";

        if (period === "mingguan") {
          const bounds = getWeeklyBoundaries(mingguanDate);
          filterStart = bounds.start;
          filterEnd = bounds.end;
        }

        const rows = [];
        let singleClassTrans: Transaction[] = [];

        for (const c of classes) {
          if (selectedClassFilter !== "all" && c.id !== selectedClassFilter) {
            continue;
          }

          const trans = await getClassTransactions(c.id);
          let sumMasuk = 0;
          let sumKeluar = 0;

          // Filter accordingly
          const filtered = trans.filter((t) => {
            if (period === "mingguan") {
              return t.tanggal >= filterStart && t.tanggal <= filterEnd;
            } else if (period === "bulanan") {
              const [y, m] = t.tanggal.split("-");
              return y === bulananYear && m === bulananMonth;
            } else {
              // tahunan
              const [y] = t.tanggal.split("-");
              return y === tahunanYear;
            }
          });

          filtered.forEach((t) => {
            if (t.jenis === "masuk") sumMasuk += t.jumlah;
            else sumKeluar += t.jumlah;
          });

          rows.push({
            kelasId: c.id,
            label: c.label,
            masuk: sumMasuk,
            keluar: sumKeluar,
            saldo: sumMasuk - sumKeluar
          });

          if (selectedClassFilter !== "all" && c.id === selectedClassFilter) {
            singleClassTrans = filtered;
          }
        }
        setRekapRows(rows);
        setClassPeriodTransactions(singleClassTrans);
      }
    } catch (err) {
      console.error(err);
      addToast("Gagal memuat rekap periode.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPeriodData();
  }, [period, harianDate, mingguanDate, bulananMonth, bulananYear, tahunanYear, selectedClassFilter]);

  const totalRecap = rekapRows.reduce(
    (sum, r) => {
      sum.masuk += r.masuk;
      sum.keluar += r.keluar;
      sum.saldo += r.saldo;
      return sum;
    },
    { masuk: 0, keluar: 0, saldo: 0 }
  );

  // Drilldown to show specific class transactions on click
  const handleRowClick = async (kelasId: string, label: string) => {
    setSelectedClassId(kelasId);
    setSelectedClassLabel(label);
    try {
      const trans = await getClassTransactions(kelasId);
      
      // Filter corresponding to current bounds
      const filtered = trans.filter((t) => {
        if (period === "mingguan") {
          const bounds = getWeeklyBoundaries(mingguanDate);
          return t.tanggal >= bounds.start && t.tanggal <= bounds.end;
        } else if (period === "bulanan") {
          const [y, m] = t.tanggal.split("-");
          return y === bulananYear && m === bulananMonth;
        } else if (period === "tahunan") {
          const [y] = t.tanggal.split("-");
          return y === tahunanYear;
        }
        return false;
      });

      setDrilldownTrans(filtered);
      setShowDrilldownModal(true);
    } catch (err) {
      console.error(err);
      addToast("Gagal memuat rincian transaksi kelas.", "error");
    }
  };

  // Get current period descriptive label
  const getPeriodLabel = () => {
    if (period === "harian") {
      return `Harian: ${harianDate}`;
    } else if (period === "mingguan") {
      const bounds = getWeeklyBoundaries(mingguanDate);
      return `Mingguan: ${bounds.start} s.d ${bounds.end}`;
    } else if (period === "bulanan") {
      const mLabel = monthsList.find((m) => m.value === bulananMonth)?.label;
      return `Bulanan: ${mLabel} ${bulananYear}`;
    } else {
      return `Tahunan: Tahun ${tahunanYear}`;
    }
  };

  // Printable Component Render Function
  const handlePrint = () => {
    const periodLabel = getPeriodLabel();
    const isSingleClass = selectedClassFilter !== "all";
    const singleClassLabel = classes.find((c) => c.id === selectedClassFilter)?.label || "";

    const teacherAcc = selectedClassFilter !== "all" ? accounts.find((a) => a.kelas === selectedClassFilter) : null;
    const teacherName = teacherAcc ? teacherAcc.nama : "";
    const teacherNip = teacherAcc ? teacherAcc.nip : "";

    const printNode = (
      <div className="print-area font-sans p-6 text-black bg-white">
        <KopSurat settings={settings} />
        
        <div className="text-center my-6">
          <h2 className="text-lg font-bold uppercase tracking-wide underline">
            {isSingleClass
              ? `LAPORAN PERTANGGUNGJAWABAN KAS ${singleClassLabel.toUpperCase()}`
              : "LAPORAN REKAPITULASI KAS KELAS SDN"
            }
          </h2>
          <p className="text-sm font-medium text-gray-700 mt-1 uppercase">
            PERIODE {periodLabel}
          </p>
        </div>

        {period === "harian" ? (
          <div>
            <table className="w-full border-collapse border border-black text-xs text-left">
              <thead>
                <tr className="bg-gray-100">
                  {!isSingleClass && <th className="border border-black p-2 font-bold">Kelas</th>}
                  <th className="border border-black p-2 font-bold">Keterangan</th>
                  <th className="border border-black p-2 font-bold">Pembayar/Catatan</th>
                  <th className="border border-black p-2 font-bold text-right">Pemasukan (+)</th>
                  <th className="border border-black p-2 font-bold text-right">Pengeluaran (-)</th>
                </tr>
              </thead>
              <tbody>
                {dailyTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={isSingleClass ? 4 : 5} className="border border-black p-4 text-center italic text-gray-500">
                      Tidak ada rekaman transaksi pada tanggal ini.
                    </td>
                  </tr>
                ) : (
                  dailyTransactions.map(({ classLabel, t }, idx) => (
                    <tr key={idx}>
                      {!isSingleClass && <td className="border border-black p-2 font-semibold">{classLabel}</td>}
                      <td className="border border-black p-2">{t.keterangan}</td>
                      <td className="border border-black p-2">{t.nama_pembayar || "-"}</td>
                      <td className="border border-black p-2 text-right font-semibold text-green-700">
                        {t.jenis === "masuk" ? formatRupiah(t.jumlah) : "-"}
                      </td>
                      <td className="border border-black p-2 text-right font-semibold text-red-700">
                        {t.jenis === "keluar" ? formatRupiah(t.jumlah) : "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div>
            {isSingleClass ? (
              <div className="space-y-6">
                {/* Summary Box */}
                <div className="border border-black p-4 rounded-lg bg-gray-50/50">
                  <h3 className="text-xs font-bold uppercase tracking-wide mb-2">Ringkasan Keuangan {singleClassLabel}</h3>
                  <div className="grid grid-cols-3 gap-4 text-xs font-medium text-gray-800">
                    <div>
                      <p className="text-gray-500 font-semibold uppercase text-[9px]">Total Pemasukan (+)</p>
                      <p className="text-sm font-extrabold text-green-700 mt-0.5">{formatRupiah(rekapRows[0]?.masuk || 0)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 font-semibold uppercase text-[9px]">Total Pengeluaran (-)</p>
                      <p className="text-sm font-extrabold text-red-700 mt-0.5">{formatRupiah(rekapRows[0]?.keluar || 0)}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 font-semibold uppercase text-[9px]">Saldo Kas Periode</p>
                      <p className="text-sm font-black text-blue-900 mt-0.5">{formatRupiah(rekapRows[0]?.saldo || 0)}</p>
                    </div>
                  </div>
                </div>

                {/* Detailed Transactions Table */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wide mb-2">Rincian Transaksi Masuk & Keluar</h4>
                  <table className="w-full border-collapse border border-black text-xs text-left">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="border border-black p-2 font-bold" style={{ width: "12%" }}>Tanggal</th>
                        <th className="border border-black p-2 font-bold" style={{ width: "45%" }}>Keterangan</th>
                        <th className="border border-black p-2 font-bold" style={{ width: "18%" }}>Pembayar/Catatan</th>
                        <th className="border border-black p-2 font-bold text-right" style={{ width: "12.5%" }}>Pemasukan (+)</th>
                        <th className="border border-black p-2 font-bold text-right" style={{ width: "12.5%" }}>Pengeluaran (-)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {classPeriodTransactions.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="border border-black p-4 text-center italic text-gray-500">
                            Tidak ada rekaman transaksi pada periode ini.
                          </td>
                        </tr>
                      ) : (
                        classPeriodTransactions.map((t) => (
                          <tr key={t.id}>
                            <td className="border border-black p-2 font-mono">{t.tanggal}</td>
                            <td className="border border-black p-2">{t.keterangan}</td>
                            <td className="border border-black p-2">{t.nama_pembayar || "-"}</td>
                            <td className="border border-black p-2 text-right font-semibold text-green-700">
                              {t.jenis === "masuk" ? formatRupiah(t.jumlah) : "-"}
                            </td>
                            <td className="border border-black p-2 text-right font-semibold text-red-700">
                              {t.jenis === "keluar" ? formatRupiah(t.jumlah) : "-"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : (
              <table className="w-full border-collapse border border-black text-xs text-left">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="border border-black p-2.5 font-bold">Daftar Kelas</th>
                    <th className="border border-black p-2.5 font-bold text-right">Total Masuk (+)</th>
                    <th className="border border-black p-2.5 font-bold text-right">Total Keluar (-)</th>
                    <th className="border border-black p-2.5 font-bold text-right">Saldo Periode</th>
                  </tr>
                </thead>
                <tbody>
                  {rekapRows.map((r) => (
                    <tr key={r.kelasId}>
                      <td className="border border-black p-2.5 font-bold">{r.label}</td>
                      <td className="border border-black p-2.5 text-right font-semibold text-green-700">{formatRupiah(r.masuk)}</td>
                      <td className="border border-black p-2.5 text-right font-semibold text-red-700">{formatRupiah(r.keluar)}</td>
                      <td className="border border-black p-2.5 text-right font-bold text-gray-900">{formatRupiah(r.saldo)}</td>
                    </tr>
                  ))}
                  {/* Total Row */}
                  <tr className="bg-gray-50 font-black">
                    <td className="border border-black p-2.5 uppercase font-bold text-left">TOTAL KESELURUHAN</td>
                    <td className="border border-black p-2.5 text-right text-green-700">{formatRupiah(totalRecap.masuk)}</td>
                    <td className="border border-black p-2.5 text-right text-red-700">{formatRupiah(totalRecap.keluar)}</td>
                    <td className="border border-black p-2.5 text-right text-blue-900">{formatRupiah(totalRecap.saldo)}</td>
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Print Signatures */}
        <div className="mt-14 flex justify-between items-start text-xs">
          {/* Left signature: Guru Kelas (only if a specific class is filtered) */}
          <div className="text-center w-[230px]">
            {isSingleClass ? (
              <>
                <p>Mengetahui/Menyetujui,</p>
                <p className="font-bold uppercase mt-1">Guru {singleClassLabel}</p>
                <div className="h-16" /> {/* Spacer for signature */}
                <p className="font-extrabold underline uppercase">
                  {teacherName ? teacherName : "( ......................................... )"}
                </p>
                <p className="text-[10px] text-gray-500 font-mono mt-1">
                  NIP. {teacherNip ? teacherNip : ".................................."}
                </p>
              </>
            ) : (
              <div />
            )}
          </div>

          {/* Right signature: Kepala Sekolah */}
          <div className="text-center w-[230px]">
            <p>Mengetahui,</p>
            <p className="font-bold uppercase mt-1">Kepala Sekolah</p>
            <div className="h-16" /> {/* Spacer for signature */}
            <p className="font-extrabold underline uppercase">
              {settings.nama_kepsek ? settings.nama_kepsek : "( ......................................... )"}
            </p>
            <p className="text-[10px] text-gray-500 font-mono mt-1">
              NIP. {settings.nip_kepsek ? settings.nip_kepsek : ".................................."}
            </p>
          </div>
        </div>
      </div>
    );
    
    // Call main print handler trigger
    onPrintRequest(printNode);
  };

  const years = [
    { value: "2025", label: "2025" },
    { value: "2026", label: "2026" },
    { value: "2027", label: "2027" }
  ];

  return (
    <div className="space-y-4 animate-fade-in pb-8">
      {/* Interval Navigator (Tabs) */}
      <div className="grid grid-cols-4 gap-1 p-1 bg-gray-100 rounded-xl">
        {["harian", "mingguan", "bulanan", "tahunan"].map((t) => (
          <button
            key={t}
            onClick={() => setPeriod(t as PeriodType)}
            className={`h-9 rounded-lg font-bold text-[10px] uppercase transition-all cursor-pointer ${
              period === t
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Dynamic Date Pickers */}
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm space-y-3">
        <h3 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider leading-none">
          Konfigurasi Batas Filter
        </h3>

        {period === "harian" && (
          <div>
            <input
              type="date"
              value={harianDate}
              onChange={(e) => setHarianDate(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold focus:bg-white focus:outline-none cursor-pointer"
            />
          </div>
        )}

        {period === "mingguan" && (
          <div className="space-y-2">
            <input
              type="date"
              value={mingguanDate}
              onChange={(e) => setMingguanDate(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-gray-200 bg-gray-50 text-xs font-bold focus:bg-white focus:outline-none cursor-pointer"
            />
            {/* Show bounds text */}
            <div className="text-[10px] text-gray-500 font-semibold px-1 text-center bg-gray-50 py-1 rounded-md border border-gray-100">
              Rentang Pekan: {getWeeklyBoundaries(mingguanDate).start} s.d {getWeeklyBoundaries(mingguanDate).end}
            </div>
          </div>
        )}

        {period === "bulanan" && (
          <div className="grid grid-cols-2 gap-3">
            <select
              value={bulananMonth}
              onChange={(e) => setBulananMonth(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none cursor-pointer"
            >
              {monthsList.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <select
              value={bulananYear}
              onChange={(e) => setBulananYear(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none cursor-pointer"
            >
              {years.map((y) => (
                <option key={y.value} value={y.value}>
                  {y.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {period === "tahunan" && (
          <div>
            <select
              value={tahunanYear}
              onChange={(e) => setTahunanYear(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none cursor-pointer"
            >
              {years.map((y) => (
                <option key={y.value} value={y.value}>
                  {y.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Filter per kelas */}
        <div className="pt-2 border-t border-gray-100/80">
          <label className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-1">
            Filter Cetak per Kelas
          </label>
          <select
            value={selectedClassFilter}
            onChange={(e) => setSelectedClassFilter(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none cursor-pointer"
          >
            <option value="all">Semua Kelas (Kombinasi)</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Print Button Indicator */}
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-extrabold text-gray-500 uppercase tracking-wider">
          {getPeriodLabel()}
        </span>
        <button
          onClick={handlePrint}
          className="h-10 px-4 bg-gray-800 hover:bg-gray-900 active:bg-black text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer transition-all"
        >
          <Printer className="w-4 h-4" />
          Cetak Rekap
        </button>
      </div>

      {/* Data Output Frame */}
      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-14 bg-gray-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : period === "harian" ? (
        /* Harian List */
        <div className="space-y-2.5">
          {dailyTransactions.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center text-gray-400 text-sm">
              Tidak ada catatan transaksi hari ini.
            </div>
          ) : (
            dailyTransactions.map(({ classLabel, t }, idx) => (
              <div
                key={idx}
                className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-3"
              >
                <div>
                  <span className="text-[9px] font-extrabold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full uppercase">
                    {classLabel}
                  </span>
                  <p className="text-sm font-bold text-gray-800 leading-snug mt-1">{t.keterangan}</p>
                  <p className="text-[10px] text-gray-500 truncate leading-none mt-1">
                    {t.nama_pembayar ? `${t.nama_pembayar} • ` : ""}
                    {t.tanggal}
                  </p>
                </div>
                <div
                  className={`text-sm font-extrabold text-right shrink-0 ${
                    t.jenis === "masuk" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {t.jenis === "masuk" ? "+" : "-"}
                  {formatRupiah(t.jumlah)}
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* Mingguan, Bulanan, Tahunan Tables */
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-gray-50 text-gray-500 border-b border-gray-100">
                  <th className="p-3.5 font-bold uppercase tracking-wider text-left">Kelas</th>
                  <th className="p-3.5 font-bold uppercase tracking-wider text-right">Masuk</th>
                  <th className="p-3.5 font-bold uppercase tracking-wider text-right">Keluar</th>
                  <th className="p-3.5 font-bold uppercase tracking-wider text-right">Saldo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50 font-medium text-gray-700">
                {rekapRows.map((r) => (
                  <tr
                    key={r.kelasId}
                    onClick={() => handleRowClick(r.kelasId, r.label)}
                    className="hover:bg-blue-50/20 active:bg-blue-50/40 cursor-pointer transition-all"
                  >
                    <td className="p-3.5 font-bold text-blue-800 flex items-center gap-1">
                      {r.label}
                      <Eye className="w-3.5 h-3.5 text-blue-500/40" />
                    </td>
                    <td className="p-3.5 text-right font-bold text-green-600">+{formatRupiah(r.masuk)}</td>
                    <td className="p-3.5 text-right font-bold text-red-600">-{formatRupiah(r.keluar)}</td>
                    <td className="p-3.5 text-right font-black text-gray-900">{formatRupiah(r.saldo)}</td>
                  </tr>
                ))}
                {/* Sum Total Row */}
                <tr className="bg-gray-50/50 font-bold border-t border-gray-100 text-gray-900">
                  <td className="p-3.5 uppercase font-black text-left">TOTAL</td>
                  <td className="p-3.5 text-right font-black text-green-600">+{formatRupiah(totalRecap.masuk)}</td>
                  <td className="p-3.5 text-right font-black text-red-600">-{formatRupiah(totalRecap.keluar)}</td>
                  <td className="p-3.5 text-right font-black text-blue-700">{formatRupiah(totalRecap.saldo)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* On screen single class transactions table */}
      {selectedClassFilter !== "all" && period !== "harian" && (
        <div className="bg-white rounded-3xl p-4 border border-gray-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-gray-50 pb-2">
            <h3 className="text-xs font-black text-gray-800 uppercase tracking-wider">
              Rincian Transaksi {classes.find((c) => c.id === selectedClassFilter)?.label}
            </h3>
            <span className="text-[9px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full uppercase">
              {getPeriodLabel()}
            </span>
          </div>
          <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
            {classPeriodTransactions.length === 0 ? (
              <p className="text-center text-gray-400 text-xs py-6 font-semibold">
                Tidak ada rekaman transaksi pada periode ini.
              </p>
            ) : (
              classPeriodTransactions.map((t) => (
                <div key={t.id} className="flex justify-between items-center p-3 rounded-xl bg-gray-50 border border-gray-100 hover:bg-gray-100/50 transition-all text-xs">
                  <div>
                    <p className="font-bold text-gray-700 leading-snug">{t.keterangan}</p>
                    <p className="text-[10px] text-gray-400 font-medium mt-1">
                      {t.tanggal} {t.nama_pembayar ? `• ${t.nama_pembayar}` : ""}
                    </p>
                  </div>
                  <span className={`font-black shrink-0 ${t.jenis === "masuk" ? "text-green-600" : "text-red-500"}`}>
                    {t.jenis === "masuk" ? "+" : "-"} {formatRupiah(t.jumlah)}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Drilldown Modal */}
      {showDrilldownModal && (
        <div className="fixed inset-0 bg-black/40 z-40 flex items-end justify-center no-print">
          <div className="absolute inset-0" onClick={() => setShowDrilldownModal(false)} />
          <div className="relative bg-white w-full max-w-[430px] rounded-t-3xl shadow-xl z-50 p-5 space-y-4 animate-slide-up pb-8 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider">
                  Rincian Transaksi {selectedClassLabel}
                </h3>
                <p className="text-[10px] text-gray-500 font-bold mt-1 uppercase">
                  {getPeriodLabel()}
                </p>
              </div>
              <button
                onClick={() => setShowDrilldownModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {drilldownTrans.length === 0 ? (
              <div className="text-center p-6 text-gray-400 text-xs">
                Tidak ada data rincian transaksi di rentang periode terpilih.
              </div>
            ) : (
              <div className="space-y-2.5">
                {drilldownTrans.map((t) => (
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
};

/* ==========================================================================
   3. KELOLA PASSWORD COMPONENT
   ========================================================================== */
interface KelolaPasswordProps {
  addToast: (text: string, type: "success" | "error") => void;
}

export const KelolaPassword: React.FC<KelolaPasswordProps> = ({ addToast }) => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Modal and profile form states
  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [nama, setNama] = useState<string>("");
  const [nip, setNip] = useState<string>("");
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const loadAccounts = async () => {
    setIsLoading(true);
    try {
      const list = await getAccounts();
      // Keep only unique accounts by username
      const unique: Account[] = [];
      const seenUsernames = new Set<string>();
      for (const acc of list) {
        if (!seenUsernames.has(acc.username)) {
          seenUsernames.add(acc.username);
          unique.push(acc);
        }
      }
      
      // Sort accounts sequentially: Kepala Sekolah, then Guru Kelas 1 to 6
      const order = ["kepsek", "guru1", "guru2", "guru3", "guru4", "guru5", "guru6"];
      unique.sort((a, b) => {
        const idxA = order.indexOf(a.username);
        const idxB = order.indexOf(b.username);
        const valA = idxA === -1 ? 999 : idxA;
        const valB = idxB === -1 ? 999 : idxB;
        return valA - valB;
      });

      setAccounts(unique);
    } catch (err) {
      console.error(err);
      addToast("Gagal memuat daftar akun sekolah.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, []);

  const handleOpenModal = (acc: Account) => {
    setSelectedAccount(acc);
    setNama(acc.nama || "");
    setNip(acc.nip || "");
    setNewPassword("");
    setConfirmPassword("");
    setShowModal(true);
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAccount) return;
    if (!nama.trim()) {
      addToast("Nama pengguna wajib diisi.", "error");
      return;
    }
    if (newPassword && newPassword.length < 6) {
      addToast("Password minimal harus memiliki 6 karakter jika ingin diubah.", "error");
      return;
    }
    if (newPassword && newPassword !== confirmPassword) {
      addToast("Konfirmasi password baru tidak cocok.", "error");
      return;
    }

    setIsSaving(true);
    try {
      // 1. Update Profile (Name & NIP)
      await updateAccountProfile(selectedAccount.id || "", nama.trim(), nip.trim());

      // 2. If password provided, update password
      if (newPassword) {
        await changePassword(selectedAccount.id || "", newPassword);
      }

      addToast(`Akses & identitas untuk ${nama} berhasil diperbarui!`, "success");
      setShowModal(false);
      loadAccounts();
    } catch (err) {
      console.error(err);
      addToast("Gagal memperbarui data akses akun.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-in pb-8">
      <div className="bg-white p-4 rounded-3xl border border-gray-100 shadow-sm">
        <h2 className="text-sm font-extrabold text-gray-800 uppercase tracking-wider leading-none">
          Kelola Profil & Akses Akun
        </h2>
        <p className="text-[10px] text-gray-500 font-semibold mt-1.5 leading-relaxed">
          Ubah nama, NIP, serta password default untuk Kepala Sekolah dan Guru Kelas SDN yang digunakan pada dokumen laporan.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-2xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {accounts.map((acc) => (
            <div
              key={acc.id}
              className="bg-white p-3.5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full">
                  {acc.role === "kepsek" ? "Kepsek" : acc.kelas.toUpperCase().replace("KELAS", "Kelas ")}
                </span>
                <p className="text-sm font-bold text-gray-800 leading-snug mt-1.5">{acc.nama}</p>
                {acc.nip ? (
                  <p className="text-[10px] text-gray-500 font-mono mt-1">
                    NIP. {acc.nip}
                  </p>
                ) : (
                  acc.role !== "kepsek" && (
                    <p className="text-[10px] text-red-400 font-semibold italic mt-1">
                      NIP Belum Diatur
                    </p>
                  )
                )}
                <p className="text-[9px] text-gray-400 font-mono leading-none mt-1">
                  ID: {acc.username}
                </p>
              </div>

              <button
                onClick={() => handleOpenModal(acc)}
                className="h-9 px-3.5 bg-gray-50 hover:bg-gray-100 text-gray-700 hover:text-gray-900 border border-gray-200 text-xs font-bold rounded-lg transition-all flex items-center gap-1 shrink-0 cursor-pointer"
              >
                <KeyRound className="w-3.5 h-3.5" />
                Edit Akses
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Profile & Access Modal */}
      {showModal && selectedAccount && (
        <div className="fixed inset-0 bg-black/40 z-40 flex items-end justify-center no-print">
          <div className="absolute inset-0" onClick={() => setShowModal(false)} />
          <div className="relative bg-white w-full max-w-[430px] rounded-t-3xl shadow-xl z-50 p-5 space-y-4 animate-slide-up pb-8">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h3 className="text-sm font-black text-gray-800 uppercase tracking-wider">
                  Edit Profil & Akses
                </h3>
                <p className="text-[10px] text-blue-700 font-bold mt-1 uppercase">
                  AKUN: {selectedAccount.username}
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              {/* Nama Guru / Kepsek */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                  Nama Lengkap & Gelar
                </label>
                <input
                  type="text"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Budi, S.Pd."
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
                  required
                />
              </div>

              {/* NIP */}
              {selectedAccount.role !== "kepsek" && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                    Nomor Induk Pegawai (NIP)
                  </label>
                  <input
                    type="text"
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    placeholder="Contoh: 19820415 200801 2 005"
                    className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
                  />
                </div>
              )}

              {/* Password Baru (Opsional) */}
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                  Sandi / Password Baru (Opsional)
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Kosongkan jika tidak ingin diubah"
                  className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
                />
              </div>

              {/* Konfirmasi Password Baru */}
              {newPassword && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
                    Ulangi Password Baru
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Masukkan kembali password baru"
                    className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={isSaving}
                className="w-full h-12 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center cursor-pointer font-bold text-xs"
              >
                {isSaving ? "Menyimpan Perubahan..." : "Simpan Perubahan Akses"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

/* ==========================================================================
   4. PENGATURAN SEKOLAH COMPONENT (KEPSEK ONLY)
   ========================================================================== */
interface PengaturanSekolahProps {
  addToast: (text: string, type: "success" | "error") => void;
}

export const PengaturanSekolah: React.FC<PengaturanSekolahProps> = ({ addToast }) => {
  const [settings, setSettings] = useState<SchoolSettings | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Form states
  const [kabupaten, setKabupaten] = useState<string>("");
  const [sekolah, setSekolah] = useState<string>("");
  const [alamat, setAlamat] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [logoKabupaten, setLogoKabupaten] = useState<string>("");
  const [logoSekolah, setLogoSekolah] = useState<string>("");
  const [namaKepsek, setNamaKepsek] = useState<string>("");
  const [nipKepsek, setNipKepsek] = useState<string>("");

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const data = await getSchoolSettings();
      setSettings(data);
      setKabupaten(data.nama_kabupaten);
      setSekolah(data.nama_sekolah);
      setAlamat(data.alamat);
      setEmail(data.email);
      setLogoKabupaten(data.logo_kabupaten || "");
      setLogoSekolah(data.logo_sekolah || "");
      setNamaKepsek(data.nama_kepsek || "");
      setNipKepsek(data.nip_kepsek || "");
    } catch (err) {
      console.error(err);
      addToast("Gagal memuat pengaturan sekolah.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  // WebP compression script exactly as requested in prompt
  const toWebPBase64 = async (file: File, maxSize = 200): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const ratio  = Math.min(maxSize / img.width, maxSize / img.height);
          canvas.width  = img.width  * ratio;
          canvas.height = img.height * ratio;
          canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/webp', 0.85));
        };
        img.src = e.target.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>, target: "kab" | "sek") => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64Str = await toWebPBase64(file, 200);
      if (target === "kab") {
        setLogoKabupaten(base64Str);
        addToast("Logo Kabupaten berhasil dikonversi ke WebP & disiapkan!", "success");
      } else {
        setLogoSekolah(base64Str);
        addToast("Logo Sekolah berhasil dikonversi ke WebP & disiapkan!", "success");
      }
    } catch (err) {
      console.error(err);
      addToast("Gagal memproses file logo gambar.", "error");
    }
  };

  const handleRemoveLogo = (target: "kab" | "sek") => {
    if (target === "kab") {
      setLogoKabupaten("");
      addToast("Logo Kabupaten siap dihapus setelah Anda mengklik Simpan.", "info");
    } else {
      setLogoSekolah("");
      addToast("Logo Sekolah siap dihapus setelah Anda mengklik Simpan.", "info");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!kabupaten.trim() || !sekolah.trim()) {
      addToast("Nama Kabupaten dan Nama Sekolah wajib diisi.", "error");
      return;
    }

    setIsSaving(true);
    try {
      await saveSchoolSettings({
        nama_kabupaten: kabupaten.trim().toUpperCase(),
        nama_sekolah: sekolah.trim(),
        alamat: alamat.trim(),
        email: email.trim(),
        logo_kabupaten: logoKabupaten,
        logo_sekolah: logoSekolah,
        nama_kepsek: namaKepsek.trim(),
        nip_kepsek: nipKepsek.trim()
      });
      addToast("Perubahan pengaturan profil sekolah sukses disimpan!", "success");
      loadSettings();
    } catch (err) {
      console.error(err);
      addToast("Gagal menyimpan profil sekolah.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4 animate-fade-in p-1">
        <div className="h-10 bg-gray-200 rounded-xl animate-pulse" />
        <div className="h-44 bg-gray-200 rounded-2xl animate-pulse" />
        <div className="h-24 bg-gray-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  // Combined current settings object for Kop Surat live preview rendering
  const livePreviewSettings: SchoolSettings = {
    nama_kabupaten: kabupaten.trim().toUpperCase() || "PAMEKASAN",
    nama_sekolah: sekolah.trim() || "SD Negeri ...",
    alamat: alamat.trim() || "Alamat sekolah...",
    email: email.trim() || "sekolah@example.com",
    logo_kabupaten: logoKabupaten,
    logo_sekolah: logoSekolah,
    nama_kepsek: namaKepsek.trim(),
    nip_kepsek: nipKepsek.trim()
  };

  return (
    <div className="space-y-5 animate-fade-in pb-8">
      {/* Settings Form Card */}
      <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-4">
        <h2 className="text-sm font-extrabold text-gray-800 uppercase tracking-wider mb-2">
          Identitas Profil Sekolah
        </h2>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          {/* Kabupaten */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
              Nama Kabupaten
            </label>
            <input
              type="text"
              value={kabupaten}
              onChange={(e) => setKabupaten(e.target.value)}
              placeholder="Contoh: PAMEKASAN"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
              required
            />
          </div>

          {/* Nama Sekolah */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
              Nama Sekolah
            </label>
            <input
              type="text"
              value={sekolah}
              onChange={(e) => setSekolah(e.target.value)}
              placeholder="Contoh: SD Negeri Bindang 2"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
              required
            />
          </div>

          {/* Alamat Sekolah */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
              Alamat Lengkap Sekolah
            </label>
            <textarea
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              placeholder="Masukkan alamat lengkap sekolah..."
              className="w-full p-3 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all h-20 resize-none"
            />
          </div>

          {/* Email Sekolah */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
              Email Resmi Sekolah
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Contoh: sdnegeribindang2@gmail.com"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
            />
          </div>

          {/* Nama Kepala Sekolah */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
              Nama Kepala Sekolah (untuk Tanda Tangan)
            </label>
            <input
              type="text"
              value={namaKepsek}
              onChange={(e) => setNamaKepsek(e.target.value)}
              placeholder="Contoh: M. TOHA, S.Pd., M.Si."
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
              required
            />
          </div>

          {/* NIP Kepala Sekolah */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1">
              NIP Kepala Sekolah
            </label>
            <input
              type="text"
              value={nipKepsek}
              onChange={(e) => setNipKepsek(e.target.value)}
              placeholder="Contoh: 19750812 200312 1 002"
              className="w-full h-11 px-4 rounded-xl border border-gray-200 bg-gray-50 text-xs font-semibold focus:bg-white focus:outline-none transition-all"
            />
          </div>

          {/* 2 Logo Upload Grid */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-2">
              Media Logo Penandatangan
            </label>

            <div className="grid grid-cols-2 gap-4">
              {/* Logo Kabupaten */}
              <div className="border border-dashed border-gray-200 rounded-2xl p-3 flex flex-col items-center justify-between min-h-[140px] text-center bg-gray-50/50">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide leading-none mb-2">
                  Logo Kabupaten
                </span>

                {/* Preview */}
                <div className="w-16 h-16 rounded-xl flex items-center justify-center overflow-hidden mb-2 border border-gray-100 bg-white">
                  <img
                    src={logoKabupaten || defaultKabLogo}
                    alt="Logo Kab"
                    className="w-full h-full object-contain p-1"
                  />
                </div>

                <div className="space-y-1.5 w-full">
                  <label className="block w-full h-8 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-[10px] rounded-lg transition-all flex items-center justify-center cursor-pointer">
                    Pilih File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLogoUpload(e, "kab")}
                      className="hidden"
                    />
                  </label>
                  {logoKabupaten && (
                    <button
                      type="button"
                      onClick={() => handleRemoveLogo("kab")}
                      className="w-full h-6 text-red-600 hover:text-red-700 text-[10px] font-bold flex items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Hapus
                    </button>
                  )}
                </div>
              </div>

              {/* Logo Sekolah */}
              <div className="border border-dashed border-gray-200 rounded-2xl p-3 flex flex-col items-center justify-between min-h-[140px] text-center bg-gray-50/50">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide leading-none mb-2">
                  Logo Sekolah
                </span>

                {/* Preview */}
                <div className="w-16 h-16 rounded-xl flex items-center justify-center overflow-hidden mb-2 border border-gray-100 bg-white">
                  <img
                    src={logoSekolah || defaultSekLogo}
                    alt="Logo Sek"
                    className="w-full h-full object-contain p-1"
                  />
                </div>

                <div className="space-y-1.5 w-full">
                  <label className="block w-full h-8 bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-[10px] rounded-lg transition-all flex items-center justify-center cursor-pointer">
                    Pilih File
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLogoUpload(e, "sek")}
                      className="hidden"
                    />
                  </label>
                  {logoSekolah && (
                    <button
                      type="button"
                      onClick={() => handleRemoveLogo("sek")}
                      className="w-full h-6 text-red-600 hover:text-red-700 text-[10px] font-bold flex items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      Hapus
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? "Menyimpan Perubahan..." : "Simpan Perubahan"}
          </button>
        </form>
      </div>

      {/* Kop Surat Preview Rendering */}
      <div>
        <h3 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-2.5 px-1">
          Pratinjau Render Kop Surat Resmi
        </h3>
        <KopSurat settings={livePreviewSettings} />
      </div>
    </div>
  );
};
