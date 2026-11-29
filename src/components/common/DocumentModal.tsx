import React from 'react';
import { X, Printer, ShieldCheck, CheckCircle2, FileText, Image as ImageIcon, ExternalLink, Clock } from 'lucide-react';
import { formatRupiah, formatDateID, getCategoryLabel } from '../../utils/format';
import { PaymentStatus } from '../../types';
import { ZiforaLogo } from './ZiforaLogo';

export interface CertificateDocumentData {
  kind: 'certificate';
  orderNumber: string;
  donorName: string;
  programTitle: string;
  programType: 'zakat' | 'wakaf' | 'infak' | 'sedekah';
  totalAmount: number;
  createdAt: string;
  notes?: string;
  paymentProofUrl?: string;
  status?: PaymentStatus;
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
      className="fixed inset-0 z-50 bg-[#13265E]/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl max-w-xl w-full max-h-[90dvh] overflow-y-auto shadow-2xl border border-[#1F3A8B]/20 animate-fadeIn"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print flex items-center justify-between px-6 py-4 bg-[#F5F8FE] border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4 text-[#1F3A8B]" />
            <span className="text-xs font-bold text-[#13265E]">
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
          <div className="p-6 rounded-2xl bg-[#F5F8FE] border border-[#D2E3FF] space-y-5">
            <div className="flex items-start justify-between pb-4 border-b border-blue-200/70 gap-4">
              <div>
                <div className="flex items-center space-x-2">
                  <ZiforaLogo variant="light" className="w-8 h-8 flex-shrink-0" />
                  <span className="text-base font-extrabold text-[#13265E] font-display tracking-tight">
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
                <span className="text-xs font-mono font-bold text-[#1F3A8B] block">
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
                    <span className="font-bold text-[#1F3A8B] mt-0.5 block uppercase">
                      {getCategoryLabel(document.programType)}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-gray-500 block">Program Penyaluran</span>
                    <span className="font-bold text-gray-900 mt-0.5 block">{document.programTitle}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">
                      {document.status === 'PENDING' ? 'Nominal Tercatat' : 'Nominal Terverifikasi'}
                    </span>
                    <span className="font-extrabold text-lg text-[#13265E] font-mono tabular-nums mt-0.5 block">
                      {formatRupiah(document.totalAmount)}
                    </span>
                  </div>
                  <div className="flex items-end">
                    {document.status === 'PENDING' ? (
                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Menunggu Verifikasi</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-[#E8F0FC] text-[#1F3A8B] text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Terverifikasi</span>
                      </span>
                    )}
                  </div>
                </div>

                {document.notes && (
                  <div className="p-3 rounded-xl bg-white border border-blue-100 text-xs text-gray-600">
                    <span className="text-gray-400 font-semibold block text-[10px] uppercase mb-0.5">Catatan</span>
                    <span>“{document.notes}”</span>
                  </div>
                )}

                {document.paymentProofUrl ? (
                  <div className="p-3.5 rounded-2xl bg-white border border-[#1F3A8B]/20 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center space-x-1.5 text-[11px] font-bold text-[#13265E]">
                        <ImageIcon className="w-3.5 h-3.5 text-[#1F3A8B]" />
                        <span>Screenshot Bukti Transfer Donatur</span>
                      </span>
                      <a
                        href={document.paymentProofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-[11px] font-bold text-[#1F3A8B] hover:underline"
                      >
                        <span>Buka Penuh</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <a
                      href={document.paymentProofUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block overflow-hidden rounded-xl border border-gray-200 bg-[#F8FAFD]"
                    >
                      <img
                        src={document.paymentProofUrl}
                        alt={`Screenshot bukti transfer ${document.orderNumber}`}
                        className="w-full max-h-72 object-contain mx-auto"
                      />
                    </a>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-white/80 border border-dashed border-gray-200 text-[11px] text-gray-500 text-center">
                    Belum ada lampiran screenshot bukti transfer pada transaksi ini.
                  </div>
                )}
              </>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-gray-500 block">Kegiatan</span>
                  <h4 className="font-bold text-sm text-[#13265E] mt-0.5">{document.title}</h4>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-gray-500 block">Mitra Lapangan</span>
                    <span className="font-semibold text-gray-900 mt-0.5 block">{document.partner}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Dana Disalurkan</span>
                    <span className="font-bold text-sm text-[#13265E] font-mono tabular-nums mt-0.5 block">
                      {document.amount}
                    </span>
                  </div>
                </div>
                <div className="p-3.5 bg-white rounded-xl border border-blue-100 text-gray-600 leading-relaxed">
                  {document.summary}
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="inline-flex items-center space-x-1.5 text-[#1F3A8B] font-semibold">
                    <ShieldCheck className="w-4 h-4 text-[#2749A3]" />
                    <span>Tervalidasi Internal ZIFORA</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#E8F0FC] text-[#1F3A8B] text-[11px] font-bold">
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
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#1F3A8B] hover:bg-[#13265E] text-white transition inline-flex items-center space-x-2 shadow-sm"
            >
              <Printer className="w-4 h-4 text-[#D2E3FF]" />
              <span>Cetak / Simpan PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
