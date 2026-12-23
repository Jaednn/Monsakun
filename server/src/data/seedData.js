// Data awal 90 soal Monsakun (30 soal per kelas 4, 5, dan 6).
// Tiap kelas terdiri dari 10 soal Level 1 penjumlahan, 10 Level 2 pengurangan,
// serta 10 Level 3 perkalian dan pembagian sederhana.
// Soal 1 Level 1 Kelas 4 mempertahankan susunan label tetap (ACE, CAE).
// Sebanyak 89 soal lainnya mengacak posisi label A sampai F secara deterministik
// agar kunci jawaban bervariasi dan tidak bisa ditebak dari huruf label.

// Daftar label kartu yang tersedia pada setiap soal.
const LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

// Daftar kata benda atau sapaan umum yang ditulis huruf kecil saat berada di tengah kalimat.
// Nama orang seperti Budi atau Sari tidak ada di daftar ini sehingga huruf kapitalnya tetap terjaga.
const COMMON_NOUNS = new Set([
  'ayah',
  'ibu',
  'kakak',
  'adik',
  'paman',
  'tante',
  'nenek',
  'kakek',
  'pak guru',
  'bu guru',
  'kepala sekolah',
  'guru',
  'pedagang',
  'petani',
  'panitia',
  'donatur',
  'pemasok',
  'sponsor',
  'pembeli',
  'peserta',
  'toko',
  'koperasi',
  'perpustakaan',
  'gudang',
  'sekolah',
  'kantin',
  'kebun',
  'kelas',
  'warung',
]);

// Mengubah kata benda umum menjadi huruf kecil saat dipakai di tengah kalimat,
// sedangkan nama orang tetap mempertahankan huruf kapital awalnya.
function formatRef(word) {
  return COMMON_NOUNS.has(String(word).toLowerCase()) ? word.toLowerCase() : word;
}

// Membuat generator angka acak deterministik berdasarkan angka seed.
// Hasil acakan selalu sama setiap kali seed dijalankan sehingga posisi label stabil.
function createRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Merakit satu objek soal lengkap beserta opsi berlabel A sampai F dan kunci jawabannya.
// Jika fixedLayout bernilai false, urutan 6 kartu diacak dulu sebelum diberi label A sampai F,
// lalu kunci dihitung ulang mengikuti label baru dari kartu k1, k2, dan h1.
function buildSoal({ level, kelas, urutan, ekspresi, cards, komutatif = false, fixedLayout = false }) {
  const ordered = [...cards];
  if (!fixedLayout) {
    const rand = createRng(kelas * 10000 + level * 1000 + urutan * 37 + 11);
    for (let i = ordered.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
    }
  }

  const labelByRole = new Map();
  const opsi = ordered.map((card, idx) => {
    const label = LABELS[idx];
    labelByRole.set(card.role, label);
    return { label, teks: card.teks, bentuk: card.bentuk };
  });

  const k1 = labelByRole.get('k1');
  const k2 = labelByRole.get('k2');
  const h1 = labelByRole.get('h1');
  const kunci = komutatif ? [`${k1}${k2}${h1}`, `${k2}${k1}${h1}`] : [`${k1}${k2}${h1}`];

  return {
    level,
    kelas,
    urutan,
    ekspresi,
    instruksi: `Buatkan soal cerita yang dapat diselesaikan dengan ${ekspresi}`,
    opsi,
    kunci,
  };
}

// Membuat soal penjumlahan Level 1 bertema keseharian dengan 2 kunci jawaban komutatif.
function tambahSoal({ kelas, urutan, a, b, subjek1, subjek2, objek, objekLain, awal = 'punya', beri = 'memberi', fixedLayout = false }) {
  return buildSoal({
    level: 1,
    kelas,
    urutan,
    ekspresi: `${a} + ${b}`,
    komutatif: true,
    fixedLayout,
    cards: [
      { role: 'k1', teks: `${subjek1} ${awal} ${a} ${objek}`, bentuk: 'kejadian' },
      { role: 'd1', teks: `${subjek2} ${awal} ${a} ${objekLain}`, bentuk: 'kejadian' },
      { role: 'k2', teks: `${subjek2} ${beri} ${formatRef(subjek1)} ${b} ${objek}`, bentuk: 'kejadian' },
      { role: 'd2', teks: `${subjek2} mengambil 1 ${objekLain} milik ${formatRef(subjek1)}`, bentuk: 'kejadian' },
      { role: 'h1', teks: `${subjek1} memiliki beberapa ${objek}`, bentuk: 'hasil' },
      { role: 'h2', teks: `${subjek2} memiliki beberapa ${objekLain}`, bentuk: 'hasil' },
    ],
  });
}

