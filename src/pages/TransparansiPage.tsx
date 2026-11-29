import React, { useState } from 'react';
import { FileText, Search, CheckCircle2, Clock } from 'lucide-react';
import {
  getStoredPrograms,
  getStoredTransactions,
  getStoredReports,
  getStoredSettings,
  useZiforaSync,
} from '../services/dataStore';
import { Transaction } from '../types';
import {
  formatRupiah,
  formatDateTimeID,
  getCategoryBadgeClass,
  getCategoryLabel,
} from '../utils/format';
import { DocumentModal, BeritaAcaraDocumentData } from '../components/common/DocumentModal';
import { GeometricBackdrop } from '../components/common/GeometricBackdrop';
import { MotionReveal, AnimatedNumber } from '../components/common/MotionReveal';

export const TransparansiPage: React.FC = () => {
  useZiforaSync();
  const programs = getStoredPrograms();
  const transactions = getStoredTransactions();
  const reports = getStoredReports();
  const settings = getStoredSettings();

  const [searchInvoice, setSearchInvoice] = useState('');
  const [searchedTrx, setSearchedTrx] = useState<Transaction | null>(null);
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<BeritaAcaraDocumentData | null>(null);

  const ratioPct = settings.disbursement_ratio_pct;
  const amilRatioPct = 100 - ratioPct;
  const totalCollected = programs.reduce((acc, p) => acc + p.collected_amount, 0);
  const totalDisbursed = Math.round((totalCollected * ratioPct) / 100);
  const totalAmil = totalCollected - totalDisbursed;
  const verifiedCount = transactions.filter((t) => t.status === 'VERIFIED').length;

  const lookupInvoice = (invoiceCode: string) => {
    const cleanCode = invoiceCode.trim();
    if (!cleanCode) return;

    const found = transactions.find(
      (t) => t.order_number.toLowerCase() === cleanCode.toLowerCase()
    );

    if (found) {
      setSearchedTrx(found);
      setSearchFeedback(null);
    } else {
      setSearchedTrx(null);
      setSearchFeedback('Nomor invoice tidak ditemukan. Periksa kembali nomor invoice Anda.');
    }
  };

  const handleSearchInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    lookupInvoice(searchInvoice);
  };

  const quickFillAndSearch = (orderNumber: string) => {
    setSearchInvoice(orderNumber);
    lookupInvoice(orderNumber);
  };

  return (
    <div className="min-h-screen pt-6 sm:pt-8 lg:pt-28 pb-24 lg:pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-9">
        <div className="relative overflow-hidden bg-gradient-to-r from-[#13265E] via-[#1F3A8B] to-[#2C4A92] text-white rounded-3xl p-7 sm:p-10 shadow-zifora-lg">
          <GeometricBackdrop variant="banner" />
          <div className="max-w-2xl space-y-2.5 relative z-10">
            <h1 className="text-2xl sm:text-4xl font-extrabold font-display text-white tracking-tight">
              Laporan Keuangan &amp; Penyaluran Terbuka
            </h1>
            <p className="text-sm text-[#DCE7F9] leading-relaxed">
              Pantau arus kas ZISWAF, verifikasi nomor invoice transaksi, dan dokumen berita acara lapangan.
            </p>
          </div>
        </div>

        {/* Summary (2-col kiri-kanan on mobile) */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6">
          <MotionReveal delayMs={0}>
            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover h-full">
              <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                Total Dana Masuk
              </span>
              <span className="text-base sm:text-2xl font-black text-[#13265E] font-display tabular-nums mt-1 block truncate">
                <AnimatedNumber value={totalCollected} format={formatRupiah} />
              </span>
              <span className="text-[10px] sm:text-xs text-[#1F3A8B] font-medium mt-1 block">
                {programs.length} program aktif
              </span>
            </div>
          </MotionReveal>

          <MotionReveal delayMs={65}>
            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover h-full">
              <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                Dana Tersalurkan ({ratioPct}%)
              </span>
              <span className="text-base sm:text-2xl font-black text-[#1F3A8B] font-display tabular-nums mt-1 block truncate">
                <AnimatedNumber value={totalDisbursed} format={formatRupiah} />
              </span>
              <span className="text-[10px] sm:text-xs text-gray-500 mt-1 block tabular-nums truncate">
                Amil {amilRatioPct}% ({formatRupiah(totalAmil)})
              </span>
            </div>
          </MotionReveal>

          <MotionReveal delayMs={130} className="col-span-2 md:col-span-1">
            <div className="bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover h-full">
              <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                Verifikasi Transaksi
              </span>
              <span className="text-lg sm:text-2xl font-black text-[#2749A3] font-display tabular-nums mt-1 block">
                {verifiedCount} / {transactions.length} Lunas
              </span>
              <span className="text-[10px] sm:text-xs text-gray-500 mt-1 block">
                Tercatat real-time di buku kas publik
              </span>
            </div>
          </MotionReveal>
        </div>

        {/* Allocation Ratio Bar */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#1F3A8B]/10 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#13265E]">Rasio Alokasi Dana</span>
            <span className="text-gray-500 tabular-nums">
              {ratioPct}% Penerima Manfaat • {amilRatioPct}% Operasional Amil
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-[#EEF4FC] overflow-hidden flex">
            <div className="bg-[#1F3A8B] h-full" style={{ width: `${ratioPct}%` }} />
            <div className="bg-[#8FAEE2] h-full" style={{ width: `${amilRatioPct}%` }} />
          </div>
        </div>

        {/* Invoice Tracker */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 space-y-5">
          <h2 className="text-2xl font-bold text-[#13265E] font-display tracking-tight">
            Lacak Status Donasi via Invoice
          </h2>

          <form onSubmit={handleSearchInvoice} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchInvoice}
                onChange={(e) => setSearchInvoice(e.target.value)}
                placeholder="Masukkan nomor invoice transaksi..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
              />
            </div>
            <button
              type="submit"
              className="py-2.5 px-6 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition shadow-sm"
            >
              Lacak Invoice
            </button>
          </form>

          {transactions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-gray-500">Terbaru:</span>
              {transactions.slice(0, 3).map((trx) => (
                <button
                  key={trx.id}
                  type="button"
                  onClick={() => quickFillAndSearch(trx.order_number)}
                  className="px-2.5 py-1 rounded-lg bg-[#F0F6FE] hover:bg-[#E8F0FC] text-[#1F3A8B] font-mono text-[11px] font-semibold border border-[#1F3A8B]/15 transition"
                >
                  {trx.order_number}
                </button>
              ))}
            </div>
          )}

          {searchFeedback && (
            <p className="text-xs text-rose-700 bg-rose-50 p-3.5 rounded-xl border border-rose-200">
              {searchFeedback}
            </p>
          )}

          {searchedTrx && (
            <div className="p-6 bg-[#F0F6FE] rounded-2xl border border-[#1F3A8B]/25 space-y-4 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-blue-200">
                <div>
                  <span className="text-xs font-bold font-mono text-[#13265E]">{searchedTrx.order_number}</span>
                  <p className="text-[11px] text-gray-500">
                    {formatDateTimeID(searchedTrx.created_at)}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    searchedTrx.status === 'VERIFIED'
                      ? 'bg-[#E8F0FC] text-[#1F3A8B]'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {searchedTrx.status === 'VERIFIED' ? 'Terverifikasi' : 'Menunggu'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-gray-500 block">Donatur</span>
                  <span className="font-bold text-gray-900 mt-0.5 block">
                    {searchedTrx.is_anonymous ? 'Donatur Anonim' : searchedTrx.donor_name}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Program Tujuan</span>
                  <span className="font-bold text-gray-900 mt-0.5 block">{searchedTrx.program_title}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Total Nominal</span>
                  <span className="font-extrabold text-base text-[#13265E] font-mono tabular-nums mt-0.5 block">
                    {formatRupiah(searchedTrx.total_amount)}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-blue-200 text-xs text-gray-700 flex items-center space-x-2">
                {searchedTrx.status === 'VERIFIED' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#1F3A8B] flex-shrink-0" />
                    <span>Dana terkonfirmasi dan telah dialokasikan ke program terkait.</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>Invoice tercatat dan menunggu penyelesaian pembayaran QRIS.</span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Public Ledger */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-[#13265E] font-display tracking-tight">
              Catatan Transaksi Publik
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Identitas donatur anonim disamarkan otomatis
            </p>
          </div>

          {transactions.length === 0 ? (
            <div className="py-8 text-center text-xs text-gray-500 bg-[#F5F8FE] rounded-2xl border border-[#D2E3FF]">
              Belum ada transaksi masuk yang tercatat.
            </div>
          ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F8FE] text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                <tr>
                  <th className="py-3 px-4">Invoice</th>
                  <th className="py-3 px-4">Donatur</th>
                  <th className="py-3 px-4">Program</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4">Nominal</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {transactions.slice(0, 8).map((trx) => (
                  <tr key={trx.id} className="hover:bg-blue-50/40 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#13265E]">
                      {trx.order_number}
                      <span className="block text-[10px] text-gray-400 font-sans font-normal">
                        {formatDateTimeID(trx.created_at)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-gray-800">
                      {trx.is_anonymous ? 'Donatur Anonim' : trx.donor_name}
                    </td>
                    <td className="py-3.5 px-4 text-gray-700 max-w-xs truncate">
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
                    <td className="py-3.5 px-4 font-mono font-bold text-[#13265E] tabular-nums">
                      {formatRupiah(trx.total_amount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          trx.status === 'VERIFIED'
                            ? 'bg-[#E8F0FC] text-[#1F3A8B]'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {trx.status === 'VERIFIED' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        <span>{trx.status === 'VERIFIED' ? 'Terverifikasi' : 'Menunggu'}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </div>

        {/* Field Distribution Reports (Kiri-kanan carousel on mobile) */}
        <div className="space-y-4 sm:space-y-5">
          <h2 className="text-xl sm:text-2xl font-bold text-[#13265E] font-display tracking-tight">
            Berita Acara Penyaluran
          </h2>

          {reports.length === 0 ? (
            <div className="max-w-md mx-auto bg-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center border border-[#D2E3FF] shadow-zifora">
              <p className="text-xs sm:text-sm font-semibold text-[#13265E]">
                Belum ada dokumen berita acara penyaluran.
              </p>
              <p className="text-[11px] sm:text-xs text-gray-500 mt-1">
                Berita acara yang diterbitkan oleh pengelola akan tampil real-time di sini.
              </p>
            </div>
          ) : (
          <div className="flex md:grid md:grid-cols-2 gap-3.5 md:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory -mx-4 px-4 md:mx-0 md:px-0 pb-2 no-scrollbar">
            {reports.map((rep, idx) => {
              const modalDoc: BeritaAcaraDocumentData = {
                kind: 'berita_acara',
                docNumber: rep.doc_number,
                title: rep.title,
                date: rep.report_date,
                partner: rep.partner,
                amount: rep.amount,
                status: rep.status,
                summary: rep.summary,
              };
              return (
              <MotionReveal
                key={rep.id}
                delayMs={idx * 70}
                className={`w-[78vw] max-w-[300px] md:w-auto md:max-w-none flex-shrink-0 snap-start flex ${
                  reports.length === 1 ? 'mx-auto md:mx-0' : ''
                }`}
              >
                <div className="w-full bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl shadow-zifora border border-[#1F3A8B]/10 zifora-card-hover flex flex-col justify-between space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <span className="inline-block text-[10px] font-bold text-[#1F3A8B] bg-[#E8F0FC] px-2 py-0.5 rounded">
                        {rep.report_date}
                      </span>
                      <h3 className="font-bold text-sm sm:text-base text-[#13265E] leading-snug line-clamp-2">{rep.title}</h3>
                      <p className="text-[11px] sm:text-xs text-gray-500 truncate">Mitra: {rep.partner}</p>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#13265E] tabular-nums whitespace-nowrap">
                      {rep.amount}
                    </span>
                  </div>

                  <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                    <span className="text-[#1F3A8B] font-semibold">{rep.status}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedDoc(modalDoc)}
                      className="inline-flex items-center space-x-1.5 text-xs text-[#1F3A8B] font-bold hover:text-[#13265E] transition"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Lihat BA</span>
                    </button>
                  </div>
                </div>
              </MotionReveal>
              );
            })}
          </div>
          )}
        </div>
      </div>

      <DocumentModal document={selectedDoc} onClose={() => setSelectedDoc(null)} />
    </div>
  );
};
