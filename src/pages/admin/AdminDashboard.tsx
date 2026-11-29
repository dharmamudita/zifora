import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Upload,
  Search,
  LogOut,
  X,
  TrendingUp,
  Building2,
  Users,
  Receipt,
  RefreshCw,
  MapPin,
  FileText,
  Radio,
  Pencil,
  SlidersHorizontal,
  CheckCircle2,
  Menu,
  Layers,
  ExternalLink,
  ShieldCheck,
  QrCode,
  Landmark,
  RotateCcw,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';
import {
  getStoredPrograms,
  saveProgram,
  deleteProgram,
  getStoredAssets,
  saveAsset,
  deleteAsset,
  getStoredMustahik,
  saveMustahik,
  deleteMustahik,
  updateMustahikStatus,
  getStoredTransactions,
  verifyTransaction,
  getStoredReports,
  saveReport,
  deleteReport,
  getStoredSettings,
  saveSettings,
  syncAllFromSupabase,
  getRealtimeInfo,
  useZiforaSync,
} from '../../services/dataStore';
import { uploadToCloudinary } from '../../services/cloudinaryService';
import { UserProfile, logout } from '../../services/authStore';
import {
  Program,
  ProgramType,
  WakafAsset,
  Mustahik,
  AsnafCategory,
  Transaction,
  DistributionReport,
} from '../../types';
import {
  formatRupiah,
  formatDateTimeID,
  getCategoryBadgeClass,
  getCategoryLabel,
} from '../../utils/format';
import { GeometricBackdrop } from '../../components/common/GeometricBackdrop';
import { ZiforaLogo } from '../../components/common/ZiforaLogo';
import { DocumentModal, DocumentModalData } from '../../components/common/DocumentModal';
import { LocationPickerMap } from '../../components/map/LocationPickerMap';
import { AnimatedNumber } from '../../components/common/MotionReveal';
import {
  DEFAULT_STATIC_QRIS,
  decodeQrisFromImageFile,
  parseQrisMetadata,
} from '../../utils/qris';
import { QrCodeSvg } from '../../components/common/QrCodeSvg';

interface AdminDashboardProps {
  currentUser: UserProfile;
}

type AdminTab = 'programs' | 'transactions' | 'assets' | 'mustahik' | 'reports' | 'settings';

const ASNAF_OPTIONS: { value: AsnafCategory; label: string }[] = [
  { value: 'fakir', label: 'Fakir' },
  { value: 'miskin', label: 'Miskin' },
  { value: 'amil', label: 'Amil' },
  { value: 'mualaf', label: 'Mualaf' },
  { value: 'riqab', label: 'Riqab' },
  { value: 'gharimin', label: 'Gharimin' },
  { value: 'fisabilillah', label: 'Fisabilillah' },
  { value: 'ibnu_sabil', label: 'Ibnu Sabil' },
];

function nowIso(): string {
  return new Date().toISOString();
}

