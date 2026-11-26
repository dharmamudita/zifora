import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  Search,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { getStoredPrograms, getStoredTransactions } from '../services/dataStore';
import { Transaction } from '../types';
import {
  formatRupiah,
  formatDateTimeID,
  getCategoryBadgeClass,
  getCategoryLabel,
} from '../utils/format';
import { DocumentModal, BeritaAcaraDocumentData } from '../components/common/DocumentModal';

const BERITA_ACARA_DOCS: BeritaAcaraDocumentData[] = [
  {
    kind: 'berita_acara',
    docNumber: 'BA-ZFR-2026-0215',
    title: 'Penyaluran Beasiswa Santri Tahfidz 500 Jiwa',
    date: '15 Februari 2026',
    partner: 'Ponpes Darul Huda, Pandeglang',
    amount: 'Rp 284.500.000',
    status: 'Selesai Disalurkan',
    summary:
      'Penyaluran beasiswa pendidikan penuh bagi 500 santri penghafal Al-Quran dari keluarga prasejahtera mencakup biaya asrama, kitab, dan kebutuhan belajar semester berjalan.',
  },
  {
    kind: 'berita_acara',
    docNumber: 'BA-ZFR-2026-0128',
    title: 'Serah Terima Sumur Bor Tenaga Surya Gunungkidul',
    date: '28 Januari 2026',
    partner: 'Kelompok Tani Tirta Lestari Playen',
    amount: 'Rp 220.000.000',
    status: 'Operasional Penuh',
    summary:
      'Pembangunan instalasi sumur bor kedalaman 120 meter dengan panel surya dan 4 bak penampungan utama yang kini mengalirkan air bersih bagi 350 kepala keluarga di Playen.',
  },
  {
    kind: 'berita_acara',
    docNumber: 'BA-ZFR-2026-0216',
    title: 'Distribusi Dapur Umum Banjir Demak (650 Jiwa)',
    date: '16 Februari 2026',
    partner: 'BPBD Demak & Relawan ZIFORA',
    amount: 'Rp 88.700.000',
    status: 'Tanggap Darurat',
    summary:
      'Operasional dapur umum, distribusi paket makanan siap santap, selimut, obat-obatan dasar, dan paket kebersihan keluarga di posko pengungsian Demak.',
  },
  {
    kind: 'berita_acara',
    docNumber: 'BA-ZFR-2026-0202',
    title: 'Penyaluran Modal Benih & Pupuk 140 Petani Dhuafa',
    date: '02 Februari 2026',
    partner: 'Gapoktan Berkah Cianjur',
    amount: 'Rp 122.400.000',
    status: 'Selesai Disalurkan',
    summary:
      'Penyerahan paket benih padi unggul, pupuk organik, serta pendampingan kelompok tani mustahik tanpa skema bunga atau riba di wilayah Cianjur.',
  },
];

