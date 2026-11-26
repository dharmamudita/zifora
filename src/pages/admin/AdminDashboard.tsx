import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  Search,
  LogOut,
  X,
} from 'lucide-react';
import {
  getStoredPrograms,
  saveProgram,
  deleteProgram,
  getStoredAssets,
  getStoredMustahik,
  updateMustahikStatus,
  getStoredTransactions,
  verifyTransaction,
} from '../../services/dataStore';
import { uploadToCloudinary } from '../../services/cloudinaryService';
import { UserProfile, logout } from '../../services/authStore';
import { Program, Mustahik } from '../../types';
import { formatRupiah, formatDateTimeID, getCategoryBadgeClass, getCategoryLabel } from '../../utils/format';

interface AdminDashboardProps {
  currentUser: UserProfile;
}

type AdminTab = 'programs' | 'transactions' | 'mustahik' | 'users' | 'assets';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser }) => {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<AdminTab>('programs');
  const [programs, setPrograms] = useState(getStoredPrograms());
  const [assets] = useState(getStoredAssets());
  const [mustahikList, setMustahikList] = useState(getStoredMustahik());
  const [transactions, setTransactions] = useState(getStoredTransactions());

  // Filters & inline confirmations
  const [programSearch, setProgramSearch] = useState('');
  const [trxStatusFilter, setTrxStatusFilter] = useState<'ALL' | 'PENDING' | 'VERIFIED'>('ALL');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add Program Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'zakat' | 'wakaf' | 'infak' | 'sedekah'>('zakat');
  const [newSubcategory, setNewSubcategory] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTarget, setNewTarget] = useState<number>(100000000);
  const [newLocation, setNewLocation] = useState('');
  const [newLat, setNewLat] = useState<number>(-6.2088);
  const [newLng, setNewLng] = useState<number>(106.8456);
  const [newBeneficiaries, setNewBeneficiaries] = useState<number>(100);

  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');

  // Aggregated dynamic metrics
  const totalAssetValue = assets.reduce((sum, a) => sum + a.estimated_value, 0);
  const verifiedTrxCount = transactions.filter((t) => t.status === 'VERIFIED').length;
  const pendingTrxCount = transactions.filter((t) => t.status === 'PENDING').length;

  // Dynamic Muzaki summary derived from recorded transactions
  const muzakiProfiles = useMemo(() => {
    const byEmail = new Map<
      string,
      { name: string; email: string; phone: string; total: number; count: number }
    >();

    transactions.forEach((t) => {
      const key = t.donor_email.toLowerCase();
      const existing = byEmail.get(key);
      if (existing) {
        existing.count += 1;
        if (t.status === 'VERIFIED') existing.total += t.total_amount;
      } else {
        byEmail.set(key, {
          name: t.is_anonymous ? 'Hamba Allah (Anonim)' : t.donor_name,
          email: t.donor_email,
          phone: t.donor_phone,
          total: t.status === 'VERIFIED' ? t.total_amount : 0,
          count: 1,
        });
      }
    });

    return Array.from(byEmail.values());
  }, [transactions]);

  const filteredPrograms = useMemo(() => {
    const q = programSearch.trim().toLowerCase();
    if (!q) return programs;
    return programs.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.location_name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [programs, programSearch]);

  const filteredTransactions = useMemo(() => {
    if (trxStatusFilter === 'ALL') return transactions;
    return transactions.filter((t) => t.status === trxStatusFilter);
  }, [transactions, trxStatusFilter]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadMessage('Mengunggah foto dokumentasi...');

    try {
      const res = await uploadToCloudinary(file);
      setUploadedImageUrl(res.url);
      setUploadMessage('Foto berhasil disiapkan.');
    } catch {
      setUploadMessage('Gagal mengunggah foto.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateProgram = (e: React.FormEvent) => {
    e.preventDefault();
    const newProg: Program = {
      id: `prog-${Date.now()}`,
      title: newTitle.trim(),
      slug: newTitle.trim().toLowerCase().replace(/\s+/g, '-'),
      category: newCategory,
      subcategory: newSubcategory.trim() || 'Pemberdayaan Umat',
      description: newDescription.trim(),
      target_amount: newTarget,
      collected_amount: 0,
      image_url:
        uploadedImageUrl ||
        'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=800&q=80',
      location_name: newLocation.trim() || 'DKI Jakarta',
      latitude: newLat,
      longitude: newLng,
      status: 'ACTIVE',
      beneficiary_count: newBeneficiaries,
      featured: false,
      created_at: new Date().toISOString(),
    };

    saveProgram(newProg);
    setPrograms(getStoredPrograms());
    setShowAddModal(false);

    setNewTitle('');
    setNewSubcategory('');
    setNewDescription('');
    setUploadedImageUrl('');
    setUploadMessage('');
  };

  const handleConfirmDelete = (id: string) => {
    deleteProgram(id);
    setPrograms(getStoredPrograms());
    setConfirmDeleteId(null);
  };

  const handleManualVerifyTrx = (orderNumber: string) => {
    verifyTransaction(orderNumber);
    setTransactions(getStoredTransactions());
    setPrograms(getStoredPrograms());
  };

  const handleToggleMustahikStatus = (m: Mustahik) => {
    const nextStatus = m.verification_status === 'TERVERIFIKASI' ? 'MENUNGGU' : 'TERVERIFIKASI';
    updateMustahikStatus(m.id, nextStatus);
    setMustahikList(getStoredMustahik());
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-7">
        {/* Admin Header */}
        <div className="bg-gradient-to-r from-[#092820] via-[#0F3E32] to-[#1B5E4B] text-white rounded-3xl p-7 sm:p-9 shadow-zifora-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-[#D4AF37]">
              <span className="inline-flex items-center space-x-1.5 text-xs font-bold uppercase tracking-widest">
                <ShieldCheck className="w-4 h-4" />
                <span>Panel Manajemen ZIFORA</span>
              </span>
              <span className="text-xs text-[#A3C9BC]">• {currentUser.email}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-serif text-[#FAF5E8]">
              Dashboard Pengelola ZISWAF
            </h1>
            <p className="text-xs sm:text-sm text-[#CDE1D9] max-w-2xl">
              Kelola program penghimpunan, verifikasi pembayaran masuk QRIS, pantau data mustahik, dan perbarui portofolio aset wakaf.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="py-2.5 px-4 rounded-xl text-xs font-bold bg-[#D4AF37] text-[#092820] hover:brightness-105 shadow-md flex items-center space-x-2 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Program</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="py-2.5 px-3.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/20 text-rose-200 border border-white/15 flex items-center space-x-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* Dynamic Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-xs text-gray-500 block">Program ZISWAF</span>
            <span className="text-2xl font-black text-[#0F3E32] mt-0.5 block">{programs.length}</span>
            <span className="text-[11px] text-emerald-700 block mt-0.5">Terpublikasi di Peta GIS</span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-xs text-gray-500 block">Aset Wakaf Dikelola</span>
            <span className="text-2xl font-black text-[#C5A059] mt-0.5 block">{assets.length}</span>
            <span className="text-[11px] text-gray-500 block mt-0.5">
              Total valuasi {formatRupiah(totalAssetValue)}
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-xs text-gray-500 block">Mustahik Terdata</span>
            <span className="text-2xl font-black text-rose-700 mt-0.5 block">{mustahikList.length}</span>
            <span className="text-[11px] text-gray-500 block mt-0.5">
              {mustahikList.filter((m) => m.verification_status === 'TERVERIFIKASI').length} terverifikasi
            </span>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
            <span className="text-xs text-gray-500 block">Transaksi Tercatat</span>
            <span className="text-2xl font-black text-teal-700 mt-0.5 block">{transactions.length}</span>
            <span className="text-[11px] text-emerald-700 block mt-0.5">
              {verifiedTrxCount} lunas • {pendingTrxCount} menunggu
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-1.5 overflow-x-auto bg-white rounded-2xl p-2 shadow-sm border border-gray-100">
          {[
            { id: 'programs', label: 'Kelola Program' },
            { id: 'transactions', label: 'Verifikasi Transaksi' },
            { id: 'mustahik', label: 'Data Mustahik' },
            { id: 'users', label: 'Data Muzaki' },
            { id: 'assets', label: 'Aset Wakaf' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as AdminTab)}
              className={`py-2.5 px-4 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                activeTab === tab.id
                  ? 'bg-[#1B5E4B] text-white shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TAB 1: PROGRAMS */}
        {activeTab === 'programs' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1B5E4B]/10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#092820]">Daftar Program Aktif</h2>
                <p className="text-xs text-gray-500">
                  Setiap perubahan tersinkronisasi ke halaman publik dan peta GIS
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={programSearch}
                  onChange={(e) => setProgramSearch(e.target.value)}
                  placeholder="Cari program atau lokasi..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:ring-2 focus:ring-[#1B5E4B]"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAF9] text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4">Program</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4">Target Dana</th>
                    <th className="py-3 px-4">Terkumpul</th>
                    <th className="py-3 px-4">Wilayah &amp; Koordinat</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredPrograms.map((p) => (
                    <tr key={p.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3 px-4 flex items-center space-x-3 max-w-sm">
                        <img
                          src={p.image_url}
                          alt={p.title}
                          className="w-11 h-11 rounded-xl object-cover flex-shrink-0"
                        />
                        <div>
                          <span className="font-bold text-gray-900 line-clamp-1">{p.title}</span>
                          <span className="text-[11px] text-gray-400 block">{p.subcategory}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getCategoryBadgeClass(
                            p.category
                          )}`}
                        >
                          {getCategoryLabel(p.category)}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-gray-700 tabular-nums">
                        {formatRupiah(p.target_amount)}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#0F3E32] tabular-nums">
                        {formatRupiah(p.collected_amount)}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-gray-800 block">{p.location_name}</span>
                        <span className="text-[10px] text-gray-400 font-mono tabular-nums">
                          {p.latitude}, {p.longitude}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {confirmDeleteId === p.id ? (
                          <div className="inline-flex items-center space-x-1.5">
                            <button
                              type="button"
                              onClick={() => handleConfirmDelete(p.id)}
                              className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700"
                            >
                              Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-lg bg-gray-100 text-gray-600 text-[11px] font-semibold"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                            aria-label={`Hapus ${p.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: TRANSACTIONS */}
        {activeTab === 'transactions' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1B5E4B]/10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-[#092820]">Pusat Verifikasi Pembayaran</h2>
                <p className="text-xs text-gray-500">
                  Verifikasi transaksi QRIS berdasarkan kecocokan nominal kode unik
                </p>
              </div>
              <div className="flex items-center space-x-1.5">
                {(['ALL', 'PENDING', 'VERIFIED'] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setTrxStatusFilter(status)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                      trxStatusFilter === status
                        ? 'bg-[#0F3E32] text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status === 'ALL' ? 'Semua' : status === 'PENDING' ? 'Pending' : 'Terverifikasi'}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAF9] text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4">Invoice</th>
                    <th className="py-3 px-4">Muzaki / Donatur</th>
                    <th className="py-3 px-4">Program</th>
                    <th className="py-3 px-4">Pokok</th>
                    <th className="py-3 px-4">Kode Unik</th>
                    <th className="py-3 px-4">Total</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-center">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTransactions.map((trx) => (
                    <tr key={trx.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3 px-4 font-mono font-bold text-gray-900">
                        {trx.order_number}
                        <span className="block text-[10px] text-gray-400 font-sans font-normal">
                          {formatDateTimeID(trx.created_at)}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold text-gray-900 block">{trx.donor_name}</span>
                        <span className="text-[10px] text-gray-400 block">{trx.donor_phone}</span>
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-700 max-w-xs truncate">
                        {trx.program_title}
                      </td>
                      <td className="py-3 px-4 font-mono tabular-nums">
                        {formatRupiah(trx.base_amount)}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#1B5E4B] tabular-nums">
                        +{trx.unique_code}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#0F3E32] tabular-nums">
                        {formatRupiah(trx.total_amount)}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            trx.status === 'VERIFIED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {trx.status === 'VERIFIED' ? 'Terverifikasi' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {trx.status === 'PENDING' ? (
                          <button
                            type="button"
                            onClick={() => handleManualVerifyTrx(trx.order_number)}
                            className="px-3 py-1 rounded-lg text-[11px] font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition"
                          >
                            Verifikasi Lunas
                          </button>
                        ) : (
                          <span className="inline-flex items-center space-x-1 text-emerald-700 font-bold text-[11px]">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Lunas</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: MUSTAHIK */}
        {activeTab === 'mustahik' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1B5E4B]/10 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#092820]">Data Mustahik Penerima Manfaat</h2>
              <p className="text-xs text-gray-500">
                Klasifikasi 8 asnaf dengan NIK tersamarkan dan status asesmen lapangan
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F8FAF9] text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                  <tr>
                    <th className="py-3 px-4">Nama &amp; NIK Tersamarkan</th>
                    <th className="py-3 px-4">Asnaf</th>
                    <th className="py-3 px-4">Domisili</th>
                    <th className="py-3 px-4">Bantuan Diterima</th>
                    <th className="py-3 px-4">Catatan Asesmen</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {mustahikList.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50/80 transition">
                      <td className="py-3 px-4">
                        <span className="font-bold text-gray-900 block">{m.full_name}</span>
                        <span className="text-[10px] text-gray-400 font-mono">{m.nik_masked}</span>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-50 text-rose-800 border border-rose-200">
                          {m.asnaf_category}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-gray-800">
                        {m.city}, {m.province}
                      </td>
                      <td className="py-3 px-4 font-mono font-bold text-[#0F3E32] tabular-nums">
                        {formatRupiah(m.assistance_received_amount)}
                      </td>
                      <td className="py-3 px-4 text-gray-600 max-w-xs">{m.story}</td>
                      <td className="py-3 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleMustahikStatus(m)}
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                            m.verification_status === 'TERVERIFIKASI'
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                          }`}
                          title="Klik untuk mengubah status verifikasi"
                        >
                          {m.verification_status}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: DYNAMIC MUZAKI DIRECTORY */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1B5E4B]/10 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#092820]">Direktori Muzaki &amp; Donatur</h2>
              <p className="text-xs text-gray-500">
                Rekapitulasi kontribusi aktif berdasarkan catatan transaksi sistem
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {muzakiProfiles.map((u) => (
                <div
                  key={u.email}
                  className="p-5 rounded-2xl bg-[#F8FAF9] border border-gray-200 space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E8F3EE] text-[#1B5E4B]">
                      {u.total >= 1000000 ? 'Muzaki Utama' : 'Donatur Aktif'}
                    </span>
                    <span className="text-xs text-gray-400 tabular-nums">{u.count}x Transaksi</span>
                  </div>
                  <h4 className="font-bold text-sm text-[#092820]">{u.name}</h4>
                  <p className="text-xs text-gray-500 truncate">
                    {u.email} • {u.phone}
                  </p>
                  <div className="pt-2 border-t border-gray-200 flex justify-between text-xs font-bold text-[#0F3E32] tabular-nums">
                    <span>Total Terverifikasi</span>
                    <span className="font-mono">{formatRupiah(u.total)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: WAKAF ASSETS */}
        {activeTab === 'assets' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1B5E4B]/10 space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#092820]">Katalog Aset Wakaf Produktif</h2>
              <p className="text-xs text-gray-500">
                Pemantauan tanah, bangunan, dan fasilitas produktif di bawah pengelolaan nazhir
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {assets.map((asset) => (
                <div
                  key={asset.id}
                  className="p-6 rounded-2xl bg-[#F8FAF9] border border-gray-200 space-y-3"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                      {asset.asset_type}
                    </span>
                    <span className="text-xs font-bold text-emerald-700 tabular-nums">
                      Progres {asset.progress_percentage}%
                    </span>
                  </div>
                  <h4 className="font-bold text-base text-[#092820]">{asset.name}</h4>
                  <p className="text-xs text-gray-600 line-clamp-2">{asset.description}</p>
                  <div className="text-xs space-y-1 pt-2 border-t border-gray-200 text-gray-600 tabular-nums">
                    <div>
                      Lokasi: <strong className="text-gray-900">{asset.location}</strong>
                    </div>
                    <div>
                      Nazhir: <strong className="text-gray-900">{asset.manager_nazhir}</strong>
                    </div>
                    <div>
                      Valuasi: <strong className="text-[#0F3E32]">{formatRupiah(asset.estimated_value)}</strong>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Add Program Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-xl font-bold text-[#092820] font-serif">
                Tambah Program ZISWAF
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProgram} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Judul Program
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Beasiswa Santri Tahfidz Dhuafa"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Kategori ZISWAF
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as Program['category'])}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
                  >
                    <option value="zakat">Zakat</option>
                    <option value="wakaf">Wakaf</option>
                    <option value="infak">Infak</option>
                    <option value="sedekah">Sedekah</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Subkategori
                  </label>
                  <input
                    type="text"
                    value={newSubcategory}
                    onChange={(e) => setNewSubcategory(e.target.value)}
                    placeholder="Pendidikan / Kesehatan / Ekonomi"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
                    required
                  />
                </div>
              </div>

              <div className="p-4 bg-[#F3FAF6] rounded-2xl border border-[#1B5E4B]/20 space-y-2">
                <label className="block text-xs font-bold text-[#092820] uppercase flex items-center space-x-1.5">
                  <Upload className="w-4 h-4 text-[#1B5E4B]" />
                  <span>Unggah Foto Dokumentasi</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#1B5E4B] file:text-white hover:file:bg-[#0F3E32]"
                />
                {uploadMessage && (
                  <p className="text-[11px] text-emerald-800 font-semibold">{uploadMessage}</p>
                )}
                {uploadedImageUrl && (
                  <img
                    src={uploadedImageUrl}
                    alt="Pratinjau foto program"
                    className="w-full h-32 object-cover rounded-xl border mt-2"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Deskripsi Program
                </label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Jelaskan tujuan, sasaran penerima manfaat, dan rencana penyaluran..."
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Target Dana (Rp)
                  </label>
                  <input
                    type="number"
                    min={100000}
                    step={1000000}
                    value={newTarget}
                    onChange={(e) => setNewTarget(Math.max(0, Number(e.target.value)))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Sasaran Jiwa Mustahik
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newBeneficiaries}
                    onChange={(e) => setNewBeneficiaries(Math.max(1, Number(e.target.value)))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1B5E4B]"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Wilayah
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Contoh: Bandung"
                    className="w-full px-3 py-2 rounded-xl border text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Latitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={newLat}
                    onChange={(e) => setNewLat(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Longitude
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={newLng}
                    onChange={(e) => setNewLng(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="py-2.5 px-4 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="py-2.5 px-6 rounded-xl text-xs font-bold bg-[#1B5E4B] text-white hover:bg-[#0F3E32] transition shadow-sm"
                >
                  Simpan Program
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