function nowId(prefix: string): string {
  return `${prefix}-${Date.now()}`;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser }) => {
  useZiforaSync();
  const navigate = useNavigate();

  const programs = getStoredPrograms();
  const assets = getStoredAssets();
  const mustahikList = getStoredMustahik();
  const transactions = getStoredTransactions();
  const reports = getStoredReports();
  const settings = getStoredSettings();
  const realtimeInfo = getRealtimeInfo();

  const [activeTab, setActiveTab] = useState<AdminTab>('programs');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentModalData | null>(null);

  // Filters: Programs
  const [programSearch, setProgramSearch] = useState('');
  const [programCatFilter, setProgramCatFilter] = useState<'ALL' | ProgramType>('ALL');
  const [programStatusFilter, setProgramStatusFilter] = useState<'ALL' | Program['status']>('ALL');

  // Filters: Transactions
  const [trxSearch, setTrxSearch] = useState('');
  const [trxStatusFilter, setTrxStatusFilter] = useState<'ALL' | 'PENDING' | 'VERIFIED'>('ALL');
  const [trxCatFilter, setTrxCatFilter] = useState<'ALL' | ProgramType>('ALL');

  // Filters: Assets
  const [assetSearch, setAssetSearch] = useState('');
  const [assetStatusFilter, setAssetStatusFilter] = useState<'ALL' | WakafAsset['status']>('ALL');
  const [assetTypeFilter, setAssetTypeFilter] = useState<'ALL' | WakafAsset['asset_type']>('ALL');

  // Filters: Mustahik
  const [mstSearch, setMstSearch] = useState('');
  const [mstAsnafFilter, setMstAsnafFilter] = useState<'ALL' | AsnafCategory>('ALL');
  const [mstStatusFilter, setMstStatusFilter] = useState<'ALL' | Mustahik['verification_status']>(
    'ALL'
  );

  // Filters: Berita Acara Reports
  const [reportSearch, setReportSearch] = useState('');
  const [reportStatusFilter, setReportStatusFilter] = useState<string>('ALL');

  // Shared Modal Submit Status
  const [modalError, setModalError] = useState('');
  const [isSavingModal, setIsSavingModal] = useState(false);

  // Program Modal State (Create & Edit)
  const [showProgramModal, setShowProgramModal] = useState(false);
  const [editingProgramId, setEditingProgramId] = useState<string | null>(null);
  const [progSlug, setProgSlug] = useState<string>('');
  const [progCreatedAt, setProgCreatedAt] = useState<string>('');
  const [progCollected, setProgCollected] = useState<number>(0);
  const [progStatus, setProgStatus] = useState<Program['status']>('ACTIVE');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<ProgramType>('zakat');
  const [newSubcategory, setNewSubcategory] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTarget, setNewTarget] = useState<number>(100000000);
  const [newLocation, setNewLocation] = useState('');
  const [newLat, setNewLat] = useState<number>(-6.2088);
  const [newLng, setNewLng] = useState<number>(106.8456);
  const [newBeneficiaries, setNewBeneficiaries] = useState<number>(100);
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState('');

  // Wakaf Asset Modal State (Create & Edit)
  const [showAssetModal, setShowAssetModal] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);
  const [assetName, setAssetName] = useState('');
  const [assetType, setAssetType] = useState<WakafAsset['asset_type']>('produktif');
  const [assetLocation, setAssetLocation] = useState('');
  const [assetLat, setAssetLat] = useState<number>(-6.9175);
  const [assetLng, setAssetLng] = useState<number>(107.6191);
  const [assetValue, setAssetValue] = useState<number>(500000000);
  const [assetYield, setAssetYield] = useState<number>(0);
  const [assetArea, setAssetArea] = useState<number>(500);
  const [assetProgress, setAssetProgress] = useState<number>(0);
  const [assetStatus, setAssetStatus] = useState<WakafAsset['status']>('PROGRES');
  const [assetNazhir, setAssetNazhir] = useState('Nazhir ZIFORA');
  const [assetDesc, setAssetDesc] = useState('');
  const [assetPhotoUrl, setAssetPhotoUrl] = useState('');
  const [isUploadingAsset, setIsUploadingAsset] = useState(false);

  // Mustahik Modal State (Create & Edit)
  const [showMustahikModal, setShowMustahikModal] = useState(false);
  const [editingMstId, setEditingMstId] = useState<string | null>(null);
  const [mstName, setMstName] = useState('');
  const [mstNik, setMstNik] = useState('');
  const [mstAsnaf, setMstAsnaf] = useState<AsnafCategory>('fakir');
  const [mstCity, setMstCity] = useState('');
  const [mstProvince, setMstProvince] = useState('');
  const [mstLat, setMstLat] = useState<number>(-6.9147);
  const [mstLng, setMstLng] = useState<number>(107.6098);
  const [mstAmount, setMstAmount] = useState<number>(1500000);
  const [mstVerStatus, setMstVerStatus] = useState<Mustahik['verification_status']>('TERVERIFIKASI');
  const [mstStory, setMstStory] = useState('');

  // Berita Acara Modal State (Create & Edit)
  const [showReportModal, setShowReportModal] = useState(false);
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [repCreatedAt, setRepCreatedAt] = useState('');
  const [repDocNumber, setRepDocNumber] = useState('');
  const [repTitle, setRepTitle] = useState('');
  const [repDate, setRepDate] = useState('');
  const [repPartner, setRepPartner] = useState('');
  const [repAmount, setRepAmount] = useState('');
  const [repStatus, setRepStatus] = useState('Selesai Disalurkan');
  const [repSummary, setRepSummary] = useState('');

  // Platform Settings Form State
  const [goldPriceDraft, setGoldPriceDraft] = useState<number | null>(null);
  const [fitrahDraft, setFitrahDraft] = useState<number | null>(null);
  const [ratioDraft, setRatioDraft] = useState<number | null>(null);
  const [qrisPayloadDraft, setQrisPayloadDraft] = useState<string | null>(null);
  const [bankNameDraft, setBankNameDraft] = useState<string | null>(null);
  const [bankAccountDraft, setBankAccountDraft] = useState<string | null>(null);
  const [bankHolderDraft, setBankHolderDraft] = useState<string | null>(null);
  const [isDecodingQris, setIsDecodingQris] = useState(false);
  const [qrisDecodeMsg, setQrisDecodeMsg] = useState('');
  const [settingsSavedMsg, setSettingsSavedMsg] = useState('');

  const currentGoldPrice = goldPriceDraft ?? settings.gold_price_per_gram;
  const currentFitrah = fitrahDraft ?? settings.fitrah_per_soul;
  const currentRatio = ratioDraft ?? settings.disbursement_ratio_pct;
  const currentQrisPayload = qrisPayloadDraft ?? settings.qris_static_payload ?? DEFAULT_STATIC_QRIS;
  const currentBankName = bankNameDraft ?? settings.bank_name ?? '';
  const currentBankAccount = bankAccountDraft ?? settings.bank_account_number ?? '';
  const currentBankHolder = bankHolderDraft ?? settings.bank_account_holder ?? '';
  const currentQrisMeta = parseQrisMetadata(currentQrisPayload);

  // Aggregates aligned with public pages
  const totalCollected = programs.reduce((acc, p) => acc + p.collected_amount, 0);
  const totalDisbursed = Math.round((totalCollected * settings.disbursement_ratio_pct) / 100);
  const totalAssetValue = assets.reduce((acc, a) => acc + a.estimated_value, 0);
  const verifiedMustahikCount = mustahikList.filter(
    (m) => m.verification_status === 'TERVERIFIKASI'
  ).length;
  const verifiedTrxCount = transactions.filter((t) => t.status === 'VERIFIED').length;
  const pendingTrxCount = transactions.filter((t) => t.status === 'PENDING').length;

  // Filtered Views
  const pq = programSearch.trim().toLowerCase();
  const filteredPrograms = programs.filter((p) => {
    const matchSearch =
      !pq ||
      p.title.toLowerCase().includes(pq) ||
      p.location_name.toLowerCase().includes(pq) ||
      p.subcategory.toLowerCase().includes(pq);
    const matchCat = programCatFilter === 'ALL' || p.category === programCatFilter;
    const matchStatus = programStatusFilter === 'ALL' || p.status === programStatusFilter;
    return matchSearch && matchCat && matchStatus;
  });

  const tq = trxSearch.trim().toLowerCase();
  const filteredTransactions = transactions.filter((t) => {
    const matchSearch =
      !tq ||
      t.order_number.toLowerCase().includes(tq) ||
      t.donor_name.toLowerCase().includes(tq) ||
      t.donor_email.toLowerCase().includes(tq) ||
      t.program_title.toLowerCase().includes(tq);
    const matchStatus = trxStatusFilter === 'ALL' || t.status === trxStatusFilter;
    const matchCat = trxCatFilter === 'ALL' || t.program_type === trxCatFilter;
    return matchSearch && matchStatus && matchCat;
  });

  const aq = assetSearch.trim().toLowerCase();
  const filteredAssets = assets.filter((a) => {
    const matchSearch =
      !aq ||
      a.name.toLowerCase().includes(aq) ||
      a.location.toLowerCase().includes(aq) ||
      a.manager_nazhir.toLowerCase().includes(aq);
    const matchStatus = assetStatusFilter === 'ALL' || a.status === assetStatusFilter;
    const matchType = assetTypeFilter === 'ALL' || a.asset_type === assetTypeFilter;
    return matchSearch && matchStatus && matchType;
  });

  const mq = mstSearch.trim().toLowerCase();
  const filteredMustahik = mustahikList.filter((m) => {
    const matchSearch =
      !mq ||
      m.full_name.toLowerCase().includes(mq) ||
      m.city.toLowerCase().includes(mq) ||
      m.province.toLowerCase().includes(mq) ||
      m.nik_masked.toLowerCase().includes(mq);
    const matchAsnaf = mstAsnafFilter === 'ALL' || m.asnaf_category === mstAsnafFilter;
    const matchStatus = mstStatusFilter === 'ALL' || m.verification_status === mstStatusFilter;
    return matchSearch && matchAsnaf && matchStatus;
  });

  const rq = reportSearch.trim().toLowerCase();
  const filteredReports = reports.filter((r) => {
    const matchSearch =
      !rq ||
      r.title.toLowerCase().includes(rq) ||
      r.doc_number.toLowerCase().includes(rq) ||
      r.partner.toLowerCase().includes(rq);
    const matchStatus = reportStatusFilter === 'ALL' || r.status === reportStatusFilter;
    return matchSearch && matchStatus;
  });

  const buildMuzakiProfiles = () => {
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
          name: t.is_anonymous ? 'Donatur Anonim' : t.donor_name,
          email: t.donor_email,
          phone: t.donor_phone,
          total: t.status === 'VERIFIED' ? t.total_amount : 0,
          count: 1,
        });
      }
    });
    return Array.from(byEmail.values());
  };
  const muzakiProfiles = buildMuzakiProfiles();

  const handleManualSync = async () => {
    setIsRefreshing(true);
    await syncAllFromSupabase();
    setIsRefreshing(false);
  };

  const handleUploadImage = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onDone: (url: string) => void,
    setBusy: (b: boolean) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setModalError('');
    setUploadMessage('Mengunggah foto ke Cloudinary...');
    try {
      const res = await uploadToCloudinary(file);
      onDone(res.url);
      setUploadMessage('Foto berhasil diunggah ke Cloudinary CDN.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengunggah foto ke Cloudinary.';
      setUploadMessage(`Gagal: ${msg}`);
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const openNewProgramModal = () => {
    setModalError('');
    setEditingProgramId(null);
    setProgSlug('');
    setProgCreatedAt('');
    setProgCollected(0);
    setProgStatus('ACTIVE');
    setNewTitle('');
    setNewCategory('zakat');
    setNewSubcategory('');
    setNewDescription('');
    setNewTarget(100000000);
    setNewLocation('');
    setNewLat(-6.2088);
    setNewLng(106.8456);
    setNewBeneficiaries(100);
    setUploadedImageUrl('');
    setUploadMessage('');
    setShowProgramModal(true);
  };

  const openEditProgramModal = (p: Program) => {
    setModalError('');
    setEditingProgramId(p.id);
    setProgSlug(p.slug);
    setProgCreatedAt(p.created_at);
    setProgCollected(p.collected_amount);
    setProgStatus(p.status);
    setNewTitle(p.title);
    setNewCategory(p.category);
    setNewSubcategory(p.subcategory);
    setNewDescription(p.description);
    setNewTarget(p.target_amount);
    setNewLocation(p.location_name);
    setNewLat(p.latitude);
    setNewLng(p.longitude);
    setNewBeneficiaries(p.beneficiary_count);
    setUploadedImageUrl(p.image_url);
    setUploadMessage('');
    setShowProgramModal(true);
  };

  const handleSaveProgramSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingModal) return;
    setModalError('');
    setIsSavingModal(true);

    const baseSlug = newTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const resolvedSlug = editingProgramId
      ? progSlug || `${baseSlug || 'program'}-${editingProgramId}`
      : `${baseSlug || 'program'}-${Date.now().toString(36)}`;

    try {
      const prog: Program = {
        id: editingProgramId || nowId('prog'),
        title: newTitle.trim(),
        slug: resolvedSlug,
        category: newCategory,
        subcategory: newSubcategory.trim() || 'Program Penyaluran',
        description: newDescription.trim(),
        target_amount: newTarget,
        collected_amount: progCollected,
        image_url:
          uploadedImageUrl.trim() ||
          'https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?auto=format&fit=crop&w=800&q=80',
        location_name: newLocation.trim() || 'Indonesia',
        latitude: newLat,
        longitude: newLng,
        status: progStatus,
        beneficiary_count: newBeneficiaries,
        featured: false,
        created_at: progCreatedAt || nowIso(),
      };
      const res = await saveProgram(prog);
      if (!res.ok) {
        setModalError(res.error || 'Gagal menyimpan program ke Supabase.');
        return;
      }
      setShowProgramModal(false);
    } finally {
      setIsSavingModal(false);
    }
  };

  const handleToggleProgramStatus = (p: Program) => {
    const nextStatus: Program['status'] =
      p.status === 'ACTIVE' ? 'COMPLETED' : p.status === 'COMPLETED' ? 'PAUSED' : 'ACTIVE';
    void saveProgram({ ...p, status: nextStatus });
  };

  const openNewAssetModal = () => {
    setModalError('');
    setEditingAssetId(null);
    setAssetName('');
    setAssetType('produktif');
    setAssetLocation('');
    setAssetLat(-6.9175);
    setAssetLng(107.6191);
    setAssetValue(500000000);
    setAssetYield(0);
    setAssetArea(500);
    setAssetProgress(0);
    setAssetStatus('PROGRES');
    setAssetNazhir('Nazhir ZIFORA');
    setAssetDesc('');
    setAssetPhotoUrl('');
    setUploadMessage('');
    setShowAssetModal(true);
  };

  const openEditAssetModal = (a: WakafAsset) => {
    setModalError('');
    setEditingAssetId(a.id);
    setAssetName(a.name);
    setAssetType(a.asset_type);
    setAssetLocation(a.location);
    setAssetLat(a.latitude);
    setAssetLng(a.longitude);
    setAssetValue(a.estimated_value);
    setAssetYield(a.yield_monthly ?? 0);
    setAssetArea(a.area_sqm ?? 0);
    setAssetProgress(a.progress_percentage);
    setAssetStatus(a.status);
    setAssetNazhir(a.manager_nazhir);
    setAssetDesc(a.description);
    setAssetPhotoUrl(a.documentation_photos[0] || '');
    setUploadMessage('');
    setShowAssetModal(true);
  };

  const handleSaveAssetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingModal) return;
    setModalError('');
    setIsSavingModal(true);

    try {
      const asset: WakafAsset = {
        id: editingAssetId || nowId('asset'),
        name: assetName.trim(),
        asset_type: assetType,
        location: assetLocation.trim(),
        latitude: assetLat,
        longitude: assetLng,
        area_sqm: assetArea > 0 ? assetArea : undefined,
        estimated_value: assetValue,
        yield_monthly: assetYield > 0 ? assetYield : undefined,
        manager_nazhir: assetNazhir.trim() || 'Nazhir ZIFORA',
        documentation_photos: [
          assetPhotoUrl.trim() ||
            'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
        ],
        progress_percentage: Math.min(100, Math.max(0, assetProgress)),
        description: assetDesc.trim(),
        status: assetStatus,
        updated_at: nowIso(),
      };
      const res = await saveAsset(asset);
      if (!res.ok) {
        setModalError(res.error || 'Gagal menyimpan aset wakaf ke Supabase.');
        return;
      }
      setShowAssetModal(false);
    } finally {
      setIsSavingModal(false);
    }
  };

  const handleAdvanceAssetProgress = (asset: WakafAsset) => {
    const nextPct =
      asset.progress_percentage >= 100 ? 100 : Math.min(100, asset.progress_percentage + 25);
    const nextStatus: WakafAsset['status'] = nextPct >= 100 ? 'OPERASIONAL' : 'PROGRES';
    void saveAsset({
      ...asset,
      progress_percentage: nextPct,
      status: nextStatus,
      updated_at: nowIso(),
    });
  };

  const openNewMustahikModal = () => {
    setModalError('');
    setEditingMstId(null);
    setMstName('');
    setMstNik('');
    setMstAsnaf('fakir');
    setMstCity('');
    setMstProvince('');
    setMstLat(-6.9147);
    setMstLng(107.6098);
    setMstAmount(1500000);
    setMstVerStatus('TERVERIFIKASI');
    setMstStory('');
    setShowMustahikModal(true);
  };

  const openEditMustahikModal = (m: Mustahik) => {
    setModalError('');
    setEditingMstId(m.id);
    setMstName(m.full_name);
    setMstNik(m.nik_masked);
    setMstAsnaf(m.asnaf_category);
    setMstCity(m.city);
    setMstProvince(m.province);
    setMstLat(m.latitude);
    setMstLng(m.longitude);
    setMstAmount(m.assistance_received_amount);
    setMstVerStatus(m.verification_status);
    setMstStory(m.story);
    setShowMustahikModal(true);
  };

  const handleSaveMustahikSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingModal) return;
    setModalError('');
    setIsSavingModal(true);

    try {
      const item: Mustahik = {
        id: editingMstId || nowId('mst'),
        full_name: mstName.trim(),
        nik_masked: mstNik.trim() || '3204**********01',
        asnaf_category: mstAsnaf,
        city: mstCity.trim(),
        province: mstProvince.trim(),
        latitude: mstLat,
        longitude: mstLng,
        verification_status: mstVerStatus,
        assistance_received_amount: mstAmount,
        story: mstStory.trim(),
      };
      const res = await saveMustahik(item);
      if (!res.ok) {
        setModalError(res.error || 'Gagal menyimpan data mustahik ke Supabase.');
        return;
      }
      setShowMustahikModal(false);
    } finally {
      setIsSavingModal(false);
    }
  };

  const handleToggleMustahikStatus = (m: Mustahik) => {
    const nextStatus: Mustahik['verification_status'] =
      m.verification_status === 'TERVERIFIKASI'
        ? 'MENUNGGU'
        : m.verification_status === 'MENUNGGU'
          ? 'DITOLAK'
          : 'TERVERIFIKASI';
    void updateMustahikStatus(m.id, nextStatus);
  };

  const openNewReportModal = () => {
    setModalError('');
    setEditingReportId(null);
    setRepCreatedAt('');
    setRepDocNumber(`BA-ZFR-${new Date().getFullYear()}-${String(reports.length + 1).padStart(4, '0')}`);
    setRepTitle('');
    setRepDate(
      new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })
    );
    setRepPartner('');
    setRepAmount('Rp ');
    setRepStatus('Selesai Disalurkan');
    setRepSummary('');
    setShowReportModal(true);
  };

  const openEditReportModal = (r: DistributionReport) => {
    setModalError('');
    setEditingReportId(r.id);
    setRepCreatedAt(r.created_at);
    setRepDocNumber(r.doc_number);
    setRepTitle(r.title);
    setRepDate(r.report_date);
    setRepPartner(r.partner);
    setRepAmount(r.amount);
    setRepStatus(r.status);
    setRepSummary(r.summary);
    setShowReportModal(true);
  };

  const handleSaveReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingModal) return;
    setModalError('');
    setIsSavingModal(true);

    try {
      const rep: DistributionReport = {
        id: editingReportId || nowId('rep'),
        doc_number: repDocNumber.trim(),
        title: repTitle.trim(),
        report_date: repDate.trim(),
        partner: repPartner.trim(),
        amount: repAmount.trim(),
        status: repStatus,
        summary: repSummary.trim(),
        created_at: repCreatedAt || nowIso(),
      };
      const res = await saveReport(rep);
      if (!res.ok) {
        setModalError(res.error || 'Gagal menerbitkan berita acara ke Supabase.');
        return;
      }
      setShowReportModal(false);
    } finally {
      setIsSavingModal(false);
    }
  };

  const handleQrisImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setModalError('');
    setQrisDecodeMsg('');
    setIsDecodingQris(true);
    try {
      const payload = await decodeQrisFromImageFile(file);
      const meta = parseQrisMetadata(payload);
      setQrisPayloadDraft(payload);
      setQrisDecodeMsg(
        `QRIS terbaca: ${meta.merchantName || 'Merchant QRIS'}${meta.nmid ? ` (${meta.nmid})` : ''}. Klik "Simpan Pengaturan Real-Time" untuk mengaktifkan.`
      );
    } catch (err) {
      setModalError(err instanceof Error ? err.message : 'Gagal membaca kode QR dari gambar.');
    } finally {
      setIsDecodingQris(false);
    }
  };

  const handleSaveSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingModal) return;
    setSettingsSavedMsg('');
    setModalError('');
    setIsSavingModal(true);

    try {
      const normalizedQris = currentQrisPayload.trim();
      const qrisMeta = parseQrisMetadata(normalizedQris);
      if (!normalizedQris || !qrisMeta.isValid) {
        setModalError(
          'Payload QRIS statis tidak valid (checksum EMVCo/CRC-16 gagal). Unggah ulang gambar QRIS yang jelas atau klik Reset ke VONETIS.'
        );
        return;
      }

      const res = await saveSettings({
        id: 'default',
        gold_price_per_gram: Math.max(100000, currentGoldPrice),
        fitrah_per_soul: Math.max(10000, currentFitrah),
        disbursement_ratio_pct: Math.min(99, Math.max(50, currentRatio)),
        qris_static_payload: normalizedQris,
        qris_merchant_name: qrisMeta.merchantName || 'VONETIS',
        bank_name: currentBankName.trim(),
        bank_account_number: currentBankAccount.trim(),
        bank_account_holder: currentBankHolder.trim(),
        updated_at: nowIso(),
      });
      if (!res.ok) {
        setModalError(res.error || 'Gagal menyimpan pengaturan layanan ke Supabase.');
        return;
      }
      setSettingsSavedMsg('Pengaturan disimpan & langsung tersinkron ke seluruh halaman pengguna.');
      setTimeout(() => setSettingsSavedMsg(''), 3500);
    } finally {
      setIsSavingModal(false);
    }
  };

  const handleOpenReceipt = (trx: Transaction) => {
    setPreviewDoc({
      kind: 'certificate',
      orderNumber: trx.order_number,
      donorName: trx.is_anonymous ? 'Donatur Anonim' : trx.donor_name,
      programTitle: trx.program_title,
      programType: trx.program_type,
      totalAmount: trx.total_amount,
      createdAt: trx.verified_at || trx.created_at,
      notes: trx.notes,
      paymentProofUrl: trx.payment_proof_url,
      status: trx.status,
    });
  };

  const handleOpenReportDoc = (rep: DistributionReport) => {
    setPreviewDoc({
      kind: 'berita_acara',
      docNumber: rep.doc_number,
      title: rep.title,
      date: rep.report_date,
      partner: rep.partner,
      amount: rep.amount,
      status: rep.status,
      summary: rep.summary,
    });
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const tabMeta: Record<AdminTab, { title: string; subtitle: string }> = {
    programs: {
      title: 'Manajemen Program ZISWAF',
      subtitle: 'Kelola program zakat, wakaf, infak, dan sedekah yang tampil pada situs publik.',
    },
    transactions: {
      title: 'Verifikasi Pembayaran & QRIS',
      subtitle: 'Pantau buku kas real-time, mutasi QRIS Dinamis / transfer bank, dan kelola direktori muzaki.',
    },
    assets: {
      title: 'Portofolio Aset Wakaf Produktif',
      subtitle: 'Kelola valuasi, imbal hasil, progres fisik aset, dan koordinat pemetaan GIS.',
    },
    mustahik: {
      title: 'Data Mustahik & Pemetaan GIS',
      subtitle: 'Kelola profil 8 asnaf penerima manfaat, verifikasi lapangan, dan titik lokasi.',
    },
    reports: {
      title: 'Berita Acara Penyaluran',
      subtitle: 'Terbitkan laporan penyaluran resmi yang tampil di halaman Transparansi publik.',
    },
    settings: {
      title: 'Pengaturan Layanan, Nisab & QRIS',
      subtitle: 'Atur harga emas, zakat fitrah, QRIS Dinamis otomatis, dan rekening transfer bank.',
    },
  };

  const navGroups: {
    group: string;
    items: {
      id: AdminTab;
      label: string;
      icon: React.FC<{ className?: string }>;
      badge?: number;
      badgeTone?: 'amber' | 'neutral';
    }[];
  }[] = [
    {
      group: 'Operasional ZISWAF',
      items: [
        { id: 'programs', label: 'Program ZISWAF', icon: Layers, badge: programs.length },
        {
          id: 'transactions',
          label: 'Transaksi & QRIS',
          icon: Receipt,
          badge: pendingTrxCount > 0 ? pendingTrxCount : transactions.length,
          badgeTone: pendingTrxCount > 0 ? 'amber' : 'neutral',
        },
        { id: 'assets', label: 'Aset Wakaf', icon: Building2, badge: assets.length },
        { id: 'mustahik', label: 'Mustahik GIS', icon: Users, badge: mustahikList.length },
      ],
    },
    {
      group: 'Akuntabilitas & Sistem',
      items: [
        { id: 'reports', label: 'Berita Acara', icon: FileText, badge: reports.length },
        { id: 'settings', label: 'Pengaturan Layanan', icon: SlidersHorizontal },
      ],
    },
  ];

  const realtimeLabel =
    realtimeInfo.state === 'live'
      ? 'Realtime Terhubung'
      : realtimeInfo.state === 'connecting'
        ? 'Menghubungkan DB...'
        : realtimeInfo.state === 'error'
          ? 'DB Belum Dimigrasi'
          : 'Mode In-Memory';

  const selectTab = (tab: AdminTab) => {
    setActiveTab(tab);
    setConfirmDeleteKey(null);
    setModalError('');
    setSidebarOpen(false);
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    window.scrollTo(0, 0);
  };

  const errorBanner = modalError ? (
    <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
      {modalError}
    </div>
  ) : null;

  const renderSidebarBody = (isMobileDrawer = false) => (
    <div className="relative flex flex-col h-full bg-gradient-to-b from-[#0B1942] via-[#13265E] to-[#1A3175] text-white overflow-hidden">
      <GeometricBackdrop variant="banner" />

      {/* Sidebar Header */}
      <div className="relative z-10 px-5 h-16 flex items-center justify-between border-b border-white/10 flex-shrink-0">
        <div className="flex items-center space-x-3">
          <ZiforaLogo variant="dark" className="w-8 h-8 flex-shrink-0" />
          <div>
            <span className="font-display font-extrabold text-base tracking-tight text-white block leading-none">
              ZIFORA
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#9BB8EB]">
              Admin Panel
            </span>
          </div>
        </div>
        {isMobileDrawer && (
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="p-1.5 rounded-lg text-[#DCE7F9] hover:bg-white/10 transition"
            aria-label="Tutup menu admin"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Sidebar Navigation */}
      <nav aria-label="Navigasi Admin" className="relative z-10 flex-1 overflow-y-auto px-3.5 py-5 space-y-6">
        {navGroups.map((group) => (
          <div key={group.group} className="space-y-1.5">
            <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-[#8AAAE6]/80">
              {group.group}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-white text-[#13265E] shadow-md font-bold'
                        : 'text-[#DCE7F9] hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center space-x-2.5 min-w-0">
                      <Icon
                        className={`w-4 h-4 flex-shrink-0 ${
                          isActive ? 'text-[#1F3A8B]' : 'text-[#9BB8EB]'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && (
                      <span
                        className={`ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                          item.badgeTone === 'amber'
                            ? 'bg-amber-400 text-[#13265E]'
                            : isActive
                              ? 'bg-[#E8F0FC] text-[#1F3A8B]'
                              : 'bg-white/10 text-[#DCE7F9]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Sidebar Footer: Realtime, Profile & Actions */}
      <div className="relative z-10 p-4 border-t border-white/10 bg-[#0B1942]/45 space-y-3 flex-shrink-0">
        <div
          className={`flex items-center space-x-2 px-3 py-2 rounded-xl text-[11px] font-semibold border ${
            realtimeInfo.state === 'live'
              ? 'bg-emerald-500/15 text-emerald-100 border-emerald-300/30'
              : realtimeInfo.state === 'connecting'
                ? 'bg-blue-400/15 text-blue-100 border-blue-200/30'
                : 'bg-amber-500/15 text-amber-100 border-amber-300/30'
          }`}
          title={realtimeInfo.note || 'Status koneksi Supabase Realtime'}
        >
          <Radio
            className={`w-3.5 h-3.5 flex-shrink-0 ${
              realtimeInfo.state === 'live' ? 'animate-pulse text-emerald-300' : ''
            }`}
          />
          <span className="truncate">{realtimeLabel}</span>
        </div>

        <div className="px-3 py-2.5 rounded-xl bg-white/[0.06] border border-white/10 flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#1F3A8B] flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-4 h-4 text-[#DCE7F9]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold text-white truncate">{currentUser.email}</p>
            <p className="text-[10px] text-[#9BB8EB]">Administrator ZIFORA</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Link
            to="/"
            className="py-2 px-2.5 rounded-xl text-[11px] font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/15 flex items-center justify-center space-x-1.5 transition"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Situs Publik</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="py-2 px-2.5 rounded-xl text-[11px] font-semibold bg-white/10 hover:bg-rose-600 text-white border border-white/15 flex items-center justify-center space-x-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F7FC] text-[#111827]">
      {/* Desktop Sticky Left Sidebar */}
      <aside className="hidden lg:block w-72 flex-shrink-0 sticky top-0 h-screen border-r border-[#13265E]/15 shadow-lg z-30">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Slide-Over Left Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#0B1942]/60 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl z-10">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}

      {/* Right Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Admin Top Bar */}
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur border-b border-[#D2E3FF]/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center space-x-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#13265E] bg-[#EEF4FC] hover:bg-[#D2E3FF] transition flex-shrink-0"
              aria-label="Buka navigasi admin"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-lg font-extrabold font-display text-[#13265E] truncate">
                {tabMeta[activeTab].title}
              </h1>
              <p className="hidden sm:block text-[11px] text-gray-500 truncate">
                {tabMeta[activeTab].subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 flex-shrink-0">
            <button
              type="button"
              onClick={handleManualSync}
              className="py-2 px-3 rounded-xl bg-[#F5F8FE] hover:bg-[#E8F0FC] text-[#1F3A8B] border border-[#D2E3FF] text-xs font-bold inline-flex items-center space-x-1.5 transition"
              title="Sinkronkan ulang dari Supabase"
              aria-label="Sinkronkan dari Supabase"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">Sinkronkan</span>
            </button>
            <button
              type="button"
              onClick={openNewProgramModal}
              className="py-2 px-3.5 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] shadow-sm inline-flex items-center space-x-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Program</span>
            </button>
            <button
              type="button"
              onClick={openNewAssetModal}
              className="py-2 px-3.5 rounded-xl text-xs font-bold bg-[#E8F0FC] text-[#13265E] hover:bg-[#D2E3FF] border border-[#D2E3FF] inline-flex items-center space-x-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#1F3A8B]" />
              <span className="hidden sm:inline">Wakaf</span>
            </button>
          </div>
        </header>

        {/* Main Workspace Container */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {realtimeInfo.state === 'error' && realtimeInfo.note && (
            <div className="px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start justify-between gap-3">
              <div>
                <strong className="font-bold block">Database Belum Tersambung Penuh</strong>
                <span className="text-[11px] text-amber-800">
                  {realtimeInfo.note} — Pastikan password Postgres di .env telah diisi dan migrasi SQL sudah dijalankan.
                </span>
              </div>
              <button
                type="button"
                onClick={handleManualSync}
                className="px-3 py-1.5 rounded-xl bg-amber-900 text-white text-[11px] font-bold hover:bg-amber-950 whitespace-nowrap"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {/* 4 INTERACTIVE KPI CARDS (2x2 kiri-kanan on mobile) */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
            <button
              type="button"
              onClick={() => selectTab('programs')}
              className={`text-left bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl shadow-zifora border zifora-card-hover flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 ${
                activeTab === 'programs'
                  ? 'border-[#1F3A8B]/40 ring-2 ring-[#1F3A8B]/10'
                  : 'border-[#1F3A8B]/10'
              }`}
            >
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#E8F0FC] flex items-center justify-center text-[#1F3A8B] flex-shrink-0">
                <TrendingUp className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0 w-full">
                <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                  Dana Terhimpun
                </span>
                <span className="text-sm sm:text-xl font-black text-[#13265E] font-display block mt-0.5 truncate">
                  <AnimatedNumber value={totalCollected} format={formatRupiah} />
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#1F3A8B] font-medium block mt-0.5 truncate">
                  {programs.length} program • {settings.disbursement_ratio_pct}% disalurkan
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => selectTab('assets')}
              className={`text-left bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl shadow-zifora border zifora-card-hover flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 ${
                activeTab === 'assets'
                  ? 'border-[#1F3A8B]/40 ring-2 ring-[#1F3A8B]/10'
                  : 'border-[#1F3A8B]/10'
              }`}
            >
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#E8F0FC] flex items-center justify-center text-[#2749A3] flex-shrink-0">
                <Building2 className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0 w-full">
                <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                  Valuasi Wakaf
                </span>
                <span className="text-sm sm:text-xl font-black text-[#13265E] font-display block mt-0.5 truncate">
                  <AnimatedNumber value={totalAssetValue} format={formatRupiah} />
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#1F3A8B] font-medium block mt-0.5">
                  {assets.length} aset terdata
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => selectTab('mustahik')}
              className={`text-left bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl shadow-zifora border zifora-card-hover flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 ${
                activeTab === 'mustahik'
                  ? 'border-[#1F3A8B]/40 ring-2 ring-[#1F3A8B]/10'
                  : 'border-[#1F3A8B]/10'
              }`}
            >
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#E8F0FC] flex items-center justify-center text-[#1F3A8B] flex-shrink-0">
                <Users className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0 w-full">
                <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                  Mustahik GIS
                </span>
                <span className="text-sm sm:text-xl font-black text-[#13265E] font-display block mt-0.5">
                  {mustahikList.length} Penerima
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#1F3A8B] font-medium block mt-0.5">
                  {verifiedMustahikCount} terverifikasi asnaf
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => selectTab('transactions')}
              className={`text-left bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl shadow-zifora border zifora-card-hover flex flex-col sm:flex-row items-start sm:items-center gap-2.5 sm:gap-4 ${
                activeTab === 'transactions'
                  ? 'border-[#1F3A8B]/40 ring-2 ring-[#1F3A8B]/10'
                  : 'border-[#1F3A8B]/10'
              }`}
            >
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#E8F0FC] flex items-center justify-center text-[#1F3A8B] flex-shrink-0">
                <Receipt className="w-4 h-4 sm:w-6 sm:h-6" />
              </div>
              <div className="min-w-0 w-full">
                <span className="text-[10px] sm:text-[11px] text-gray-500 font-bold uppercase tracking-wider block">
                  Transaksi QRIS
                </span>
                <span className="text-sm sm:text-xl font-black text-[#13265E] font-display block mt-0.5">
                  {transactions.length} Invoice
                </span>
                <span className="text-[10px] sm:text-[11px] text-[#1F3A8B] font-medium block mt-0.5">
                  {verifiedTrxCount} lunas • {pendingTrxCount} menunggu
                </span>
              </div>
            </button>
          </div>

          <div key={activeTab} className="animate-pageEnter space-y-6">
          {/* TAB 1: PROGRAMS */}
        {activeTab === 'programs' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold font-display text-[#13265E]">
                  Manajemen Program ZISWAF
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Semua program tampil langsung di Beranda, Zakat, Wakaf, Infak, dan Peta GIS.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewProgramModal}
                className="py-2.5 px-4 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] inline-flex items-center space-x-1.5 self-start lg:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Program Baru</span>
              </button>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 p-3.5 rounded-2xl bg-[#F5F8FE] border border-[#D2E3FF]">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={programSearch}
                  onChange={(e) => setProgramSearch(e.target.value)}
                  placeholder="Cari judul program, subkategori, atau lokasi..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                />
              </div>
              <select
                value={programCatFilter}
                onChange={(e) => setProgramCatFilter(e.target.value as 'ALL' | ProgramType)}
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
                aria-label="Filter kategori program"
              >
                <option value="ALL">Semua Kategori</option>
                <option value="zakat">Zakat</option>
                <option value="wakaf">Wakaf</option>
                <option value="infak">Infak</option>
                <option value="sedekah">Sedekah</option>
              </select>
              <select
                value={programStatusFilter}
                onChange={(e) =>
                  setProgramStatusFilter(e.target.value as 'ALL' | Program['status'])
                }
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
                aria-label="Filter status program"
              >
                <option value="ALL">Semua Status</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="COMPLETED">COMPLETED</option>
                <option value="PAUSED">PAUSED</option>
              </select>
            </div>

            {filteredPrograms.length === 0 ? (
              <div className="py-12 text-center bg-[#F5F8FE] rounded-2xl border border-[#D2E3FF] space-y-2">
                <p className="text-sm font-bold text-[#13265E]">
                  {programs.length === 0
                    ? 'Belum ada program di database'
                    : 'Tidak ada program yang sesuai filter'}
                </p>
                <p className="text-xs text-gray-500">
                  Klik tombol “Tambah Program Baru” untuk mempublikasikan program pertama ke halaman pengguna.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F8FE] text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-4">Program</th>
                      <th className="py-3 px-4">Kategori</th>
                      <th className="py-3 px-4">Realisasi Dana</th>
                      <th className="py-3 px-4">Lokasi &amp; GIS</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredPrograms.map((p) => {
                      const pct =
                        p.target_amount > 0
                          ? Math.min(Math.round((p.collected_amount / p.target_amount) * 100), 100)
                          : 0;
                      const delKey = `prog:${p.id}`;
                      return (
                        <tr key={p.id} className="hover:bg-blue-50/40 transition">
                          <td className="py-3.5 px-4 flex items-center space-x-3 max-w-sm">
                            <img
                              src={p.image_url}
                              alt={p.title}
                              className="w-12 h-12 rounded-xl object-cover flex-shrink-0 border border-gray-200"
                            />
                            <div>
                              <span className="font-bold text-[#13265E] line-clamp-1">{p.title}</span>
                              <span className="text-[11px] text-gray-500 block">{p.subcategory}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase border ${getCategoryBadgeClass(
                                p.category
                              )}`}
                            >
                              {getCategoryLabel(p.category)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 min-w-[180px] tabular-nums">
                            <div className="flex justify-between text-[11px] mb-1">
                              <span className="font-mono font-bold text-[#13265E]">
                                {formatRupiah(p.collected_amount)}
                              </span>
                              <span className="font-bold text-[#1F3A8B]">{pct}%</span>
                            </div>
                            <div className="w-full bg-[#EEF4FC] rounded-full h-1.5 overflow-hidden">
                              <div
                                className="bg-gradient-to-r from-[#1F3A8B] to-[#4B79D4] h-1.5 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-gray-400 font-mono block mt-1">
                              Target: {formatRupiah(p.target_amount)}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span className="font-semibold text-gray-800 block">{p.location_name}</span>
                            <span className="text-[10px] text-gray-400 font-mono tabular-nums">
                              {p.latitude}, {p.longitude}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleProgramStatus(p)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                                p.status === 'ACTIVE'
                                  ? 'bg-[#E8F0FC] text-[#1F3A8B] hover:bg-[#D2E3FF]'
                                  : p.status === 'COMPLETED'
                                    ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                              title="Klik untuk mengganti status"
                            >
                              {p.status}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            {confirmDeleteKey === delKey ? (
                              <div className="inline-flex items-center space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteProgram(p.id);
                                    setConfirmDeleteKey(null);
                                  }}
                                  className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold hover:bg-rose-700"
                                >
                                  Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="px-2 py-1 rounded-lg bg-gray-100 text-gray-600 text-[11px] font-semibold"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center space-x-1">
                                <button
                                  type="button"
                                  onClick={() => openEditProgramModal(p)}
                                  className="p-1.5 rounded-lg text-[#1F3A8B] hover:bg-[#E8F0FC] transition"
                                  aria-label={`Edit ${p.title}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(delKey)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                                  aria-label={`Hapus ${p.title}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: TRANSACTIONS & MUZAKI */}
        {activeTab === 'transactions' && (
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 space-y-6">
              <div>
                <h2 className="text-lg font-bold font-display text-[#13265E]">
                  Verifikasi Pembayaran &amp; Buku Kas Real-Time
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Penghimpunan: {formatRupiah(totalCollected)} • Estimasi penyaluran (
                  {settings.disbursement_ratio_pct}%): {formatRupiah(totalDisbursed)}.
                </p>
              </div>

              <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 p-3.5 rounded-2xl bg-[#F5F8FE] border border-[#D2E3FF]">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={trxSearch}
                    onChange={(e) => setTrxSearch(e.target.value)}
                    placeholder="Cari nomor invoice, nama donatur, atau program..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                  />
                </div>
                <select
                  value={trxCatFilter}
                  onChange={(e) => setTrxCatFilter(e.target.value as 'ALL' | ProgramType)}
                  className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
                  aria-label="Filter kategori transaksi"
                >
                  <option value="ALL">Semua Kategori</option>
                  <option value="zakat">Zakat</option>
                  <option value="wakaf">Wakaf</option>
                  <option value="infak">Infak</option>
                  <option value="sedekah">Sedekah</option>
                </select>
                <select
                  value={trxStatusFilter}
                  onChange={(e) =>
                    setTrxStatusFilter(e.target.value as 'ALL' | 'PENDING' | 'VERIFIED')
                  }
                  className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
                  aria-label="Filter status transaksi"
                >
                  <option value="ALL">Semua Status</option>
                  <option value="PENDING">Menunggu</option>
                  <option value="VERIFIED">Terverifikasi</option>
                </select>
              </div>

              {filteredTransactions.length === 0 ? (
                <div className="py-12 text-center bg-[#F5F8FE] rounded-2xl border border-[#D2E3FF] text-xs text-gray-500">
                  Belum ada transaksi yang sesuai filter.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F8FE] text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                      <tr>
                        <th className="py-3 px-4">Invoice</th>
                        <th className="py-3 px-4">Donatur</th>
                        <th className="py-3 px-4">Program</th>
                        <th className="py-3 px-4">Nominal</th>
                        <th className="py-3 px-4">SS Bukti</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-center">Tindakan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredTransactions.map((trx) => (
                        <tr key={trx.id} className="hover:bg-blue-50/40 transition">
                          <td className="py-3 px-4 font-mono font-bold text-[#13265E]">
                            {trx.order_number}
                            <span className="block text-[10px] text-gray-400 font-sans font-normal">
                              {formatDateTimeID(trx.created_at)}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-gray-900 block">
                              {trx.donor_name}
                            </span>
                            <span className="text-[10px] text-gray-400 block">
                              {trx.donor_email} • {trx.donor_phone}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-medium text-gray-700 max-w-xs truncate">
                            {trx.program_title}
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums">
                            <span className="font-bold text-[#13265E] block">
                              {formatRupiah(trx.total_amount)}
                            </span>
                            <span className="text-[10px] text-[#1F3A8B]">
                              {trx.unique_code > 0
                                ? `Pokok ${formatRupiah(trx.base_amount)} (+${trx.unique_code})`
                                : trx.payment_method === 'MANUAL_TRANSFER'
                                  ? 'Transfer Bank (Nominal Persis)'
                                  : 'QRIS Dinamis (Nominal Persis)'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {trx.payment_proof_url ? (
                              <button
                                type="button"
                                onClick={() => handleOpenReceipt(trx)}
                                className="inline-flex items-center space-x-2 p-1 pr-2.5 rounded-xl bg-[#F0F6FE] hover:bg-[#D2E3FF] border border-[#D2E3FF] transition group"
                                title="Lihat screenshot bukti transfer donatur"
                              >
                                <img
                                  src={trx.payment_proof_url}
                                  alt={`SS ${trx.order_number}`}
                                  className="w-8 h-8 rounded-lg object-cover border border-white shadow-xs flex-shrink-0"
                                />
                                <span className="text-[10px] font-bold text-[#1F3A8B] whitespace-nowrap">
                                  Lihat SS
                                </span>
                              </button>
                            ) : (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-medium bg-gray-100 text-gray-400 whitespace-nowrap">
                                Tanpa SS
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold whitespace-nowrap ${
                                trx.status === 'VERIFIED'
                                  ? 'bg-[#E8F0FC] text-[#1F3A8B]'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {trx.status === 'VERIFIED' ? 'Terverifikasi' : 'Menunggu'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {trx.status === 'PENDING' ? (
                              <button
                                type="button"
                                onClick={() => verifyTransaction(trx.order_number)}
                                className="px-3 py-1.5 rounded-lg text-[11px] font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] transition shadow-sm whitespace-nowrap"
                              >
                                Verifikasi
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleOpenReceipt(trx)}
                                className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#F0F6FE] text-[#1F3A8B] hover:bg-[#D2E3FF] transition whitespace-nowrap"
                              >
                                {trx.payment_proof_url ? (
                                  <ImageIcon className="w-3.5 h-3.5" />
                                ) : (
                                  <FileText className="w-3.5 h-3.5" />
                                )}
                                <span>{trx.payment_proof_url ? 'Bukti & SS' : 'Bukti'}</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Muzaki Summary Grid */}
            {muzakiProfiles.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 space-y-5">
                <h3 className="text-base font-bold font-display text-[#13265E]">
                  Direktori Donatur &amp; Muzaki ({muzakiProfiles.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {muzakiProfiles.map((u) => (
                    <div
                      key={u.email}
                      className="p-5 rounded-2xl bg-[#F5F8FE] border border-[#D2E3FF] space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white text-[#1F3A8B] border border-[#D2E3FF]">
                          {u.total >= 1000000 ? 'Muzaki Utama' : 'Donatur Aktif'}
                        </span>
                        <span className="text-xs text-gray-400 tabular-nums">
                          {u.count}x Transaksi
                        </span>
                      </div>
                      <h4 className="font-bold text-sm text-[#13265E]">{u.name}</h4>
                      <p className="text-xs text-gray-500 truncate">
                        {u.email} • {u.phone}
                      </p>
                      <div className="pt-2 border-t border-blue-200/70 flex justify-between text-xs font-bold text-[#13265E] tabular-nums">
                        <span>Terverifikasi</span>
                        <span className="font-mono">{formatRupiah(u.total)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: WAKAF ASSETS */}
        {activeTab === 'assets' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold font-display text-[#13265E]">
                  Manajemen Aset Wakaf Produktif
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Tersinkron langsung ke halaman Wakaf Produktif &amp; Peta Sebaran GIS.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewAssetModal}
                className="py-2.5 px-4 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] flex items-center space-x-1.5 self-start"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Aset Wakaf</span>
              </button>
            </div>

            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 p-3.5 rounded-2xl bg-[#F5F8FE] border border-[#D2E3FF]">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={assetSearch}
                  onChange={(e) => setAssetSearch(e.target.value)}
                  placeholder="Cari nama aset, lokasi, atau nazhir..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                />
              </div>
              <select
                value={assetTypeFilter}
                onChange={(e) =>
                  setAssetTypeFilter(e.target.value as 'ALL' | WakafAsset['asset_type'])
                }
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
                aria-label="Filter tipe aset"
              >
                <option value="ALL">Semua Tipe</option>
                <option value="produktif">Produktif</option>
                <option value="tanah">Tanah</option>
                <option value="bangunan">Bangunan</option>
                <option value="klinik">Klinik</option>
                <option value="sumur">Sumur Air Bersih</option>
              </select>
              <select
                value={assetStatusFilter}
                onChange={(e) =>
                  setAssetStatusFilter(e.target.value as 'ALL' | WakafAsset['status'])
                }
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
                aria-label="Filter status aset"
              >
                <option value="ALL">Semua Status</option>
                <option value="PROGRES">PROGRES</option>
                <option value="OPERASIONAL">OPERASIONAL</option>
                <option value="SELESAI">SELESAI</option>
              </select>
            </div>

            {filteredAssets.length === 0 ? (
              <div className="py-12 text-center bg-[#F5F8FE] rounded-2xl border border-[#D2E3FF] text-xs text-gray-500">
                Belum ada aset wakaf yang terdaftar atau cocok dengan filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredAssets.map((asset) => {
                  const delKey = `asset:${asset.id}`;
                  return (
                    <div
                      key={asset.id}
                      className="rounded-3xl bg-[#F5F8FE] border border-[#D2E3FF] overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        <div className="relative h-44 bg-gray-100">
                          <img
                            src={
                              asset.documentation_photos[0] ||
                              'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80'
                            }
                            alt={asset.name}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-3 left-3 bg-[#13265E]/90 text-white text-[10px] font-bold uppercase px-2.5 py-1 rounded-md">
                            {asset.asset_type}
                          </span>
                          <span className="absolute top-3 right-3 bg-white/95 text-[#1F3A8B] text-[10px] font-bold px-2.5 py-1 rounded-md shadow-sm">
                            {asset.status}
                          </span>
                        </div>

                        <div className="p-5 space-y-3">
                          <h3 className="font-bold text-base text-[#13265E] leading-snug">
                            {asset.name}
                          </h3>
                          <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                            {asset.description}
                          </p>

                          <div>
                            <div className="flex justify-between text-[11px] font-bold mb-1">
                              <span className="text-gray-500">Progres Realisasi Fisik</span>
                              <span className="text-[#1F3A8B] tabular-nums">
                                {asset.progress_percentage}%
                              </span>
                            </div>
                            <div className="w-full bg-white rounded-full h-2 overflow-hidden border border-blue-200/60">
                              <div
                                className="bg-gradient-to-r from-[#1F3A8B] to-[#4B79D4] h-2 rounded-full transition-all"
                                style={{ width: `${asset.progress_percentage}%` }}
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-blue-200/70 tabular-nums">
                            <div>
                              <span className="text-[10px] text-gray-400 block">Valuasi Aset</span>
                              <strong className="text-[#13265E] font-mono">
                                {formatRupiah(asset.estimated_value)}
                              </strong>
                            </div>
                            <div>
                              <span className="text-[10px] text-gray-400 block">Lokasi</span>
                              <strong className="text-gray-800 line-clamp-1">{asset.location}</strong>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="px-5 py-3 bg-white/85 border-t border-[#D2E3FF] flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleAdvanceAssetProgress(asset)}
                          disabled={asset.progress_percentage >= 100}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                            asset.progress_percentage >= 100
                              ? 'bg-emerald-50 text-emerald-700 cursor-default'
                              : 'bg-[#1F3A8B] text-white hover:bg-[#13265E]'
                          }`}
                        >
                          {asset.progress_percentage >= 100
                            ? 'Operasional 100%'
                            : 'Tambah Progres +25%'}
                        </button>

                        {confirmDeleteKey === delKey ? (
                          <div className="inline-flex items-center space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                deleteAsset(asset.id);
                                setConfirmDeleteKey(null);
                              }}
                              className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold"
                            >
                              Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(null)}
                              className="px-2 py-1 rounded-lg bg-gray-100 text-gray-600 text-[11px] font-semibold"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center space-x-1">
                            <button
                              type="button"
                              onClick={() => openEditAssetModal(asset)}
                              className="p-1.5 rounded-lg text-[#1F3A8B] hover:bg-[#E8F0FC] transition"
                              aria-label={`Edit ${asset.name}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(delKey)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                              aria-label={`Hapus ${asset.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: MUSTAHIK & GIS */}
        {activeTab === 'mustahik' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold font-display text-[#13265E]">
                  Data Mustahik &amp; Koordinat GIS
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  NIK disamarkan untuk privasi; koordinat langsung terpetakan di Peta GIS pengguna.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewMustahikModal}
                className="py-2.5 px-4 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] flex items-center space-x-1.5 self-start"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Mustahik</span>
              </button>
            </div>

            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 p-3.5 rounded-2xl bg-[#F5F8FE] border border-[#D2E3FF]">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={mstSearch}
                  onChange={(e) => setMstSearch(e.target.value)}
                  placeholder="Cari nama mustahik, kota, provinsi, atau NIK..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                />
              </div>
              <select
                value={mstAsnafFilter}
                onChange={(e) => setMstAsnafFilter(e.target.value as 'ALL' | AsnafCategory)}
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
                aria-label="Filter asnaf"
              >
                <option value="ALL">Semua 8 Asnaf</option>
                {ASNAF_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <select
                value={mstStatusFilter}
                onChange={(e) =>
                  setMstStatusFilter(e.target.value as 'ALL' | Mustahik['verification_status'])
                }
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
                aria-label="Filter status verifikasi mustahik"
              >
                <option value="ALL">Semua Status</option>
                <option value="TERVERIFIKASI">TERVERIFIKASI</option>
                <option value="MENUNGGU">MENUNGGU</option>
                <option value="DITOLAK">DITOLAK</option>
              </select>
            </div>

            {filteredMustahik.length === 0 ? (
              <div className="py-12 text-center bg-[#F5F8FE] rounded-2xl border border-[#D2E3FF] text-xs text-gray-500">
                Belum ada data mustahik yang sesuai filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F8FE] text-gray-600 font-bold uppercase tracking-wider border-b border-gray-200">
                    <tr>
                      <th className="py-3 px-4">Nama &amp; NIK</th>
                      <th className="py-3 px-4">Asnaf</th>
                      <th className="py-3 px-4">Domisili &amp; GIS</th>
                      <th className="py-3 px-4">Bantuan</th>
                      <th className="py-3 px-4 text-center">Status</th>
                      <th className="py-3 px-4 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredMustahik.map((m) => {
                      const delKey = `mst:${m.id}`;
                      return (
                        <tr key={m.id} className="hover:bg-blue-50/40 transition">
                          <td className="py-3 px-4">
                            <span className="font-bold text-[#13265E] block">{m.full_name}</span>
                            <span className="text-[10px] text-gray-400 font-mono">
                              {m.nik_masked}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-50 text-rose-800 border border-rose-200">
                              {m.asnaf_category}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="font-semibold text-gray-800 block">
                              {m.city}, {m.province}
                            </span>
                            <span className="text-[10px] text-gray-400 font-mono inline-flex items-center space-x-1">
                              <MapPin className="w-3 h-3" />
                              <span>
                                {m.latitude}, {m.longitude}
                              </span>
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-[#13265E] tabular-nums">
                            {formatRupiah(m.assistance_received_amount)}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              type="button"
                              onClick={() => handleToggleMustahikStatus(m)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${
                                m.verification_status === 'TERVERIFIKASI'
                                  ? 'bg-[#E8F0FC] text-[#1F3A8B] hover:bg-[#D2E3FF]'
                                  : m.verification_status === 'MENUNGGU'
                                    ? 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                                    : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                              }`}
                              title="Klik untuk mengganti status verifikasi"
                            >
                              {m.verification_status}
                            </button>
                          </td>
                          <td className="py-3 px-4 text-center">
                            {confirmDeleteKey === delKey ? (
                              <div className="inline-flex items-center space-x-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    deleteMustahik(m.id);
                                    setConfirmDeleteKey(null);
                                  }}
                                  className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold"
                                >
                                  Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(null)}
                                  className="px-2 py-1 rounded-lg bg-gray-100 text-gray-600 text-[11px] font-semibold"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center space-x-1">
                                <button
                                  type="button"
                                  onClick={() => openEditMustahikModal(m)}
                                  className="p-1.5 rounded-lg text-[#1F3A8B] hover:bg-[#E8F0FC] transition"
                                  aria-label={`Edit ${m.full_name}`}
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteKey(delKey)}
                                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                                  aria-label={`Hapus ${m.full_name}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: BERITA ACARA PENYALURAN (Controls TransparansiPage docs!) */}
        {activeTab === 'reports' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold font-display text-[#13265E]">
                  Berita Acara Penyaluran Lapangan
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Dokumen resmi yang tampil real-time di bagian Berita Acara pada halaman Transparansi publik.
                </p>
              </div>
              <button
                type="button"
                onClick={openNewReportModal}
                className="py-2.5 px-4 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] flex items-center space-x-1.5 self-start"
              >
                <Plus className="w-4 h-4" />
                <span>Terbitkan Berita Acara</span>
              </button>
            </div>

            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3 p-3.5 rounded-2xl bg-[#F5F8FE] border border-[#D2E3FF]">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={reportSearch}
                  onChange={(e) => setReportSearch(e.target.value)}
                  placeholder="Cari nomor dokumen, judul berita acara, atau mitra..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 bg-white text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                />
              </div>
              <select
                value={reportStatusFilter}
                onChange={(e) => setReportStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
                aria-label="Filter status berita acara"
              >
                <option value="ALL">Semua Status</option>
                <option value="Selesai Disalurkan">Selesai Disalurkan</option>
                <option value="Operasional Penuh">Operasional Penuh</option>
                <option value="Tanggap Darurat">Tanggap Darurat</option>
              </select>
            </div>

            {filteredReports.length === 0 ? (
              <div className="py-12 text-center bg-[#F5F8FE] rounded-2xl border border-[#D2E3FF] text-xs text-gray-500">
                Belum ada dokumen berita acara penyaluran yang diterbitkan.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredReports.map((rep) => {
                  const delKey = `rep:${rep.id}`;
                  return (
                    <div
                      key={rep.id}
                      className="p-6 rounded-3xl bg-[#F5F8FE] border border-[#D2E3FF] flex flex-col justify-between space-y-4"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <span className="inline-block text-[10px] font-bold font-mono text-[#1F3A8B] bg-white px-2.5 py-0.5 rounded border border-[#D2E3FF]">
                            {rep.doc_number} • {rep.report_date}
                          </span>
                          <h3 className="font-bold text-base text-[#13265E] leading-snug pt-1">
                            {rep.title}
                          </h3>
                          <p className="text-xs text-gray-500">Mitra: {rep.partner}</p>
                        </div>
                        <span className="text-xs font-mono font-bold text-[#13265E] tabular-nums whitespace-nowrap">
                          {rep.amount}
                        </span>
                      </div>

                      <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                        {rep.summary}
                      </p>

                      <div className="pt-3 border-t border-blue-200/70 flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#1F3A8B]">{rep.status}</span>
                        {confirmDeleteKey === delKey ? (
                          <div className="inline-flex items-center space-x-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                deleteReport(rep.id);
                                setConfirmDeleteKey(null);
                              }}
                              className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-bold"
                            >
                              Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(null)}
                              className="px-2 py-1 rounded-lg bg-white text-gray-600 text-[11px] font-semibold"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center space-x-1">
                            <button
                              type="button"
                              onClick={() => handleOpenReportDoc(rep)}
                              className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-[#1F3A8B] border border-[#D2E3FF] hover:bg-[#E8F0FC]"
                            >
                              Pratinjau
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditReportModal(rep)}
                              className="p-1.5 rounded-lg text-[#1F3A8B] hover:bg-white transition"
                              aria-label={`Edit ${rep.title}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteKey(delKey)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition"
                              aria-label={`Hapus ${rep.title}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 6: PENGATURAN LAYANAN REALTIME */}
        {activeTab === 'settings' && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-zifora border border-[#1F3A8B]/10 max-w-3xl space-y-6">
            <div className="flex items-center space-x-3 pb-4 border-b border-gray-100">
              <div className="w-10 h-10 rounded-xl bg-[#E8F0FC] flex items-center justify-center text-[#1F3A8B]">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold font-display text-[#13265E]">
                  Parameter Kalkulator &amp; Transparansi Publik
                </h2>
                <p className="text-xs text-gray-500">
                  Nilai di bawah langsung mengatur perhitungan Nisab, Zakat Fitrah, dan Rasio Penyaluran di halaman pengguna secara real-time.
                </p>
              </div>
            </div>

            {settingsSavedMsg && (
              <div className="p-3.5 bg-[#E8F0FC] border border-[#D2E3FF] rounded-2xl text-xs text-[#13265E] flex items-center space-x-2 font-semibold animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 text-[#1F3A8B]" />
                <span>{settingsSavedMsg}</span>
              </div>
            )}

            {activeTab === 'settings' && errorBanner}

            <form onSubmit={handleSaveSettingsSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="set-gold"
                    className="block text-xs font-bold text-gray-700 uppercase mb-1.5"
                  >
                    Harga Emas per Gram (Rp)
                  </label>
                  <input
                    id="set-gold"
                    type="number"
                    min={100000}
                    step={5000}
                    value={currentGoldPrice}
                    onChange={(e) => setGoldPriceDraft(Math.max(100000, Number(e.target.value)))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-mono font-bold focus:ring-2 focus:ring-[#1F3A8B]"
                  />
                  <span className="text-[11px] text-gray-500 block mt-1 tabular-nums">
                    Nisab bulanan aktif: {formatRupiah((currentGoldPrice * 85) / 12)}
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="set-fitrah"
                    className="block text-xs font-bold text-gray-700 uppercase mb-1.5"
                  >
                    Nominal Zakat Fitrah / Jiwa (Rp)
                  </label>
                  <input
                    id="set-fitrah"
                    type="number"
                    min={10000}
                    step={1000}
                    value={currentFitrah}
                    onChange={(e) => setFitrahDraft(Math.max(10000, Number(e.target.value)))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-mono font-bold focus:ring-2 focus:ring-[#1F3A8B]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="set-ratio"
                  className="block text-xs font-bold text-gray-700 uppercase mb-1.5"
                >
                  Rasio Penyaluran ke Penerima Manfaat (%)
                </label>
                <div className="flex items-center space-x-4">
                  <input
                    id="set-ratio"
                    type="number"
                    min={50}
                    max={99}
                    value={currentRatio}
                    onChange={(e) =>
                      setRatioDraft(Math.min(99, Math.max(50, Number(e.target.value))))
                    }
                    className="w-28 px-4 py-2.5 rounded-xl border border-gray-300 text-sm font-mono font-bold focus:ring-2 focus:ring-[#1F3A8B]"
                  />
                  <span className="text-xs text-gray-600 tabular-nums">
                    Hak Operasional Amil: <strong>{100 - currentRatio}%</strong>
                  </span>
                </div>
              </div>

              {/* Section Kanal Pembayaran: Static-to-Dynamic QRIS + Transfer Bank */}
              <div className="pt-5 border-t border-gray-200 space-y-5">
                <div>
                  <h4 className="text-sm font-extrabold text-[#13265E] flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-[#1F3A8B]" />
                    Kanal Pembayaran QRIS Dinamis (Static-to-Dynamic)
                  </h4>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Sistem menyisipkan nominal pilihan donatur (EMVCo Tag 54 &amp; CRC-16 Tag 63) secara otomatis ke QRIS statis Anda. Aplikasi DANA, GoPay, OVO, ShopeePay, dan m-Banking langsung mengunci nominal transfer tanpa cek mutasi otomatis.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[auto_1fr] gap-5 items-start bg-[#F8FAFD] border border-[#D4E0F0] rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-col items-center">
                    <div className="bg-white p-2.5 rounded-xl border border-gray-200 shadow-xs">
                      <QrCodeSvg value={currentQrisPayload} size={136} />
                    </div>
                    <span
                      className={`mt-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        currentQrisMeta.isValid
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {currentQrisMeta.isValid ? (
                        <>
                          <CheckCircle2 className="w-3 h-3" /> Checksum Valid
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3 h-3" /> QRIS Tidak Valid
                        </>
                      )}
                    </span>
                  </div>

                  <div className="space-y-3 min-w-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                      <div className="bg-white border border-gray-200 rounded-xl px-3 py-2">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                          Nama Merchant
                        </span>
                        <span className="font-bold text-[#13265E] break-words">
                          {currentQrisMeta.merchantName || '-'}
                        </span>
                      </div>
                      <div className="bg-white border border-gray-200 rounded-xl px-3 py-2">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider block">
                          NMID QRIS
                        </span>
                        <span className="font-mono font-bold text-[#13265E] break-all">
                          {currentQrisMeta.nmid || '-'}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] cursor-pointer transition shadow-xs">
                        <Upload className="w-3.5 h-3.5" />
                        {isDecodingQris ? 'Membaca QR...' : 'Upload Foto QRIS Baru'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={isDecodingQris}
                          onChange={handleQrisImageUpload}
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setQrisPayloadDraft(DEFAULT_STATIC_QRIS);
                          setQrisDecodeMsg('Payload dikembalikan ke QRIS DANA Bisnis VONETIS.');
                          setModalError('');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Reset ke VONETIS
                      </button>
                    </div>

                    {qrisDecodeMsg && (
                      <div className="p-2.5 rounded-xl bg-[#EEF2FA] border border-[#D4E0F0] text-[11px] font-medium text-[#1F3A8B]">
                        {qrisDecodeMsg}
                      </div>
                    )}

                    <div>
                      <label className="block text-[11px] font-bold text-gray-700 mb-1">
                        String Payload EMVCo QRIS Statis
                      </label>
                      <textarea
                        rows={2}
                        value={currentQrisPayload}
                        onChange={(e) => {
                          setQrisPayloadDraft(e.target.value);
                          setQrisDecodeMsg('');
                        }}
                        placeholder="000201010211..."
                        className="w-full px-3 py-2 rounded-xl bg-white border border-gray-300 text-[11px] font-mono text-[#13265E] focus:outline-none focus:ring-2 focus:ring-[#1F3A8B]"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 space-y-3">
                  <div>
                    <h4 className="text-sm font-extrabold text-[#13265E] flex items-center gap-2">
                      <Landmark className="w-4 h-4 text-[#1F3A8B]" />
                      Rekening Transfer Bank Alternatif (Opsional)
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">
                      Jika diisi lengkap, halaman Checkout menampilkan tab Transfer Bank dengan nominal transfer persis sesuai input donatur (tanpa kode acak). Kosongkan jika hanya memakai QRIS Dinamis.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Nama Bank / E-Wallet
                      </label>
                      <input
                        type="text"
                        value={currentBankName}
                        onChange={(e) => setBankNameDraft(e.target.value)}
                        placeholder="cth: Bank BSI / BCA / DANA"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-[#13265E] focus:outline-none focus:ring-2 focus:ring-[#1F3A8B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Nomor Rekening / VA
                      </label>
                      <input
                        type="text"
                        value={currentBankAccount}
                        onChange={(e) => setBankAccountDraft(e.target.value)}
                        placeholder="cth: 7123456789"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-mono font-semibold text-[#13265E] focus:outline-none focus:ring-2 focus:ring-[#1F3A8B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Atas Nama Pemilik
                      </label>
                      <input
                        type="text"
                        value={currentBankHolder}
                        onChange={(e) => setBankHolderDraft(e.target.value)}
                        placeholder="cth: VONETIS"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-[#13265E] focus:outline-none focus:ring-2 focus:ring-[#1F3A8B]"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSavingModal}
                  className="py-2.5 px-6 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] disabled:opacity-60 transition shadow-sm"
                >
                  {isSavingModal ? 'Menyimpan...' : 'Simpan Pengaturan Real-Time'}
                </button>
              </div>
            </form>
          </div>
        )}
          </div>
        </div>
      </div>

      {/* MODAL: PROGRAM ZISWAF (CREATE & EDIT) */}
      {showProgramModal && (
        <div
          className="fixed inset-0 z-50 bg-[#13265E]/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto space-y-5 animate-modalIn">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-xl font-bold text-[#13265E] font-display tracking-tight">
                {editingProgramId ? 'Edit Program ZISWAF' : 'Tambah Program ZISWAF'}
              </h3>
              <button
                type="button"
                onClick={() => setShowProgramModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100"
                aria-label="Tutup modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProgramSubmit} className="space-y-4">
              {errorBanner}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Judul Program
                </label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Beasiswa Pendidikan Santri"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Kategori
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ProgramType)}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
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
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
                    required
                  />
                </div>
              </div>

              <div className="p-4 bg-[#F0F6FE] rounded-2xl border border-[#1F3A8B]/20 space-y-2">
                <label className="block text-xs font-bold text-[#13265E] uppercase flex items-center space-x-1.5">
                  <Upload className="w-4 h-4 text-[#1F3A8B]" />
                  <span>Unggah Foto Dokumentasi (Cloudinary)</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUploadImage(e, setUploadedImageUrl, setIsUploading)}
                  className="w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#1F3A8B] file:text-white hover:file:bg-[#13265E]"
                />
                <input
                  type="url"
                  value={uploadedImageUrl}
                  onChange={(e) => setUploadedImageUrl(e.target.value)}
                  placeholder="Atau tempel URL gambar HTTPS..."
                  className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                />
                {uploadMessage && (
                  <p
                    className={`text-[11px] font-semibold ${
                      uploadMessage.startsWith('Gagal') ? 'text-rose-600' : 'text-[#1F3A8B]'
                    }`}
                  >
                    {uploadMessage}
                  </p>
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
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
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
                    step={500000}
                    value={newTarget}
                    onChange={(e) => setNewTarget(Math.max(0, Number(e.target.value)))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Sasaran Jiwa
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newBeneficiaries}
                    onChange={(e) => setNewBeneficiaries(Math.max(1, Number(e.target.value)))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Nama Wilayah Program
                  </label>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={(e) => setNewLocation(e.target.value)}
                    placeholder="Contoh: Bandung, Jawa Barat (otomatis terisi saat klik peta)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                    required
                  />
                </div>
                <LocationPickerMap
                  latitude={newLat}
                  longitude={newLng}
                  locationLabel={newLocation}
                  onChangeLocation={({ lat, lng, suggestedLabel }) => {
                    setNewLat(lat);
                    setNewLng(lng);
                    if (suggestedLabel) setNewLocation(suggestedLabel);
                  }}
                />
              </div>

              <div className="pt-4 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowProgramModal(false)}
                  className="py-2.5 px-4 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUploading || isSavingModal}
                  className="py-2.5 px-6 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] disabled:opacity-60 transition shadow-sm"
                >
                  {isSavingModal
                    ? 'Menyimpan...'
                    : editingProgramId
                      ? 'Simpan Perubahan'
                      : 'Publikasikan Program'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ASET WAKAF (CREATE & EDIT) */}
      {showAssetModal && (
        <div
          className="fixed inset-0 z-50 bg-[#13265E]/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto space-y-5 animate-modalIn">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-xl font-bold text-[#13265E] font-display tracking-tight">
                {editingAssetId ? 'Edit Aset Wakaf Produktif' : 'Tambah Aset Wakaf Produktif'}
              </h3>
              <button
                type="button"
                onClick={() => setShowAssetModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAssetSubmit} className="space-y-4">
              {errorBanner}
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Nama Aset Wakaf
                </label>
                <input
                  type="text"
                  value={assetName}
                  onChange={(e) => setAssetName(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:ring-2 focus:ring-[#1F3A8B]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Tipe Aset
                  </label>
                  <select
                    value={assetType}
                    onChange={(e) => setAssetType(e.target.value as WakafAsset['asset_type'])}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-xs"
                  >
                    <option value="produktif">Produktif</option>
                    <option value="tanah">Tanah</option>
                    <option value="bangunan">Bangunan</option>
                    <option value="klinik">Klinik</option>
                    <option value="sumur">Sumur Air Bersih</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Status
                  </label>
                  <select
                    value={assetStatus}
                    onChange={(e) => setAssetStatus(e.target.value as WakafAsset['status'])}
                    className="w-full px-3 py-2.5 rounded-xl border border-gray-300 text-xs"
                  >
                    <option value="PROGRES">PROGRES</option>
                    <option value="OPERASIONAL">OPERASIONAL</option>
                    <option value="SELESAI">SELESAI</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Progres (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={assetProgress}
                    onChange={(e) =>
                      setAssetProgress(Math.min(100, Math.max(0, Number(e.target.value))))
                    }
                    className="w-full px-3 py-2.5 rounded-xl border text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Nazhir Pengelola
                </label>
                <input
                  type="text"
                  value={assetNazhir}
                  onChange={(e) => setAssetNazhir(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm"
                  required
                />
              </div>

              <div className="p-4 bg-[#F0F6FE] rounded-2xl border border-[#1F3A8B]/20 space-y-2">
                <label className="block text-xs font-bold text-[#13265E] uppercase flex items-center space-x-1.5">
                  <Upload className="w-4 h-4 text-[#1F3A8B]" />
                  <span>Foto Aset (Cloudinary)</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleUploadImage(e, setAssetPhotoUrl, setIsUploadingAsset)}
                  className="w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#1F3A8B] file:text-white"
                />
                <input
                  type="url"
                  value={assetPhotoUrl}
                  onChange={(e) => setAssetPhotoUrl(e.target.value)}
                  placeholder="Atau tempel URL foto aset HTTPS..."
                  className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                />
                {uploadMessage && (
                  <p
                    className={`text-[11px] font-semibold ${
                      uploadMessage.startsWith('Gagal') ? 'text-rose-600' : 'text-[#1F3A8B]'
                    }`}
                  >
                    {uploadMessage}
                  </p>
                )}
                {assetPhotoUrl && (
                  <img
                    src={assetPhotoUrl}
                    alt="Pratinjau foto aset"
                    className="w-full h-28 object-cover rounded-xl border mt-2"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Deskripsi Aset
                </label>
                <textarea
                  rows={2}
                  value={assetDesc}
                  onChange={(e) => setAssetDesc(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl border border-gray-300 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Valuasi (Rp)
                  </label>
                  <input
                    type="number"
                    value={assetValue}
                    onChange={(e) => setAssetValue(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Imbal Hasil / Bln
                  </label>
                  <input
                    type="number"
                    value={assetYield}
                    onChange={(e) => setAssetYield(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Luas (m²)
                  </label>
                  <input
                    type="number"
                    value={assetArea}
                    onChange={(e) => setAssetArea(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                    Nama Lokasi Aset Wakaf
                  </label>
                  <input
                    type="text"
                    value={assetLocation}
                    onChange={(e) => setAssetLocation(e.target.value)}
                    placeholder="Contoh: Pandeglang, Banten (otomatis terisi saat klik peta)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                    required
                  />
                </div>
                <LocationPickerMap
                  latitude={assetLat}
                  longitude={assetLng}
                  locationLabel={assetLocation}
                  onChangeLocation={({ lat, lng, suggestedLabel }) => {
                    setAssetLat(lat);
                    setAssetLng(lng);
                    if (suggestedLabel) setAssetLocation(suggestedLabel);
                  }}
                />
              </div>

              <div className="pt-4 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowAssetModal(false)}
                  className="py-2.5 px-4 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isUploadingAsset || isSavingModal}
                  className="py-2.5 px-6 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] disabled:opacity-60"
                >
                  {isSavingModal
                    ? 'Menyimpan...'
                    : editingAssetId
                      ? 'Simpan Perubahan'
                      : 'Simpan Aset'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: MUSTAHIK GIS (CREATE & EDIT) */}
      {showMustahikModal && (
        <div
          className="fixed inset-0 z-50 bg-[#13265E]/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto space-y-5 animate-modalIn">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-xl font-bold text-[#13265E] font-display tracking-tight">
                {editingMstId ? 'Edit Data Mustahik' : 'Tambah Data Mustahik'}
              </h3>
              <button
                type="button"
                onClick={() => setShowMustahikModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveMustahikSubmit} className="space-y-4">
              {errorBanner}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    value={mstName}
                    onChange={(e) => setMstName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    NIK Tersamar
                  </label>
                  <input
                    type="text"
                    value={mstNik}
                    onChange={(e) => setMstNik(e.target.value)}
                    placeholder="3204**********01"
                    className="w-full px-3.5 py-2 rounded-xl border text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Asnaf
                  </label>
                  <select
                    value={mstAsnaf}
                    onChange={(e) => setMstAsnaf(e.target.value as AsnafCategory)}
                    className="w-full px-3 py-2 rounded-xl border text-xs"
                  >
                    {ASNAF_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Status
                  </label>
                  <select
                    value={mstVerStatus}
                    onChange={(e) =>
                      setMstVerStatus(e.target.value as Mustahik['verification_status'])
                    }
                    className="w-full px-3 py-2 rounded-xl border text-xs"
                  >
                    <option value="TERVERIFIKASI">TERVERIFIKASI</option>
                    <option value="MENUNGGU">MENUNGGU</option>
                    <option value="DITOLAK">DITOLAK</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Bantuan (Rp)
                  </label>
                  <input
                    type="number"
                    value={mstAmount}
                    onChange={(e) => setMstAmount(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                    required
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                      Kota / Kabupaten
                    </label>
                    <input
                      type="text"
                      value={mstCity}
                      onChange={(e) => setMstCity(e.target.value)}
                      placeholder="Otomatis dari peta"
                      className="w-full px-3 py-2 rounded-xl border text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-gray-700 uppercase mb-1">
                      Provinsi
                    </label>
                    <input
                      type="text"
                      value={mstProvince}
                      onChange={(e) => setMstProvince(e.target.value)}
                      placeholder="Otomatis dari peta"
                      className="w-full px-3 py-2 rounded-xl border text-xs focus:ring-2 focus:ring-[#1F3A8B]"
                      required
                    />
                  </div>
                </div>
                <LocationPickerMap
                  latitude={mstLat}
                  longitude={mstLng}
                  locationLabel={[mstCity, mstProvince].filter(Boolean).join(', ')}
                  onChangeLocation={({ lat, lng, suggestedCity, suggestedProvince }) => {
                    setMstLat(lat);
                    setMstLng(lng);
                    if (suggestedCity) setMstCity(suggestedCity);
                    if (suggestedProvince) setMstProvince(suggestedProvince);
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Profil Kebutuhan
                </label>
                <textarea
                  rows={2}
                  value={mstStory}
                  onChange={(e) => setMstStory(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border text-xs"
                  required
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowMustahikModal(false)}
                  className="py-2 px-4 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingModal}
                  className="py-2 px-5 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] disabled:opacity-60"
                >
                  {isSavingModal
                    ? 'Menyimpan...'
                    : editingMstId
                      ? 'Simpan Perubahan'
                      : 'Simpan Mustahik'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: BERITA ACARA PENYALURAN (CREATE & EDIT) */}
      {showReportModal && (
        <div
          className="fixed inset-0 z-50 bg-[#13265E]/60 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-gray-200 max-h-[90vh] overflow-y-auto space-y-5 animate-modalIn">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h3 className="text-xl font-bold text-[#13265E] font-display tracking-tight">
                {editingReportId ? 'Edit Berita Acara' : 'Terbitkan Berita Acara'}
              </h3>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveReportSubmit} className="space-y-4">
              {errorBanner}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Nomor Dokumen
                  </label>
                  <input
                    type="text"
                    value={repDocNumber}
                    onChange={(e) => setRepDocNumber(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border text-xs font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Tanggal Penyaluran
                  </label>
                  <input
                    type="text"
                    value={repDate}
                    onChange={(e) => setRepDate(e.target.value)}
                    placeholder="Contoh: 29 November 2026"
                    className="w-full px-3.5 py-2 rounded-xl border text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Judul Berita Acara
                </label>
                <input
                  type="text"
                  value={repTitle}
                  onChange={(e) => setRepTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Mitra / Lembaga
                  </label>
                  <input
                    type="text"
                    value={repPartner}
                    onChange={(e) => setRepPartner(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Nilai Realisasi
                  </label>
                  <input
                    type="text"
                    value={repAmount}
                    onChange={(e) => setRepAmount(e.target.value)}
                    placeholder="Rp 50.000.000"
                    className="w-full px-3 py-2 rounded-xl border text-xs font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                    Status
                  </label>
                  <select
                    value={repStatus}
                    onChange={(e) => setRepStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border text-xs"
                  >
                    <option value="Selesai Disalurkan">Selesai Disalurkan</option>
                    <option value="Operasional Penuh">Operasional Penuh</option>
                    <option value="Tanggap Darurat">Tanggap Darurat</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                  Ringkasan Pelaksanaan
                </label>
                <textarea
                  rows={3}
                  value={repSummary}
                  onChange={(e) => setRepSummary(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border text-xs"
                  required
                />
              </div>

              <div className="pt-3 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="py-2 px-4 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSavingModal}
                  className="py-2 px-5 rounded-xl text-xs font-bold bg-[#1F3A8B] text-white hover:bg-[#13265E] disabled:opacity-60"
                >
                  {isSavingModal ? 'Menyimpan...' : editingReportId ? 'Simpan Perubahan' : 'Terbitkan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Pratinjau Dokumen / Kwitansi */}
      <DocumentModal document={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