// Membuat soal penjumlahan Level 1 bertema formal (koperasi, toko, gudang) untuk Kelas 6.
function tambahFormal({ kelas, urutan, a, b, tempat, sumber, aksi, objek, objekLain }) {
  const tempatRef = formatRef(tempat);
  const sumberRef = formatRef(sumber);
  return buildSoal({
    level: 1,
    kelas,
    urutan,
    ekspresi: `${a} + ${b}`,
    komutatif: true,
    cards: [
      { role: 'k1', teks: `${tempat} memiliki ${a} ${objek}`, bentuk: 'kejadian' },
      { role: 'd1', teks: `${tempat} memiliki ${a} ${objekLain}`, bentuk: 'kejadian' },
      { role: 'k2', teks: `${sumber} ${aksi} ${b} ${objek} ke ${tempatRef}`, bentuk: 'kejadian' },
      { role: 'd2', teks: `${sumber} menarik ${b + 10} ${objekLain} dari ${tempatRef}`, bentuk: 'kejadian' },
      { role: 'h1', teks: `Jumlah ${objek} di ${tempatRef} sekarang ada beberapa`, bentuk: 'hasil' },
      { role: 'h2', teks: `Jumlah ${objekLain} milik ${sumberRef} sekarang ada beberapa`, bentuk: 'hasil' },
    ],
  });
}

// Membuat soal pengurangan Level 2 bertema keseharian dengan 1 kunci jawaban (urutan penting).
function kurangSoal({ kelas, urutan, a, b, subjek1, subjek2, objek, objekLain }) {
  return buildSoal({
    level: 2,
    kelas,
    urutan,
    ekspresi: `${a} - ${b}`,
    cards: [
      { role: 'k1', teks: `${subjek1} punya ${a} ${objek}`, bentuk: 'kejadian' },
      { role: 'd1', teks: `${subjek2} punya ${a} ${objekLain}`, bentuk: 'kejadian' },
      { role: 'k2', teks: `${subjek1} memberikan ${b} ${objek} kepada ${formatRef(subjek2)}`, bentuk: 'kejadian' },
      { role: 'd2', teks: `${subjek2} membeli ${b + 1} ${objekLain}`, bentuk: 'kejadian' },
      { role: 'h1', teks: `Sisa ${objek} milik ${formatRef(subjek1)} sekarang ada beberapa`, bentuk: 'hasil' },
      { role: 'h2', teks: `Jumlah ${objekLain} milik ${formatRef(subjek2)} sekarang ada beberapa`, bentuk: 'hasil' },
    ],
  });
}

// Membuat soal pengurangan Level 2 bertema formal untuk Kelas 6 (urutan penting).
function kurangFormal({ kelas, urutan, a, b, tempat, objek, objekLain, verba = 'terjual' }) {
  const tempatRef = formatRef(tempat);
  return buildSoal({
    level: 2,
    kelas,
    urutan,
    ekspresi: `${a} - ${b}`,
    cards: [
      { role: 'k1', teks: `${tempat} menyediakan ${a} ${objek}`, bentuk: 'kejadian' },
      { role: 'd1', teks: `${tempat} menyediakan ${a} ${objekLain}`, bentuk: 'kejadian' },
      { role: 'k2', teks: `Sebanyak ${b} ${objek} sudah ${verba}`, bentuk: 'kejadian' },
      { role: 'd2', teks: `Sebanyak ${b + 15} ${objekLain} baru ditambahkan`, bentuk: 'kejadian' },
      { role: 'h1', teks: `Sisa ${objek} di ${tempatRef} sekarang ada beberapa`, bentuk: 'hasil' },
      { role: 'h2', teks: `Jumlah ${objekLain} di ${tempatRef} sekarang ada beberapa`, bentuk: 'hasil' },
    ],
  });
}

