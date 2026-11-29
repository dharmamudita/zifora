import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const PROGRAMS = [
  {
    id: 'prog-uin-zakat-beasiswa',
    title: 'Beasiswa Zakat Mahasiswa Berprestasi UIN RIL & Santri Lampung',
    slug: 'beasiswa-zakat-uin-ril-lampung',
    category: 'zakat',
    subcategory: 'Pendidikan',
    description:
      'Program penyaluran zakat maal untuk subsidi UKT, biaya riset tugas akhir, dan kebutuhan hidup mahasiswa prasejahtera di lingkungan UIN Raden Intan Lampung serta pesantren mitra di Bandar Lampung.',
    target_amount: 75000000n,
    collected_amount: 0n,
    image_url:
      'https://res.cloudinary.com/cfjsfzq2/image/upload/v1795963647/zifora_programs/uin_ril_prog_beasiswa_uin.jpg',
    location_name: 'Sukarame, Kota Bandar Lampung',
    latitude: -5.38024,
    longitude: 105.30476,
    status: 'ACTIVE',
    beneficiary_count: 50,
    featured: true,
    created_at: new Date('2026-11-29T09:00:00.000Z'),
  },
  {
    id: 'prog-uin-wakaf-sumur',
    title: 'Wakaf Uang Sumur Air Bersih Tenaga Surya Masjid Kampus & Desa Mitra',
    slug: 'wakaf-sumur-tenaga-surya-lampung',
    category: 'wakaf',
    subcategory: 'Green Economy',
    description:
      'Penghimpunan wakaf uang produktif untuk pembangunan sistem filtrasi air bersih dan pompa tenaga surya ramah lingkungan di kawasan rawan air bersih wilayah Pesawaran dan pinggiran Bandar Lampung.',
    target_amount: 120000000n,
    collected_amount: 0n,
    image_url:
      'https://res.cloudinary.com/cfjsfzq2/image/upload/v1795963648/zifora_programs/uin_ril_prog_wakaf_sumur.jpg',
    location_name: 'Gedong Tataan, Kabupaten Pesawaran',
    latitude: -5.44193,
    longitude: 105.02633,
    status: 'ACTIVE',
    beneficiary_count: 350,
    featured: true,
    created_at: new Date('2026-11-29T08:00:00.000Z'),
  },
  {
    id: 'prog-uin-infak-umkm',
    title: 'Infak Pemberdayaan Warung Berkah & UMKM Kaki Lima Sekitar UIN RIL',
    slug: 'infak-umkm-warung-berkah-uin-ril',
    category: 'infak',
    subcategory: 'Ekonomi',
    description:
      'Bantuan modal usaha bergulir tanpa bunga (Qardhul Hasan) serta renovasi gerobak dagang halal bagi pelaku usaha mikro dan pedagang kecil di koridor Sukarame, Kota Bandar Lampung.',
    target_amount: 50000000n,
    collected_amount: 0n,
    image_url:
      'https://res.cloudinary.com/cfjsfzq2/image/upload/v1795963649/zifora_programs/uin_ril_prog_infak_umkm.jpg',
    location_name: 'Korpri Jaya, Sukarame, Bandar Lampung',
    latitude: -5.37985,
    longitude: 105.2921,
    status: 'ACTIVE',
    beneficiary_count: 25,
    featured: true,
    created_at: new Date('2026-11-29T07:00:00.000Z'),
  },
  {
    id: 'prog-uin-sedekah-subuh',
    title: 'Sedekah Subuh Berkah & Jumat Sehat Mahasiswa Rantau Lampung',
    slug: 'sedekah-subuh-mahasiswa-lampung',
    category: 'sedekah',
    subcategory: 'Sosial & Pangan',
    description:
      'Gerakan sedekah harian mulai Rp10.000 via QRIS Dinamis untuk penyediaan 100 porsi makanan bergizi gratis setiap pagi dan dukungan paket sembako warga dhuafa di sekitar kampus.',
    target_amount: 30000000n,
    collected_amount: 0n,
    image_url:
      'https://res.cloudinary.com/cfjsfzq2/image/upload/v1795963650/zifora_programs/uin_ril_prog_sedekah_pangan.jpg',
    location_name: 'Way Halim, Kota Bandar Lampung',
    latitude: -5.38234,
    longitude: 105.27469,
    status: 'ACTIVE',
    beneficiary_count: 200,
    featured: false,
    created_at: new Date('2026-11-28T05:15:00.000Z'),
  },
];

