import React from 'react';
import { X, Printer, ShieldCheck, CheckCircle2, FileText } from 'lucide-react';
import { formatRupiah, formatDateID, getCategoryLabel } from '../../utils/format';

export interface CertificateDocumentData {
  kind: 'certificate';
  orderNumber: string;
  donorName: string;
  programTitle: string;
  programType: 'zakat' | 'wakaf' | 'infak' | 'sedekah';
  totalAmount: number;
  createdAt: string;
  notes?: string;
}

export interface BeritaAcaraDocumentData {
  kind: 'berita_acara';
  docNumber: string;
  title: string;
  date: string;
  partner: string;
  amount: string;
  status: string;
  summary: string;
}

export type DocumentModalData = CertificateDocumentData | BeritaAcaraDocumentData;

interface DocumentModalProps {
  document: DocumentModalData | null;
  onClose: () => void;
}

export const DocumentModal: React.FC<DocumentModalProps> = ({ document, onClose }) => {
  if (!document) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#092820]/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-[#1B5E4B]/20 overflow-hidden animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print flex items-center justify-between px-6 py-4 bg-[#F7F9F8] border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4 text-[#1B5E4B]" />
            <span className="text-xs font-bold text-[#092820]">
              {document.kind === 'certificate' ? 'Bukti Setor Digital ZISWAF' : 'Berita Acara Penyaluran'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-200/70 transition"
            aria-label="Tutup jendela"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="p-6 rounded-2xl bg-[#F8FAF9] border border-gray-200 space-y-5">
            <div className="flex items-start justify-between pb-4 border-b border-gray-200 gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="w-7 h-7 rounded-lg bg-[#0F3E32] text-[#D4AF37] font-display font-extrabold text-sm flex items-center justify-center">
                    Z
                  </span>
                  <span className="text-base font-extrabold text-[#092820] font-display tracking-tight">
                    ZIFORA
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 uppercase tracking-wider mt-1.5 font-semibold">
                  {document.kind === 'certificate'
                    ? 'Bukti Setor & Akad ZISWAF'
                    : 'Berita Acara Serah Terima'}
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-[#0F3E32] block">
                  {document.kind === 'certificate' ? document.orderNumber : document.docNumber}
                </span>
                <span className="text-[11px] text-gray-500">
                  {document.kind === 'certificate' ? formatDateID(document.createdAt) : document.date}
                </span>
              </div>
            </div>

            {document.kind === 'certificate' ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-gray-500 block">Muzaki / Donatur</span>
                    <span className="font-bold text-gray-900 mt-0.5 block">{document.donorName}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Kategori</span>
                    <span className="font-bold text-[#1B5E4B] mt-0.5 block uppercase">
                      {getCategoryLabel(document.programType)}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-gray-500 block">Program Penyaluran</span>
                    <span className="font-bold text-gray-900 mt-0.5 block">{document.programTitle}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Nominal Terverifikasi</span>
                    <span className="font-extrabold text-lg text-[#0F3E32] font-mono tabular-nums mt-0.5 block">
                      {formatRupiah(document.totalAmount)}
                    </span>
                  </div>
                  <div className="flex items-end">
                    <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Terverifikasi</span>
                    </span>
                  </div>
                </div>

                {document.notes && (
                  <div className="p-3 rounded-xl bg-white border border-gray-200 text-xs text-gray-600">
                    <span className="text-gray-400 font-semibold block text-[10px] uppercase mb-0.5">Catatan</span>
                    <span>“{document.notes}”</span>
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-gray-500 block">Kegiatan</span>
                  <h4 className="font-bold text-sm text-[#092820] mt-0.5">{document.title}</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-gray-500 block">Mitra Lapangan</span>
                    <span className="font-semibold text-gray-900 mt-0.5 block">{document.partner}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Dana Disalurkan</span>
                    <span className="font-bold text-sm text-[#0F3E32] font-mono tabular-nums mt-0.5 block">
                      {document.amount}
                    </span>
                  </div>
                </div>
                <div className="p-3.5 bg-white rounded-xl border border-gray-200 text-gray-600 leading-relaxed">
                  {document.summary}
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="inline-flex items-center space-x-1.5 text-emerald-700 font-semibold">
                    <ShieldCheck className="w-4 h-4 text-[#1B5E4B]" />
                    <span>Tervalidasi Internal ZIFORA</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                    {document.status}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="no-print flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#1B5E4B] hover:bg-[#0F3E32] text-white transition inline-flex items-center space-x-2 shadow-sm"
            >
              <Printer className="w-4 h-4 text-[#D4AF37]" />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