// Membuat soal perkalian Level 3 dengan 3 blank (wadah, isi per wadah, jumlah seluruhnya).
function kaliSoal({ kelas, urutan, a, b, wadah, objek, wadahLain, objekLain }) {
  return buildSoal({
    level: 3,
    kelas,
    urutan,
    ekspresi: `${a} × ${b}`,
    cards: [
      { role: 'k1', teks: `Ada ${a} ${wadah} berisi ${objek}`, bentuk: 'kejadian' },
      { role: 'd1', teks: `Ada ${a} ${wadahLain} berisi ${objekLain}`, bentuk: 'kejadian' },
      { role: 'k2', teks: `Setiap ${wadah} berisi ${b} ${objek}`, bentuk: 'kejadian' },
      { role: 'd2', teks: `Setiap ${wadahLain} berisi ${b + 1} ${objekLain}`, bentuk: 'kejadian' },
      { role: 'h1', teks: `Jumlah seluruh ${objek} ada beberapa`, bentuk: 'hasil' },
      { role: 'h2', teks: `Jumlah seluruh ${objekLain} ada beberapa`, bentuk: 'hasil' },
    ],
  });
}

// Membuat soal pembagian Level 3 dengan 3 blank (jumlah awal, dibagi sama rata, hasil per bagian).
function bagiSoal({ kelas, urutan, a, b, subjek, objek, objekLain, penerima = 'anak', penerimaLain = 'kotak' }) {
  return buildSoal({
    level: 3,
    kelas,
    urutan,
    ekspresi: `${a} ÷ ${b}`,
    cards: [
      { role: 'k1', teks: `${subjek} punya ${a} ${objek}`, bentuk: 'kejadian' },
      { role: 'd1', teks: `${subjek} punya ${a} ${objekLain}`, bentuk: 'kejadian' },
      { role: 'k2', teks: `Semua ${objek} dibagikan sama rata ke ${b} ${penerima}`, bentuk: 'kejadian' },
      { role: 'd2', teks: `Semua ${objekLain} dimasukkan ke ${b + 1} ${penerimaLain}`, bentuk: 'kejadian' },
      { role: 'h1', teks: `Setiap ${penerima} mendapat beberapa ${objek}`, bentuk: 'hasil' },
      { role: 'h2', teks: `Setiap ${penerimaLain} berisi beberapa ${objekLain}`, bentuk: 'hasil' },
    ],
  });
}