export const TransparansiPage: React.FC = () => {
  const programs = getStoredPrograms();
  const transactions = getStoredTransactions();

  const [searchInvoice, setSearchInvoice] = useState('');
  const [searchedTrx, setSearchedTrx] = useState<Transaction | null>(null);
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<BeritaAcaraDocumentData | null>(null);

  const totalCollected = programs.reduce((acc, p) => acc + p.collected_amount, 0);
  const totalDisbursed = Math.round(totalCollected * 0.91);
  const totalAmil = totalCollected - totalDisbursed;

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
      setSearchFeedback('Nomor invoice tidak ditemukan. Pastikan format sesuai (contoh: ZFR-202602-0081).');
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
    <div className="min-h-screen bg-[#F7F9F8] pt-28 sm:pt-32 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* Banner */}
        <div className="bg-gradient-to-r from-[#092820] via-[#0F3E32] to-[#1B5E4B] text-white rounded-3xl p-8 sm:p-11 shadow-zifora-lg relative overflow-hidden">
          <div className="max-w-3xl space-y-3.5 relative z-10">
            <span className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/10 text-[#D4AF37] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Transparansi & Akuntabilitas Publik</span>
            </span>
            <h1 className="text-3xl sm:text-5xl font-black font-serif text-[#FAF5E8] tracking-tight">
              Laporan Keuangan &amp; Penyaluran Terbuka
            </h1>
            <p className="text-sm sm:text-base text-[#CDE1D9] leading-relaxed">
              Setiap transaksi tercatat secara sistematis, dapat dilacak berdasarkan nomor invoice, dan dilaporkan bersama berita acara penyaluran lapangan.
            </p>
          </div>
        </div>

        {/* Financial Flow Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10">
            <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
              Total Dana Masuk
            </span>
            <span className="text-2xl font-black text-[#0F3E32] tabular-nums mt-1.5 block">
              {formatRupiah(totalCollected)}
            </span>
            <span className="text-xs text-emerald-700 font-medium mt-1 block">
              Tercatat lintas {programs.length} program
            </span>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10">
            <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
              Dana Tersalurkan (91%)
            </span>
            <span className="text-2xl font-black text-[#1B5E4B] tabular-nums mt-1.5 block">
              {formatRupiah(totalDisbursed)}
            </span>
            <span className="text-xs text-gray-500 mt-1 block tabular-nums">
              Hak amil 9% ({formatRupiah(totalAmil)}, di bawah batas syariah 12,5%)
            </span>
          </div>

          <div className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10">
            <span className="text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
              Status Audit Syariah &amp; Keuangan
            </span>
            <span className="text-xl font-extrabold text-[#C5A059] mt-1.5 block">
              Wajar Tanpa Pengecualian
            </span>
            <span className="text-xs text-gray-500 mt-1 block">
              Audit KAP independen &amp; pengawasan dewan syariah
            </span>
          </div>
        </div>

        {/* Allocation Ratio Visual Bar */}
        <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#1B5E4B]/10 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[#092820]">Rasio Efisiensi Penyaluran Dana</span>
            <span className="text-gray-500 tabular-nums">
              91% Penerima Manfaat • 9% Operasional Amil
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-gray-100 overflow-hidden flex">
            <div className="bg-[#1B5E4B] h-full" style={{ width: '91%' }} />
            <div className="bg-[#D4AF37] h-full" style={{ width: '9%' }} />
          </div>
        </div>

        {/* Invoice Tracker */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1B5E4B]/10 space-y-5">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#1B5E4B]">
              Pelacakan Transaksi
            </span>
            <h2 className="text-2xl font-bold text-[#092820] font-serif mt-1">
              Cek Status Donasi via Nomor Invoice
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Masukkan nomor invoice dari bukti setor atau klik contoh transaksi di bawah untuk memeriksa status secara langsung.
            </p>
          </div>

          <form onSubmit={handleSearchInvoice} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchInvoice}
                onChange={(e) => setSearchInvoice(e.target.value)}
                placeholder="Masukkan nomor invoice, misal: ZFR-202602-0081"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
              />
            </div>
            <button
              type="submit"
              className="py-2.5 px-6 rounded-xl text-xs font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition shadow-sm"
            >
              Lacak Invoice
            </button>
          </form>

          {/* Quick-test chips */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-gray-500">Contoh cepat:</span>
            {transactions.slice(0, 3).map((trx) => (
              <button
                key={trx.id}
                type="button"
                onClick={() => quickFillAndSearch(trx.order_number)}
                className="px-2.5 py-1 rounded-lg bg-[#F3FAF6] hover:bg-[#E8F3EE] text-[#1B5E4B] font-mono text-[11px] font-semibold border border-[#1B5E4B]/15 transition"
              >
                {trx.order_number}
              </button>
            ))}
          </div>

          {searchFeedback && (
            <p className="text-xs text-rose-700 bg-rose-50 p-3.5 rounded-xl border border-rose-200">
              {searchFeedback}
            </p>
          )}

          {searchedTrx && (
            <div className="p-6 bg-[#F3FAF6] rounded-2xl border border-[#1B5E4B]/25 space-y-4 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-emerald-200">
                <div>
                  <span className="text-xs font-bold font-mono text-[#092820]">{searchedTrx.order_number}</span>
                  <p className="text-[11px] text-gray-500">
                    Waktu transaksi: {formatDateTimeID(searchedTrx.created_at)}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold ${
                    searchedTrx.status === 'VERIFIED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {searchedTrx.status === 'VERIFIED' ? 'Terverifikasi' : 'Menunggu Pembayaran'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="text-gray-500 block">Muzaki / Donatur</span>
                  <span className="font-bold text-gray-900 mt-0.5 block">
                    {searchedTrx.is_anonymous ? 'Hamba Allah' : searchedTrx.donor_name}
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Program Tujuan</span>
                  <span className="font-bold text-gray-900 mt-0.5 block">{searchedTrx.program_title}</span>
                </div>
                <div>
                  <span className="text-gray-500 block">Total Nominal</span>
                  <span className="font-extrabold text-base text-[#0F3E32] tabular-nums mt-0.5 block">
                    {formatRupiah(searchedTrx.total_amount)}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-xl border border-emerald-200 text-xs text-gray-700 flex items-center space-x-2">
                {searchedTrx.status === 'VERIFIED' ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-[#1B5E4B] flex-shrink-0" />
                    <span>Dana telah terkonfirmasi masuk dan dialokasikan ke program penyaluran terkait.</span>
                  </>
                ) : (
                  <>
                    <Clock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                    <span>Transaksi tercatat dan sedang menunggu penyelesaian pembayaran QRIS.</span>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Public Transaction Ledger */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1B5E4B]/10 space-y-5">
          <div>
            <h2 className="text-2xl font-bold text-[#092820] font-serif">
              Catatan Transaksi Terbaru (Publik)
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Identitas pribadi donatur anonim dan informasi kontak dilindungi sistem
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAF9] text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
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
                  <tr key={trx.id} className="hover:bg-gray-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-[#092820]">
                      {trx.order_number}
                      <span className="block text-[10px] text-gray-400 font-sans font-normal">
                        {formatDateTimeID(trx.created_at)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-gray-800">
                      {trx.is_anonymous ? 'Hamba Allah' : trx.donor_name}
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
                    <td className="py-3.5 px-4 font-mono font-bold text-[#0F3E32] tabular-nums">
                      {formatRupiah(trx.total_amount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                          trx.status === 'VERIFIED'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {trx.status === 'VERIFIED' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        <span>{trx.status === 'VERIFIED' ? 'Terverifikasi' : 'Pending'}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Field Distribution Reports (Berita Acara) */}
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[#092820] font-serif">
              Berita Acara Penyaluran Lapangan
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Dokumentasi resmi serah terima bantuan bersama mitra daerah
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {BERITA_ACARA_DOCS.map((doc) => (
              <div
                key={doc.docNumber}
                className="bg-white p-6 rounded-3xl shadow-zifora border border-[#1B5E4B]/10 flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <span className="inline-block text-[10px] font-bold text-[#1B5E4B] bg-[#E8F3EE] px-2 py-0.5 rounded">
                      {doc.date}
                    </span>
                    <h3 className="font-bold text-base text-[#092820] leading-snug">{doc.title}</h3>
                    <p className="text-xs text-gray-500">Mitra: {doc.partner}</p>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#0F3E32] tabular-nums whitespace-nowrap">
                    {doc.amount}
                  </span>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-emerald-700 font-semibold">{doc.status}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedDoc(doc)}
                    className="inline-flex items-center space-x-1.5 text-xs text-[#1B5E4B] font-bold hover:text-[#0F3E32] transition"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Lihat / Cetak BA</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <DocumentModal document={selectedDoc} onClose={() => setSelectedDoc(null)} />
    </div>
  );
};
