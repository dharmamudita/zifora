import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UserCircle,
  Download,
  ShieldCheck,
  Award,
  HeartHandshake,
  Clock,
  CheckCircle2,
  LogOut,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getStoredTransactions } from '../services/dataStore';
import { UserProfile, logout } from '../services/authStore';
import { Transaction } from '../types';
import { formatRupiah, formatDateID, getCategoryBadgeClass, getCategoryLabel } from '../utils/format';
import { DocumentModal, CertificateDocumentData } from '../components/common/DocumentModal';

interface UserDashboardPageProps {
  currentUser: UserProfile;
}

export const UserDashboardPage: React.FC<UserDashboardPageProps> = ({ currentUser }) => {
  const navigate = useNavigate();
  const allTransactions = getStoredTransactions();
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateDocumentData | null>(null);

  const userTransactions = useMemo(() => {
    const emailLower = currentUser.email.toLowerCase();
    return allTransactions.filter((t) => {
      if (t.donor_email.toLowerCase() === emailLower) return true;
      // Map the built-in Rahmat demo account (`user@zifora.org`) to his seeded history (`rahmat.h@gmail.com`)
      if (emailLower === 'user@zifora.org' && t.donor_email.toLowerCase() === 'rahmat.h@gmail.com') {
        return true;
      }
      return false;
    });
  }, [allTransactions, currentUser.email]);

  const verifiedTrx = userTransactions.filter((t) => t.status === 'VERIFIED');
  const totalMyDonation = verifiedTrx.reduce((acc, t) => acc + t.total_amount, 0);
  const supportedProgramsCount = new Set(verifiedTrx.map((t) => t.program_id)).size;

  const cleanDisplayName = currentUser.name.replace(/\s*\((Donatur|Muzaki)\)\s*$/i, '');

  const handleOpenCertificate = (trx: Transaction) => {
    setSelectedCertificate({
      kind: 'certificate',
      orderNumber: trx.order_number,
      donorName: trx.is_anonymous ? 'Hamba Allah' : cleanDisplayName,
      programTitle: trx.program_title,
      programType: trx.program_type,
      totalAmount: trx.total_amount,
      createdAt: trx.created_at,
      notes: trx.notes,
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* User Profile Banner */}
        <div className="bg-gradient-to-r from-[#092820] via-[#0F3E32] to-[#1B5E4B] text-white rounded-3xl p-7 sm:p-10 shadow-zifora-lg flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center sm:space-x-5 text-center sm:text-left gap-4 sm:gap-0">
            <div className="w-16 h-16 rounded-2xl bg-[#D4AF37] flex items-center justify-center text-[#092820] shadow-md flex-shrink-0">
              <UserCircle className="w-9 h-9" />
            </div>
            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4AF37] bg-white/10 px-2.5 py-0.5 rounded-full">
                  {currentUser.level || 'Muzaki Aktif'}
                </span>
                <span className="text-[11px] text-[#A3C9BC]">{currentUser.email}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-serif text-[#FAF5E8]">
                {cleanDisplayName}
              </h1>
              <button
                type="button"
                onClick={handleLogout}
                className="mt-2 inline-flex items-center space-x-1.5 text-[11px] font-semibold text-rose-200 hover:text-white transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar Sesi</span>
              </button>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/15 text-center sm:text-right min-w-[230px] tabular-nums">
            <span className="text-xs text-[#CDE1D9] block">Total Kontribusi Terverifikasi</span>
            <span className="text-2xl font-black text-[#D4AF37] font-mono mt-1 block">
              {formatRupiah(totalMyDonation)}
            </span>
            <span className="text-[11px] text-[#A3C9BC] block mt-0.5">
              {verifiedTrx.length} transaksi terverifikasi
            </span>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10 flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-700 flex-shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-gray-500 block">Status Keanggotaan</span>
              <span className="font-bold text-sm text-[#092820]">
                {currentUser.level || 'Muzaki Terdaftar'}
              </span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10 flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-[#1B5E4B] flex-shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-gray-500 block">Bukti Setor Digital</span>
              <span className="font-bold text-sm text-[#092820] tabular-nums">
                {verifiedTrx.length} Sertifikat Siap Cetak
              </span>
            </div>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10 flex items-center space-x-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-700 flex-shrink-0">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs text-gray-500 block">Cakupan Penyaluran</span>
              <span className="font-bold text-sm text-[#092820] tabular-nums">
                {supportedProgramsCount} Program Kebaikan
              </span>
            </div>
          </div>
        </div>

        {/* Transaction History */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1B5E4B]/10 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#092820]">Riwayat Donasi &amp; Akad ZISWAF</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Daftar transaksi yang tercatat atas akun Anda
              </p>
            </div>
            <Link
              to="/zakat"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition"
            >
              Tunaikan ZISWAF Baru
            </Link>
          </div>

          {userTransactions.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#F8FAF9] border border-gray-200 text-center space-y-3">
              <p className="text-xs text-gray-600">
                Belum ada transaksi yang tercatat atas email <strong>{currentUser.email}</strong>.
              </p>
              <Link
                to="/zakat"
                className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition"
              >
                Mulai Salurkan ZISWAF
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAF9] text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4">No. Invoice</th>
                    <th className="py-3 px-4">Program Tujuan</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4">Total Nominal</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Bukti Setor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {userTransactions.map((trx) => (
                    <tr key={trx.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3.5 px-4 font-mono font-bold text-gray-900">
                        {trx.order_number}
                        <span className="block text-[10px] text-gray-400 font-sans font-normal">
                          {formatDateID(trx.created_at)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-gray-900 max-w-xs">
                        {trx.program_title}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getCategoryBadgeClass(
                            trx.program_type
                          )}`}
                        >
                          {getCategoryLabel(trx.program_type)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-[#0F3E32] tabular-nums">
                        {formatRupiah(trx.total_amount)}
                      </td>
                      <td className="py-3.5 px-4">
                        {trx.status === 'VERIFIED' ? (
                          <span className="inline-flex items-center space-x-1 text-emerald-700 font-semibold">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Terverifikasi</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center space-x-1 text-amber-600 font-semibold">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Pending</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {trx.status === 'VERIFIED' ? (
                          <button
                            type="button"
                            onClick={() => handleOpenCertificate(trx)}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[#E8F3EE] text-[#1B5E4B] hover:bg-[#CDE1D9] transition"
                          >
                            <Download className="w-3 h-3 text-[#C5A059]" />
                            <span>Sertifikat</span>
                          </button>
                        ) : (
                          <Link
                            to={`/checkout?programId=${trx.program_id}&amount=${trx.base_amount}`}
                            className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 transition"
                          >
                            <span>Lanjutkan</span>
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <DocumentModal
        document={selectedCertificate}
        onClose={() => setSelectedCertificate(null)}
      />
    </div>
  );
};