// Kumpulan 90 soal awal yang akan dimasukkan ke database oleh seed.js.
export const SEED_SOAL = [
  // Kelas 4 Level 1 (10 soal penjumlahan)
  // Soal 1 mempertahankan susunan tetap ACE / CAE sesuai DESIGN_Monsakun.md
  tambahSoal({ kelas: 4, urutan: 1, a: 2, b: 3, subjek1: 'Ayah', subjek2: 'Adik', objek: 'buku', objekLain: 'tas', fixedLayout: true }),
  tambahSoal({ kelas: 4, urutan: 2, a: 4, b: 2, subjek1: 'Budi', subjek2: 'Kakak', objek: 'apel', objekLain: 'jeruk' }),
  tambahSoal({ kelas: 4, urutan: 3, a: 5, b: 3, subjek1: 'Andi', subjek2: 'Riko', objek: 'kelereng', objekLain: 'kartu' }),
  tambahSoal({ kelas: 4, urutan: 4, a: 3, b: 6, subjek1: 'Sari', subjek2: 'Ibu', objek: 'pensil', objekLain: 'penghapus' }),
  tambahSoal({ kelas: 4, urutan: 5, a: 7, b: 2, subjek1: 'Dina', subjek2: 'Tante', objek: 'permen', objekLain: 'cokelat' }),
  tambahSoal({ kelas: 4, urutan: 6, a: 4, b: 4, subjek1: 'Edo', subjek2: 'Paman', objek: 'topi', objekLain: 'sepatu' }),
  tambahSoal({ kelas: 4, urutan: 7, a: 6, b: 5, subjek1: 'Raka', subjek2: 'Beni', objek: 'bola', objekLain: 'raket' }),
  tambahSoal({ kelas: 4, urutan: 8, a: 8, b: 3, subjek1: 'Lani', subjek2: 'Nenek', objek: 'kue', objekLain: 'roti' }),
  tambahSoal({ kelas: 4, urutan: 9, a: 9, b: 4, subjek1: 'Ibu', subjek2: 'Sari', objek: 'bunga', objekLain: 'pot' }),
  tambahSoal({ kelas: 4, urutan: 10, a: 10, b: 5, subjek1: 'Tono', subjek2: 'Adik', objek: 'stiker', objekLain: 'komik' }),

  // Kelas 4 Level 2 (10 soal pengurangan)
  kurangSoal({ kelas: 4, urutan: 1, a: 7, b: 3, subjek1: 'Budi', subjek2: 'Adik', objek: 'pensil', objekLain: 'buku' }),
  kurangSoal({ kelas: 4, urutan: 2, a: 8, b: 2, subjek1: 'Sari', subjek2: 'Dina', objek: 'apel', objekLain: 'mangga' }),
  kurangSoal({ kelas: 4, urutan: 3, a: 9, b: 4, subjek1: 'Riko', subjek2: 'Andi', objek: 'kelereng', objekLain: 'gasing' }),
  kurangSoal({ kelas: 4, urutan: 4, a: 6, b: 5, subjek1: 'Ayah', subjek2: 'Paman', objek: 'buku', objekLain: 'majalah' }),
  kurangSoal({ kelas: 4, urutan: 5, a: 10, b: 3, subjek1: 'Lani', subjek2: 'Edo', objek: 'permen', objekLain: 'biskuit' }),
  kurangSoal({ kelas: 4, urutan: 6, a: 12, b: 5, subjek1: 'Ibu', subjek2: 'Tante', objek: 'kue', objekLain: 'donat' }),
  kurangSoal({ kelas: 4, urutan: 7, a: 11, b: 4, subjek1: 'Raka', subjek2: 'Tono', objek: 'bola', objekLain: 'topi' }),
  kurangSoal({ kelas: 4, urutan: 8, a: 15, b: 6, subjek1: 'Dina', subjek2: 'Sari', objek: 'stiker', objekLain: 'pita' }),
  kurangSoal({ kelas: 4, urutan: 9, a: 14, b: 9, subjek1: 'Nenek', subjek2: 'Ibu', objek: 'bunga', objekLain: 'daun' }),
  kurangSoal({ kelas: 4, urutan: 10, a: 13, b: 7, subjek1: 'Beni', subjek2: 'Riko', objek: 'topi', objekLain: 'jaket' }),

  // Kelas 4 Level 3 (10 soal perkalian dan pembagian)
  kaliSoal({ kelas: 4, urutan: 1, a: 3, b: 4, wadah: 'kotak', objek: 'pensil', wadahLain: 'tas', objekLain: 'buku' }),
  kaliSoal({ kelas: 4, urutan: 2, a: 2, b: 5, wadah: 'kantong', objek: 'apel', wadahLain: 'keranjang', objekLain: 'jeruk' }),
  kaliSoal({ kelas: 4, urutan: 3, a: 4, b: 3, wadah: 'piring', objek: 'kue', wadahLain: 'gelas', objekLain: 'permen' }),
  kaliSoal({ kelas: 4, urutan: 4, a: 5, b: 3, wadah: 'pak', objek: 'stiker', wadahLain: 'dus', objekLain: 'penghapus' }),
  kaliSoal({ kelas: 4, urutan: 5, a: 6, b: 2, wadah: 'vas', objek: 'bunga', wadahLain: 'pot', objekLain: 'bibit' }),
  bagiSoal({ kelas: 4, urutan: 6, a: 12, b: 3, subjek: 'Ibu', objek: 'kue', objekLain: 'roti' }),
  bagiSoal({ kelas: 4, urutan: 7, a: 10, b: 2, subjek: 'Budi', objek: 'permen', objekLain: 'biskuit' }),
  bagiSoal({ kelas: 4, urutan: 8, a: 15, b: 5, subjek: 'Andi', objek: 'kelereng', objekLain: 'kartu' }),
  bagiSoal({ kelas: 4, urutan: 9, a: 16, b: 4, subjek: 'Ayah', objek: 'buku', objekLain: 'majalah' }),
  bagiSoal({ kelas: 4, urutan: 10, a: 18, b: 3, subjek: 'Sari', objek: 'stiker', objekLain: 'pensil' }),

  // Kelas 5 Level 1 (10 soal penjumlahan puluhan)
  tambahSoal({ kelas: 5, urutan: 1, a: 24, b: 15, subjek1: 'Budi', subjek2: 'Ayah', objek: 'kelereng', objekLain: 'kartu' }),
  tambahSoal({ kelas: 5, urutan: 2, a: 32, b: 18, subjek1: 'Ibu', subjek2: 'Tante', objek: 'kue', objekLain: 'roti' }),
  tambahSoal({ kelas: 5, urutan: 3, a: 45, b: 25, subjek1: 'Sari', subjek2: 'Kakak', objek: 'stiker', objekLain: 'buku' }),
  tambahSoal({ kelas: 5, urutan: 4, a: 28, b: 16, subjek1: 'Nadia', subjek2: 'Dina', objek: 'manik-manik', objekLain: 'pita' }),
  tambahSoal({ kelas: 5, urutan: 5, a: 36, b: 22, subjek1: 'Fajar', subjek2: 'Paman', objek: 'kartu gambar', objekLain: 'kelereng' }),
  tambahSoal({ kelas: 5, urutan: 6, a: 42, b: 19, subjek1: 'Citra', subjek2: 'Ibu', objek: 'biskuit', objekLain: 'permen' }),
  tambahSoal({ kelas: 5, urutan: 7, a: 55, b: 27, subjek1: 'Bagas', subjek2: 'Kakak', objek: 'origami', objekLain: 'spidol' }),
  tambahSoal({ kelas: 5, urutan: 8, a: 38, b: 34, subjek1: 'Wulan', subjek2: 'Nenek', objek: 'bunga kertas', objekLain: 'lilin' }),
  tambahSoal({ kelas: 5, urutan: 9, a: 48, b: 26, subjek1: 'Arif', subjek2: 'Riko', objek: 'prangko', objekLain: 'stiker' }),
  tambahSoal({ kelas: 5, urutan: 10, a: 64, b: 17, subjek1: 'Putri', subjek2: 'Tante', objek: 'penghapus', objekLain: 'rautan' }),

  // Kelas 5 Level 2 (10 soal pengurangan puluhan)
  kurangSoal({ kelas: 5, urutan: 1, a: 35, b: 12, subjek1: 'Riko', subjek2: 'Adik', objek: 'kelereng', objekLain: 'pensil' }),
  kurangSoal({ kelas: 5, urutan: 2, a: 48, b: 19, subjek1: 'Ibu', subjek2: 'Nenek', objek: 'apel', objekLain: 'jeruk' }),
  kurangSoal({ kelas: 5, urutan: 3, a: 60, b: 24, subjek1: 'Dina', subjek2: 'Sari', objek: 'permen', objekLain: 'biskuit' }),
  kurangSoal({ kelas: 5, urutan: 4, a: 52, b: 18, subjek1: 'Fajar', subjek2: 'Budi', objek: 'stiker', objekLain: 'kartu' }),
  kurangSoal({ kelas: 5, urutan: 5, a: 64, b: 29, subjek1: 'Nadia', subjek2: 'Citra', objek: 'pita', objekLain: 'bunga' }),
  kurangSoal({ kelas: 5, urutan: 6, a: 75, b: 32, subjek1: 'Bagas', subjek2: 'Arif', objek: 'origami', objekLain: 'kertas' }),
  kurangSoal({ kelas: 5, urutan: 7, a: 80, b: 35, subjek1: 'Tante', subjek2: 'Wulan', objek: 'donat', objekLain: 'roti' }),
  kurangSoal({ kelas: 5, urutan: 8, a: 56, b: 27, subjek1: 'Paman', subjek2: 'Edo', objek: 'mangga', objekLain: 'jambu' }),
  kurangSoal({ kelas: 5, urutan: 9, a: 90, b: 43, subjek1: 'Putri', subjek2: 'Lani', objek: 'manik-manik', objekLain: 'benang' }),
  kurangSoal({ kelas: 5, urutan: 10, a: 72, b: 28, subjek1: 'Kakek', subjek2: 'Raka', objek: 'jeruk', objekLain: 'salak' }),

  // Kelas 5 Level 3 (10 soal perkalian dan pembagian sedang)
  kaliSoal({ kelas: 5, urutan: 1, a: 6, b: 8, wadah: 'kotak', objek: 'pensil', wadahLain: 'rak', objekLain: 'buku' }),
  kaliSoal({ kelas: 5, urutan: 2, a: 7, b: 9, wadah: 'kantong', objek: 'kelereng', wadahLain: 'toples', objekLain: 'permen' }),
  kaliSoal({ kelas: 5, urutan: 3, a: 8, b: 6, wadah: 'piring', objek: 'kue', wadahLain: 'nampan', objekLain: 'roti' }),
  kaliSoal({ kelas: 5, urutan: 4, a: 9, b: 5, wadah: 'pak', objek: 'stiker', wadahLain: 'bundel', objekLain: 'kertas' }),
  kaliSoal({ kelas: 5, urutan: 5, a: 7, b: 12, wadah: 'keranjang', objek: 'apel', wadahLain: 'peti', objekLain: 'jeruk' }),
  bagiSoal({ kelas: 5, urutan: 6, a: 42, b: 6, subjek: 'Pak Guru', objek: 'buku', objekLain: 'penggaris' }),
  bagiSoal({ kelas: 5, urutan: 7, a: 48, b: 8, subjek: 'Ibu', objek: 'biskuit', objekLain: 'permen' }),
  bagiSoal({ kelas: 5, urutan: 8, a: 54, b: 9, subjek: 'Fajar', objek: 'kelereng', objekLain: 'kartu' }),
  bagiSoal({ kelas: 5, urutan: 9, a: 56, b: 7, subjek: 'Bu Guru', objek: 'pensil warna', objekLain: 'spidol' }),
  bagiSoal({ kelas: 5, urutan: 10, a: 63, b: 9, subjek: 'Nadia', objek: 'stiker', objekLain: 'pita' }),

  // Kelas 6 Level 1 (10 soal penjumlahan ratusan)
  tambahFormal({ kelas: 6, urutan: 1, a: 125, b: 75, tempat: 'Perpustakaan', sumber: 'Donatur', aksi: 'menyumbangkan', objek: 'buku bacaan', objekLain: 'majalah' }),
  tambahFormal({ kelas: 6, urutan: 2, a: 150, b: 85, tempat: 'Koperasi', sumber: 'Pemasok', aksi: 'mengirim', objek: 'pensil', objekLain: 'pulpen' }),
  tambahFormal({ kelas: 6, urutan: 3, a: 210, b: 140, tempat: 'Panitia', sumber: 'Sponsor', aksi: 'menyalurkan', objek: 'paket sembako', objekLain: 'botol minum' }),
  tambahFormal({ kelas: 6, urutan: 4, a: 175, b: 125, tempat: 'Gudang', sumber: 'Petani', aksi: 'mengantar', objek: 'jeruk', objekLain: 'apel' }),
  tambahFormal({ kelas: 6, urutan: 5, a: 240, b: 115, tempat: 'Toko', sumber: 'Pemasok', aksi: 'mengirim', objek: 'buku tulis', objekLain: 'penggaris' }),
  tambahFormal({ kelas: 6, urutan: 6, a: 310, b: 165, tempat: 'Sekolah', sumber: 'Donatur', aksi: 'memberikan', objek: 'seragam', objekLain: 'sepatu' }),
  tambahFormal({ kelas: 6, urutan: 7, a: 185, b: 220, tempat: 'Kantin', sumber: 'Pedagang', aksi: 'menitipkan', objek: 'roti kemasan', objekLain: 'susu kotak' }),
  tambahFormal({ kelas: 6, urutan: 8, a: 265, b: 135, tempat: 'Panitia', sumber: 'Sponsor', aksi: 'menyerahkan', objek: 'kupon makan', objekLain: 'brosur' }),
  tambahFormal({ kelas: 6, urutan: 9, a: 340, b: 180, tempat: 'Kebun', sumber: 'Petani', aksi: 'memanen tambahan', objek: 'mangga', objekLain: 'pisang' }),
  tambahFormal({ kelas: 6, urutan: 10, a: 420, b: 250, tempat: 'Koperasi', sumber: 'Donatur', aksi: 'menambah', objek: 'masker', objekLain: 'tisu' }),

  // Kelas 6 Level 2 (10 soal pengurangan ratusan)
  kurangFormal({ kelas: 6, urutan: 1, a: 240, b: 85, tempat: 'Toko', objek: 'buku tulis', objekLain: 'penggaris', verba: 'terjual' }),
  kurangFormal({ kelas: 6, urutan: 2, a: 320, b: 145, tempat: 'Gudang', objek: 'apel', objekLain: 'pir', verba: 'dikirim ke cabang' }),
  kurangFormal({ kelas: 6, urutan: 3, a: 500, b: 175, tempat: 'Panitia', objek: 'kupon', objekLain: 'brosur', verba: 'dibagikan ke peserta' }),
  kurangFormal({ kelas: 6, urutan: 4, a: 280, b: 120, tempat: 'Koperasi', objek: 'pulpen', objekLain: 'pensil', verba: 'terjual' }),
  kurangFormal({ kelas: 6, urutan: 5, a: 450, b: 195, tempat: 'Perpustakaan', objek: 'buku cerita', objekLain: 'komik', verba: 'dipinjam siswa' }),
  kurangFormal({ kelas: 6, urutan: 6, a: 360, b: 135, tempat: 'Kantin', objek: 'roti kemasan', objekLain: 'jus buah', verba: 'terjual' }),
  kurangFormal({ kelas: 6, urutan: 7, a: 600, b: 245, tempat: 'Sekolah', objek: 'formulir lomba', objekLain: 'sertifikat', verba: 'terpakai' }),
  kurangFormal({ kelas: 6, urutan: 8, a: 525, b: 210, tempat: 'Warung', objek: 'telur', objekLain: 'beras', verba: 'dibeli pelanggan' }),
  kurangFormal({ kelas: 6, urutan: 9, a: 410, b: 165, tempat: 'Kebun', objek: 'mangga', objekLain: 'rambutan', verba: 'dikemas untuk pasar' }),
  kurangFormal({ kelas: 6, urutan: 10, a: 750, b: 325, tempat: 'Gudang', objek: 'karton susu', objekLain: 'karton air', verba: 'didistribusikan' }),

  // Kelas 6 Level 3 (10 soal perkalian dan pembagian besar)
  kaliSoal({ kelas: 6, urutan: 1, a: 12, b: 15, wadah: 'dus', objek: 'buku', wadahLain: 'karung', objekLain: 'beras' }),
  kaliSoal({ kelas: 6, urutan: 2, a: 14, b: 12, wadah: 'peti', objek: 'jeruk', wadahLain: 'keranjang', objekLain: 'salak' }),
  kaliSoal({ kelas: 6, urutan: 3, a: 16, b: 10, wadah: 'pak', objek: 'pensil', wadahLain: 'kotak', objekLain: 'spidol' }),
  kaliSoal({ kelas: 6, urutan: 4, a: 15, b: 8, wadah: 'kotak', objek: 'kue', wadahLain: 'loyang', objekLain: 'roti' }),
  kaliSoal({ kelas: 6, urutan: 5, a: 18, b: 11, wadah: 'rak', objek: 'majalah', wadahLain: 'lemari', objekLain: 'kamus' }),
  bagiSoal({ kelas: 6, urutan: 6, a: 72, b: 8, subjek: 'Bu Guru', objek: 'pensil warna', objekLain: 'spidol', penerima: 'kelompok', penerimaLain: 'kotak' }),
  bagiSoal({ kelas: 6, urutan: 7, a: 120, b: 10, subjek: 'Kepala Sekolah', objek: 'buku tulis', objekLain: 'penghapus', penerima: 'kelas', penerimaLain: 'rak' }),
  bagiSoal({ kelas: 6, urutan: 8, a: 96, b: 12, subjek: 'Panitia', objek: 'paket alat tulis', objekLain: 'botol minum', penerima: 'regu', penerimaLain: 'dus' }),
  bagiSoal({ kelas: 6, urutan: 9, a: 108, b: 9, subjek: 'Pedagang', objek: 'apel', objekLain: 'pir', penerima: 'keranjang', penerimaLain: 'peti' }),
  bagiSoal({ kelas: 6, urutan: 10, a: 144, b: 12, subjek: 'Koperasi', objek: 'penggaris', objekLain: 'pensil', penerima: 'kotak', penerimaLain: 'rak' }),
];
