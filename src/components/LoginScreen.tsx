import React, { useState } from "react";
import { Lock, GraduationCap, Building2, Eye, EyeOff } from "lucide-react";
import { loginUser } from "../services";
import { Account, SchoolSettings } from "../types";
import { defaultSekLogo } from "./KopSurat";

interface LoginScreenProps {
  settings: SchoolSettings;
  onLoginSuccess: (user: Account) => void;
  addToast: (text: string, type: "success" | "error") => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ settings, onLoginSuccess, addToast }) => {
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) {
      addToast("Silakan pilih pengguna terlebih dahulu.", "error");
      return;
    }
    if (!password) {
      addToast("Password tidak boleh kosong.", "error");
      return;
    }

    setIsLoading(true);
    try {
      const user = await loginUser(selectedUser, password);
      if (user) {
        addToast(`Selamat datang kembali, ${user.nama}!`, "success");
        onLoginSuccess(user);
      } else {
        addToast("Password salah. Silakan coba lagi.", "error");
      }
    } catch (err) {
      console.error(err);
      addToast("Terjadi kesalahan sistem saat mencoba masuk.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  const userOptions = [
    { value: "kepsek", label: "Kepala Sekolah" },
    { value: "guru1", label: "Guru Kelas 1" },
    { value: "guru2", label: "Guru Kelas 2" },
    { value: "guru3", label: "Guru Kelas 3" },
    { value: "guru4", label: "Guru Kelas 4" },
    { value: "guru5", label: "Guru Kelas 5" },
    { value: "guru6", label: "Guru Kelas 6" },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full max-w-[400px] bg-white rounded-3xl border border-gray-100 shadow-xl p-6 text-center">
        {/* Header Logo */}
        <div className="flex flex-col items-center gap-3 mb-6">
          <div className="w-20 h-20 overflow-hidden flex items-center justify-center">
            <img
              src={settings.logo_sekolah || defaultSekLogo}
              alt="Logo Sekolah"
              className="w-full h-full object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = defaultSekLogo;
              }}
            />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-gray-900 leading-tight">
              KAS KELAS
            </h1>
            <p className="text-sm font-semibold text-blue-700 mt-0.5">
              {settings.nama_sekolah || "SD Negeri ..."}
            </p>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4 text-left">
          {/* Dropdown Select User */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
              PILIH PENGGUNA
            </label>
            <div className="relative">
              <select
                value={selectedUser}
                onChange={(e) => setSelectedUser(e.target.value)}
                className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-none transition-all cursor-pointer appearance-none"
                disabled={isLoading}
              >
                <option value="">-- Pilih Pengguna --</option>
                {userOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                </svg>
              </div>
            </div>
          </div>

          {/* Password Input */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 uppercase tracking-wider mb-1.5">
              PASSWORD
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password"
                className="w-full h-12 pl-10 pr-12 rounded-xl border border-gray-200 bg-gray-50 text-gray-800 text-sm font-medium focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 focus:outline-none transition-all"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Button Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white font-bold rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Memproses...
              </>
            ) : (
              "Masuk"
            )}
          </button>
        </form>

        <div className="mt-6 border-t border-gray-100 pt-4">
          <p className="text-[10px] text-gray-400 font-mono tracking-wider">
            © 2026 GUGUS 3 KECAMATAN PASEAN
          </p>
        </div>
      </div>
    </div>
  );
};