const WAKAF_ASSETS = [
  {
    id: 'asset-uin-minimarket-halal',
    name: 'Minimarket & Inkubator UMKM Halal UIN RIL',
    asset_type: 'produktif',
    location: 'Sukarame, Kota Bandar Lampung',
    latitude: -5.38065,
    longitude: 105.3029,
    area_sqm: 180,
    estimated_value: 0n,
    yield_monthly: null,
    manager_nazhir: 'Lembaga Nazhir ZIFORA Lampung',
    documentation_photos: [
      'https://res.cloudinary.com/cfjsfzq2/image/upload/v1795963651/zifora_programs/uin_ril_asset_minimarket_halal.jpg',
    ],
    progress_percentage: 0,
    description:
      'Rencana unit usaha ritel produk UMKM binaan kampus yang dikelola berbasis wakaf produktif di kawasan Sukarame; surplus hasil usaha dialokasikan untuk beasiswa mahasiswa mustahik.',
    status: 'PROGRES',
    updated_at: new Date('2026-11-29T08:30:00.000Z'),
  },
  {
    id: 'asset-uin-hidroponik-surya',
    name: 'Greenhouse Hidroponik & Sumur Wakaf Tenaga Surya Natar',
    asset_type: 'sumur',
    location: 'Natar, Kabupaten Lampung Selatan',
    latitude: -5.31882,
    longitude: 105.19281,
    area_sqm: 400,
    estimated_value: 0n,
    yield_monthly: null,
    manager_nazhir: 'Nazhir ZIFORA Mitra Tani',
    documentation_photos: [
      'https://res.cloudinary.com/cfjsfzq2/image/upload/v1795963653/zifora_programs/uin_ril_asset_sumur_agroforestri.jpg',
    ],
    progress_percentage: 0,
    description:
      'Rencana infrastruktur rumah kaca hidroponik dan sumur irigasi tenaga surya untuk ketahanan pangan petani binaan serta sumber air bersih warga sekitar Lampung Selatan.',
    status: 'PROGRES',
    updated_at: new Date('2026-11-29T08:00:00.000Z'),
  },
];

const MUSTAHIK_LIST = [
  {
    id: 'mst-uin-01',
    full_name: 'Ahmad Fauzi',
    nik_masked: '1871**********04',
    asnaf_category: 'fisabilillah',
    city: 'Kota Bandar Lampung',
    province: 'Lampung',
    latitude: -5.3791,
    longitude: 105.3059,
    verification_status: 'MENUNGGU',
    assistance_received_amount: 0n,
    story:
      'Mahasiswa tingkat akhir UIN RIL asal keluarga petani yang membutuhkan dukungan pelunasan UKT dan riset skripsi ekonomi syariah.',
  },
  {
    id: 'mst-uin-02',
    full_name: 'Siti Aminah',
    nik_masked: '1801**********12',
    asnaf_category: 'miskin',
    city: 'Lampung Selatan',
    province: 'Lampung',
    latitude: -5.3214,
    longitude: 105.1956,
    verification_status: 'MENUNGGU',
    assistance_received_amount: 0n,
    story:
      'Ibu rumah tangga tulang punggung keluarga yang merintis usaha kue basah rumahan dan membutuhkan tambahan modal serta etalase produksi halal.',
  },
  {
    id: 'mst-uin-03',
    full_name: 'Darmanto',
    nik_masked: '1809**********09',
    asnaf_category: 'fakir',
    city: 'Kabupaten Pesawaran',
    province: 'Lampung',
    latitude: -5.4432,
    longitude: 105.0285,
    verification_status: 'MENUNGGU',
    assistance_received_amount: 0n,
    story:
      'Lansia prasejahtera yang sudah tidak mampu bekerja berat dan memerlukan santunan pangan bulanan serta pemeriksaan kesehatan berkala.',
  },
  {
    id: 'mst-uin-04',
    full_name: 'Rudi Hartono',
    nik_masked: '1871**********21',
    asnaf_category: 'gharimin',
    city: 'Kota Bandar Lampung',
    province: 'Lampung',
    latitude: -5.3834,
    longitude: 105.2762,
    verification_status: 'MENUNGGU',
    assistance_received_amount: 0n,
    story:
      'Pedagang kaki lima di koridor Sukarame yang membutuhkan dukungan pelunasan bahan baku usaha melalui skema Qardhul Hasan.',
  },
];

async function main() {
  // Hapus transaksi & berita acara contoh agar semua nominal realisasi mulai dari Rp 0
  await prisma.transaction.deleteMany({});
  await prisma.distributionReport.deleteMany({});

  for (const prog of PROGRAMS) {
    await prisma.program.upsert({
      where: { id: prog.id },
      update: prog,
      create: prog,
    });
  }

  for (const asset of WAKAF_ASSETS) {
    await prisma.wakafAsset.upsert({
      where: { id: asset.id },
      update: asset,
      create: asset,
    });
  }

  for (const mst of MUSTAHIK_LIST) {
    await prisma.mustahik.upsert({
      where: { id: mst.id },
      update: mst,
      create: mst,
    });
  }

  console.log(
    'Data contoh UIN RIL berhasil disimpan dengan seluruh nominal terkumpul/realisasi = Rp 0.'
  );
}

main()
  .catch((err) => {
    console.error('Gagal memperbarui data contoh UIN RIL:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
