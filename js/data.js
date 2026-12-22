/**
 * BelajarPas: data.js
 * Gabungan soal.js (bank soal, kunci, penghitungan) dan tips.js (deskripsi,
 * tips, saran umum, disclaimer). Isi kedua file tidak diubah.
 * Ubah konten di sini tanpa perlu menyentuh logika di kuis.js dan hasil.js.
 */

/* ===================== soal.js ===================== */
/**
 * BelajarPas: bank 20 soal pilihan ganda untuk menentukan preferensi belajar.
 *
 * Dasar penyusunan:
 * 1. Bentuk soal mengikuti pendekatan kuesioner VARK (Fleming & Mills, 1992):
 *    setiap soal berupa situasi sehari-hari, dan setiap pilihan jawaban
 *    mewakili satu modalitas. Butir VARK yang asli berhak cipta dan TIDAK
 *    disalin; semua soal di sini disusun sendiri.
 * 2. Isi pilihan jawaban diturunkan dari indikator gaya belajar visual,
 *    auditori, dan kinestetik pada Dewi & Budimarwanti (2025), yang
 *    merujuk DePorter & Hernacki dan diuji pada siswa SMA.
 * 3. Kunci seimbang: setiap soal punya tepat satu pilihan untuk
 *    masing-masing preferensi, jadi peluang ketiganya sama besar.
 *
 * Catatan penting: soal ini disusun berdasarkan teori, tetapi BELUM diuji
 * validitas dan reliabilitasnya. Hasilnya untuk refleksi diri, bukan diagnosis.
 *
 * Tugas 3A meminta 8 soal. Setiap sesi kuis memakai pilihSoalPerIndikator(),
 * yaitu 1 soal acak dari setiap indikator. Setiap pilihan menyimpan `dasar`
 * (kode di DASAR_KUNCI) supaya kunci jawabannya bisa ditelusuri ke sumber.
 */

const SUMBER_SOAL = {
  fleming1992: {
    judul:
      "Fleming, N. D., & Mills, C. (1992). Not Another Inventory, Rather a Catalyst for Reflection. To Improve the Academy, 11, 137.",
    url: "https://legacy-www.math.harvard.edu/~knill/pedagogy/vark/flemingmills.pdf",
    dipakaiUntuk: "Bentuk soal situasional dengan satu pilihan per modalitas, definisi modalitas, dan tujuan kuesioner sebagai bahan refleksi",
  },
  lehigh: {
    judul:
      "Lehigh University, Administering the VARK Learning Styles Survey (ringkasan definisi kategori Fleming dan Mills, 1992)",
    url: "https://www.cse.lehigh.edu/~cimel/designDocs/VARKinstructions.htm",
    dipakaiUntuk: "Ringkasan definisi kategori visual, auditori, dan kinestetik dari Fleming dan Mills (1992)",
  },
  dewi2025: {
    judul:
      "Dewi, R., & Budimarwanti, C. (2025). Validitas dan Reliabilitas Instrumen Penilaian Gaya Belajar Siswa. Jurnal Riset Pembelajaran Kimia, 10(1), 36-42. Tabel 1, hal. 39-40.",
    url: "https://journal.student.uny.ac.id/jrpk/article/download/21516/19382",
    dipakaiUntuk: "Indikator perilaku tiap gaya belajar (visual, auditori, kinestetik) pada siswa SMA",
  },
  tamu: {
    judul: "Texas A&M University Academic Success Center, Learning Modalities",
    url: "https://asc.tamu.edu/courses-presentations/learning-modalities.html",
    dipakaiUntuk: "Ciri dan strategi belajar tiap mode (visual, auditori, kinestetik)",
  },
  deporter: {
    judul: "DePorter, B., & Hernacki, M. Quantum Learning (edisi bahasa Indonesia, Penerbit Kaifa).",
    url: null,
    dipakaiUntuk: "Pembagian tiga gaya belajar yang dirujuk Dewi & Budimarwanti (2025)",
  },
};

/**
 * Dasar kunci jawaban. Setiap kode menyimpan ringkasan isi sumber (kata sendiri)
 * dan kode sumbernya di SUMBER_SOAL. Dipakai di properti `dasar` setiap pilihan.
 */
const DASAR_KUNCI = {
  "FM-V": { preferensi: "visual", isi: "Preferensi pada informasi berbentuk grafik, bagan, diagram, dan simbol visual", sumber: ["fleming1992", "lehigh"] },
  "FM-A": { preferensi: "auditori", isi: "Preferensi pada informasi yang didengar, misalnya ceramah, tutorial, dan diskusi", sumber: ["fleming1992", "lehigh"] },
  "FM-K": { preferensi: "kinestetik", isi: "Preferensi pada pengalaman dan praktik, baik nyata maupun simulasi", sumber: ["fleming1992", "lehigh"] },
  "DB-V-metode": { preferensi: "visual", isi: "Indikator metode belajar terbaik dan kesukaan belajar dengan media visual", sumber: ["dewi2025"] },
  "DB-V-instruksi": { preferensi: "visual", isi: "Indikator kesulitan mengingat instruksi verbal", sumber: ["dewi2025"] },
  "DB-V-rapi": { preferensi: "visual", isi: "Indikator kebiasaan rapi, termasuk mencatat dengan rapi", sumber: ["dewi2025"] },
  "DB-A-metode": { preferensi: "auditori", isi: "Indikator metode belajar terbaik dan kesukaan belajar lewat penjelasan lisan", sumber: ["dewi2025"] },
  "DB-A-instruksi": { preferensi: "auditori", isi: "Indikator terbiasa menerima instruksi verbal", sumber: ["dewi2025"] },
  "DB-A-konsentrasi": { preferensi: "auditori", isi: "Indikator konsentrasi yang berkaitan dengan suara", sumber: ["dewi2025"] },
  "DB-K-metode": { preferensi: "kinestetik", isi: "Indikator metode belajar terbaik dan kesukaan belajar lewat praktik", sumber: ["dewi2025"] },
  "DB-K-melakukan": { preferensi: "kinestetik", isi: "Indikator kebiasaan saat melakukan sesuatu, misalnya langsung mencoba dan memakai gerakan tangan", sumber: ["dewi2025"] },
  "DB-K-konsentrasi": { preferensi: "kinestetik", isi: "Indikator konsentrasi yang berkaitan dengan gerak tubuh", sumber: ["dewi2025"] },
  "TAMU-V": { preferensi: "visual", isi: "Mode visual: memproses informasi lewat gambar; strategi memberi kode warna, membuat ilustrasi atau peta konsep, menonton video, mencari foto", sumber: ["tamu"] },
  "TAMU-A": { preferensi: "auditori", isi: "Mode auditori: mendengar dan mengucapkan kembali informasi, bertanya, berdiskusi, membuat jingle, menjelaskan ke teman", sumber: ["tamu"] },
  "TAMU-K": { preferensi: "kinestetik", isi: "Mode kinestetik: belajar lewat praktik atau pengalaman dan sambil bergerak; strategi bahan fisik, demonstrasi, bermain peran, alat peraga, contoh nyata, jeda singkat", sumber: ["tamu"] },
};

/** Indikator dari Dewi & Budimarwanti (2025), dipakai sebagai label tiap soal. */
const INDIKATOR = {
  metode: "Metode belajar yang paling disukai",
  media: "Media atau cara menerima informasi",
  instruksi: "Cara menangkap dan mengingat instruksi",
  catatan: "Kebiasaan mencatat",
  hafalan: "Cara menghafal",
  konsentrasi: "Kondisi yang membantu konsentrasi",
  praktik: "Kecenderungan langsung mencoba",
  gerak: "Gerakan tubuh saat beraktivitas",
};

const BANK_SOAL = [
  {
    id: 1, indikator: "metode", kekuatanDasar: "langsung",
    pertanyaan: "Saat mempelajari materi baru, cara yang paling membantumu adalah...",
    pilihan: [
      { kode: "a", teks: "Membaca buku atau slide yang dilengkapi gambar dan diagram", preferensi: "visual", dasar: ["DB-V-metode", "FM-V"] },
      { kode: "b", teks: "Mendengarkan guru atau dosen menjelaskan secara langsung", preferensi: "auditori", dasar: ["DB-A-metode", "FM-A"] },
      { kode: "c", teks: "Langsung mengerjakan contoh atau praktik", preferensi: "kinestetik", dasar: ["DB-K-metode", "FM-K"] },
    ],
  },
  {
    id: 2, indikator: "instruksi", kekuatanDasar: "langsung",
    pertanyaan: "Guru memberi instruksi tugas yang cukup panjang. Kamu paling mudah paham kalau...",
    pilihan: [
      { kode: "a", teks: "Instruksinya cukup dijelaskan lisan, kamu bisa langsung mengingatnya", preferensi: "auditori", dasar: ["DB-A-instruksi"] },
      { kode: "b", teks: "Instruksinya ditulis di papan atau dikirim ke grup kelas", preferensi: "visual", dasar: ["DB-V-instruksi"] },
      { kode: "c", teks: "Kamu mulai mengerjakan dulu, lalu paham sambil jalan", preferensi: "kinestetik", dasar: ["DB-K-melakukan"] },
    ],
  },
  {
    id: 3, indikator: "catatan", kekuatanDasar: "langsung",
    pertanyaan: "Bagaimana kebiasaanmu mencatat pelajaran?",
    pilihan: [
      { kode: "a", teks: "Jarang mencatat panjang, karena lebih ingat apa yang didengar", preferensi: "auditori", dasar: ["FM-A", "TAMU-A"] },
      { kode: "b", teks: "Mencatat poin penting lalu langsung mencoba contoh soalnya", preferensi: "kinestetik", dasar: ["DB-K-melakukan"] },
      { kode: "c", teks: "Mencatat dengan rapi, memakai warna, garis bawah, atau bagan", preferensi: "visual", dasar: ["DB-V-rapi", "TAMU-V"] },
    ],
  },
  {
    id: 4, indikator: "hafalan", kekuatanDasar: "langsung",
    pertanyaan: "Saat harus menghafal materi, kamu biasanya...",
    pilihan: [
      { kode: "a", teks: "Menghafal sambil berjalan atau menggerakkan tangan", preferensi: "kinestetik", dasar: ["DB-K-metode", "TAMU-K"] },
      { kode: "b", teks: "Membayangkan letak tulisan di halaman buku atau catatan", preferensi: "visual", dasar: ["FM-V"] },
      { kode: "c", teks: "Mengucapkannya berulang kali, kadang dengan suara keras", preferensi: "auditori", dasar: ["TAMU-A"] },
    ],
  },
  {
    id: 5, indikator: "konsentrasi", kekuatanDasar: "langsung",
    pertanyaan: "Kondisi seperti apa yang paling membantumu fokus belajar?",
    pilihan: [
      { kode: "a", teks: "Meja yang rapi dan tidak berantakan dilihat", preferensi: "visual", dasar: ["DB-V-rapi"] },
      { kode: "b", teks: "Bisa berdiri, berpindah tempat, atau istirahat sebentar sesekali", preferensi: "kinestetik", dasar: ["DB-K-konsentrasi", "TAMU-K"] },
      { kode: "c", teks: "Ada sedikit suara, misalnya musik pelan, karena terlalu sepi malah sulit fokus", preferensi: "auditori", dasar: ["DB-A-konsentrasi"] },
    ],
  },
  {
    id: 6, indikator: "praktik", kekuatanDasar: "langsung",
    pertanyaan: "Kamu baru membeli barang yang harus dirakit sendiri. Apa yang kamu lakukan?",
    pilihan: [
      { kode: "a", teks: "Langsung mencoba merakit sambil mencari tahu", preferensi: "kinestetik", dasar: ["DB-K-melakukan", "FM-K"] },
      { kode: "b", teks: "Minta orang lain menjelaskan caranya", preferensi: "auditori", dasar: ["FM-A"] },
      { kode: "c", teks: "Melihat gambar petunjuk perakitan dengan teliti", preferensi: "visual", dasar: ["FM-V"] },
    ],
  },
  {
    id: 7, indikator: "media", kekuatanDasar: "langsung",
    pertanyaan: "Kamu harus pergi ke tempat yang belum pernah didatangi. Kamu lebih suka...",
    pilihan: [
      { kode: "a", teks: "Melihat peta di HP", preferensi: "visual", dasar: ["FM-V"] },
      { kode: "b", teks: "Mendengarkan petunjuk suara atau bertanya ke orang", preferensi: "auditori", dasar: ["FM-A", "TAMU-A"] },
      { kode: "c", teks: "Jalan saja dulu sambil mengingat patokan di sepanjang jalan", preferensi: "kinestetik", dasar: ["FM-K"] },
    ],
  },
  {
    id: 8, indikator: "media", kekuatanDasar: "langsung",
    pertanyaan: "Saat menonton video tutorial, bagian yang paling kamu perhatikan adalah...",
    pilihan: [
      { kode: "a", teks: "Penjelasan suara dari pembuat video", preferensi: "auditori", dasar: ["FM-A"] },
      { kode: "b", teks: "Tampilan layar dan langkah yang ditunjukkan", preferensi: "visual", dasar: ["FM-V", "TAMU-V"] },
      { kode: "c", teks: "Langkahnya, sambil langsung kamu praktikkan", preferensi: "kinestetik", dasar: ["FM-K", "TAMU-K"] },
    ],
  },
  {
    id: 9, indikator: "gerak", kekuatanDasar: "turunan",
    pertanyaan: "Saat bosan di kelas, kamu biasanya...",
    pilihan: [
      { kode: "a", teks: "Menggerakkan kaki atau memainkan pulpen", preferensi: "kinestetik", dasar: ["DB-K-konsentrasi"] },
      { kode: "b", teks: "Mencoret-coret atau menggambar di buku", preferensi: "visual", dasar: ["TAMU-V"] },
      { kode: "c", teks: "Mengobrol pelan atau bersenandung", preferensi: "auditori", dasar: ["TAMU-A"] },
    ],
  },
  {
    id: 10, indikator: "metode", kekuatanDasar: "langsung",
    pertanyaan: "Saat menjelaskan sesuatu ke teman, kamu biasanya...",
    pilihan: [
      { kode: "a", teks: "Menjelaskan dengan kata-kata secara detail", preferensi: "auditori", dasar: ["TAMU-A"] },
      { kode: "b", teks: "Memperagakan atau memberi contoh langsung", preferensi: "kinestetik", dasar: ["TAMU-K"] },
      { kode: "c", teks: "Menggambar atau menunjukkan gambar", preferensi: "visual", dasar: ["TAMU-V"] },
    ],
  },
  {
    id: 11, indikator: "praktik", kekuatanDasar: "langsung",
    pertanyaan: "Di awal kegiatan praktikum, kamu paling terbantu dengan...",
    pilihan: [
      { kode: "a", teks: "Gambar atau bagan langkah kerja di modul", preferensi: "visual", dasar: ["FM-V"] },
      { kode: "b", teks: "Kesempatan langsung memegang dan mencoba alatnya", preferensi: "kinestetik", dasar: ["TAMU-K", "FM-K"] },
      { kode: "c", teks: "Penjelasan lisan dari guru atau asisten praktikum", preferensi: "auditori", dasar: ["DB-A-metode"] },
    ],
  },
  {
    id: 12, indikator: "praktik", kekuatanDasar: "langsung",
    pertanyaan: "Kamu memasang aplikasi baru di HP. Bagaimana kamu mempelajarinya?",
    pilihan: [
      { kode: "a", teks: "Mencoba semua menunya sendiri", preferensi: "kinestetik", dasar: ["DB-K-melakukan"] },
      { kode: "b", teks: "Melihat tangkapan layar panduan atau tutorial bergambar", preferensi: "visual", dasar: ["FM-V"] },
      { kode: "c", teks: "Minta teman yang sudah pakai menjelaskan caranya", preferensi: "auditori", dasar: ["FM-A"] },
    ],
  },
  {
    id: 13, indikator: "hafalan", kekuatanDasar: "turunan",
    pertanyaan: "Saat bertemu orang baru, yang paling kamu ingat adalah...",
    pilihan: [
      { kode: "a", teks: "Nama dan suaranya", preferensi: "auditori", dasar: ["FM-A"] },
      { kode: "b", teks: "Wajah dan penampilannya", preferensi: "visual", dasar: ["FM-V"] },
      { kode: "c", teks: "Kegiatan yang kalian lakukan bersama", preferensi: "kinestetik", dasar: ["FM-K"] },
    ],
  },
  {
    id: 14, indikator: "media", kekuatanDasar: "turunan",
    pertanyaan: "Di waktu luang, kegiatan yang paling kamu nikmati adalah...",
    pilihan: [
      { kode: "a", teks: "Menonton film atau melihat-lihat foto", preferensi: "visual", dasar: ["TAMU-V"] },
      { kode: "b", teks: "Mendengarkan musik atau podcast", preferensi: "auditori", dasar: ["FM-A"] },
      { kode: "c", teks: "Berolahraga atau membuat sesuatu dengan tangan", preferensi: "kinestetik", dasar: ["TAMU-K"] },
    ],
  },
  {
    id: 15, indikator: "gerak", kekuatanDasar: "turunan",
    pertanyaan: "Saat bercerita kepada orang lain, kamu cenderung...",
    pilihan: [
      { kode: "a", teks: "Banyak memakai gerakan tangan", preferensi: "kinestetik", dasar: ["DB-K-melakukan"] },
      { kode: "b", teks: "Menggambarkan bentuk, warna, dan suasana dengan rinci", preferensi: "visual", dasar: ["FM-V"] },
      { kode: "c", teks: "Mengatur nada dan intonasi suara supaya ceritanya hidup", preferensi: "auditori", dasar: ["TAMU-A"] },
    ],
  },
  {
    id: 16, indikator: "hafalan", kekuatanDasar: "langsung",
    pertanyaan: "Saat mengerjakan soal ujian, kamu mengingat materi dengan cara...",
    pilihan: [
      { kode: "a", teks: "Mengingat suara guru saat menjelaskannya", preferensi: "auditori", dasar: ["FM-A"] },
      { kode: "b", teks: "Membayangkan letak tulisan atau gambar di catatanmu", preferensi: "visual", dasar: ["FM-V"] },
      { kode: "c", teks: "Mengingat saat kamu pernah mencoba atau mempraktikkannya", preferensi: "kinestetik", dasar: ["FM-K"] },
    ],
  },
  {
    id: 17, indikator: "metode", kekuatanDasar: "langsung",
    pertanyaan: "Kamu ingin belajar memasak menu baru. Cara yang paling kamu sukai adalah...",
    pilihan: [
      { kode: "a", teks: "Memasak langsung bersama orang yang sudah bisa", preferensi: "kinestetik", dasar: ["FM-K"] },
      { kode: "b", teks: "Melihat resep yang dilengkapi foto setiap langkah", preferensi: "visual", dasar: ["FM-V"] },
      { kode: "c", teks: "Mendengarkan orang menjelaskan resepnya", preferensi: "auditori", dasar: ["FM-A"] },
    ],
  },
  {
    id: 18, indikator: "metode", kekuatanDasar: "langsung",
    pertanyaan: "Dalam tugas presentasi kelompok, peran yang paling kamu sukai adalah...",
    pilihan: [
      { kode: "a", teks: "Menjadi pembicara yang menjelaskan materi", preferensi: "auditori", dasar: ["TAMU-A"] },
      { kode: "b", teks: "Menyiapkan demonstrasi atau alat peraga", preferensi: "kinestetik", dasar: ["TAMU-K"] },
      { kode: "c", teks: "Membuat slide dan desain tampilannya", preferensi: "visual", dasar: ["TAMU-V"] },
    ],
  },
  {
    id: 19, indikator: "media", kekuatanDasar: "langsung",
    pertanyaan: "Saat memahami materi yang sulit, misalnya rumus, kamu paling terbantu dengan...",
    pilihan: [
      { kode: "a", teks: "Grafik, diagram, atau ilustrasi", preferensi: "visual", dasar: ["FM-V"] },
      { kode: "b", teks: "Mengerjakan contoh soal atau memakai alat peraga", preferensi: "kinestetik", dasar: ["TAMU-K"] },
      { kode: "c", teks: "Tanya jawab dan diskusi dengan teman atau guru", preferensi: "auditori", dasar: ["TAMU-A"] },
    ],
  },
  {
    id: 20, indikator: "konsentrasi", kekuatanDasar: "turunan",
    pertanyaan: "Saat harus menunggu lama, misalnya mengantre, kamu biasanya...",
    pilihan: [
      { kode: "a", teks: "Mendengarkan musik atau mengobrol", preferensi: "auditori", dasar: ["FM-A"] },
      { kode: "b", teks: "Gelisah dan ingin bergerak atau berjalan", preferensi: "kinestetik", dasar: ["DB-K-konsentrasi"] },
      { kode: "c", teks: "Melihat-lihat sekitar atau membaca sesuatu", preferensi: "visual", dasar: ["DB-V-metode"] },
    ],
  },
];

/** Kunci jawaban: nomor soal -> kode pilihan -> preferensi. Dibentuk otomatis dari BANK_SOAL. */
const KUNCI_JAWABAN = Object.fromEntries(
  BANK_SOAL.map((s) => [s.id, Object.fromEntries(s.pilihan.map((p) => [p.kode, p.preferensi]))])
);

/**
 * Kunci jawaban beserta dasarnya: nomor soal -> kode pilihan -> { preferensi, dasar }.
 * Dibentuk otomatis dari BANK_SOAL, supaya kunci dan dasar sumbernya bisa dibaca sekaligus.
 */
const KUNCI_DENGAN_DASAR = Object.fromEntries(
  BANK_SOAL.map((s) => [
    s.id,
    Object.fromEntries(s.pilihan.map((p) => [p.kode, { preferensi: p.preferensi, dasar: p.dasar.slice() }])),
  ])
);

/** 8 soal untuk versi tugas 3A, mewakili 8 indikator yang berbeda. */
const PILIHAN_8_SOAL = [1, 2, 3, 4, 5, 6, 8, 15];

/**
 * Memilih soal untuk satu sesi kuis: 1 soal acak dari setiap indikator.
 * Urutan soal mengikuti urutan kunci di INDIKATOR, jadi soal pembuka selalu
 * soal tentang metode belajar. Hasil: array 8 id soal.
 * (PILIHAN_8_SOAL tetap ada sebagai cadangan, tetapi tidak dipakai kuis.js.)
 */
function pilihSoalPerIndikator() {
  return Object.keys(INDIKATOR).map((indikator) => {
    const kelompok = BANK_SOAL.filter((s) => s.indikator === indikator);
    return kelompok[Math.floor(Math.random() * kelompok.length)].id;
  });
}

/**
 * Mengambil n soal secara acak dari bank (algoritma Fisher-Yates).
 * Urutan pilihan jawaban juga diacak, supaya polanya tidak mudah ditebak.
 */
function ambilSoal(n = 8) {
  const acak = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  return acak(BANK_SOAL).slice(0, n).map((s) => ({ ...s, pilihan: acak(s.pilihan) }));
}

/**
 * Menghitung hasil dari daftar preferensi yang dipilih.
 * @param {string[]} jawaban contoh: ["visual", "auditori", "visual", ...]
 * @returns {string[]} satu preferensi, atau dua kalau seri
 */
function hitungHasil(jawaban) {
  const skor = { visual: 0, auditori: 0, kinestetik: 0 };
  jawaban.forEach((p) => skor[p]++);
  const tertinggi = Math.max(...Object.values(skor));
  return Object.keys(skor).filter((k) => skor[k] === tertinggi);
}

/* ===================== tips.js ===================== */
/**
 * BelajarPas: tips singkat per preferensi belajar, saran umum, dan disclaimer.
 *
 * Semua tips disusun ulang dengan kata sendiri (bukan salinan) dari sumber
 * yang tercantum di SUMBER_TIPS. Setiap tips menyimpan kode sumbernya
 * di properti `sumber` supaya bisa ditelusuri.
 *
 * Catatan: aplikasi menampilkan 4 tips pertama untuk hasil tunggal,
 * dan 2 tips pertama dari tiap preferensi untuk hasil ganda (seri).
 */

const SUMBER_TIPS = {
  tamu: {
    judul: "Texas A&M University Academic Success Center, Learning Modalities",
    url: "https://asc.tamu.edu/courses-presentations/learning-modalities.html",
    dipakaiUntuk: "Tips per preferensi (visual, auditori, kinestetik)",
  },
  dunlosky2013: {
    judul:
      "Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving Students' Learning With Effective Learning Techniques. Psychological Science in the Public Interest, 14(1), 4-58.",
    url: "https://pubmed.ncbi.nlm.nih.gov/26173288/",
    dipakaiUntuk: "Saran umum: latihan soal dan belajar dicicil",
  },
  weinstein2018: {
    judul:
      "Weinstein, Y., Madan, C. R., & Sumeracki, M. A. (2018). Teaching the science of learning. Cognitive Research: Principles and Implications, 3, 2.",
    url: "https://cognitiveresearchjournal.springeropen.com/articles/10.1186/s41235-017-0087-y",
    dipakaiUntuk: "Saran umum: menggabungkan kata dan gambar (dual coding)",
  },
  pashler2008: {
    judul:
      "Pashler, H., McDaniel, M., Rohrer, D., & Bjork, R. (2008). Learning Styles: Concepts and Evidence. Psychological Science in the Public Interest, 9(3), 105-119.",
    url: "https://pubmed.ncbi.nlm.nih.gov/26162104/",
    dipakaiUntuk: "Disclaimer: preferensi belajar ada, tetapi mencocokkan cara belajar dengan satu gaya tidak terbukti meningkatkan hasil",
  },
  husmann2019: {
    judul:
      "Husmann, P. R., & O'Loughlin, V. D. (2019). Another Nail in the Coffin for Learning Styles? Anatomical Sciences Education, 12(1), 6-19.",
    url: "https://pubmed.ncbi.nlm.nih.gov/29533532/",
    dipakaiUntuk: "Disclaimer: nilai mahasiswa tidak berhubungan dengan gaya belajar dominannya",
  },
};

/** Cara menangkap informasi per preferensi, dipakai untuk menyusun deskripsi tunggal dan ganda. */
const CARA_MENANGKAP = {
  visual: "gambar, diagram, warna, dan tampilan",
  auditori: "mendengarkan penjelasan dan berdiskusi",
  kinestetik: "praktik langsung, gerakan, dan contoh nyata",
};

const DESKRIPSI_PREFERENSI = {
  visual: "Kamu cenderung lebih mudah menangkap informasi lewat gambar, diagram, warna, dan tampilan.",
  auditori: "Kamu cenderung lebih mudah menangkap informasi lewat mendengarkan penjelasan dan berdiskusi.",
  kinestetik: "Kamu cenderung lebih mudah menangkap informasi lewat praktik langsung, gerakan, dan contoh nyata.",
};

const TIPS_PREFERENSI = {
  visual: [
    { teks: "Ubah materi menjadi peta konsep atau diagram supaya hubungan antarbagian terlihat.", sumber: "tamu" },
    { teks: "Beri kode warna pada catatan, misalnya satu warna untuk setiap topik.", sumber: "tamu" },
    { teks: "Tonton video pembelajaran atau cari gambar yang berkaitan dengan materi.", sumber: "tamu" },
    { teks: "Tulis ulang catatanmu supaya lebih rapi dan mudah dilihat sekilas.", sumber: "tamu" },
    { teks: "Simpan bahan belajar per mata pelajaran di map atau folder yang terpisah.", sumber: "tamu" },
  ],
  auditori: [
    { teks: "Rekam penjelasan materi, lalu dengarkan lagi saat mengulang pelajaran.", sumber: "tamu" },
    { teks: "Diskusikan materi dengan teman atau ikut kelompok belajar.", sumber: "tamu" },
    { teks: "Ajarkan materi ke teman dengan kata-katamu sendiri.", sumber: "tamu" },
    { teks: "Buat jembatan keledai atau lagu pendek untuk hal yang harus dihafal.", sumber: "tamu" },
    { teks: "Jangan ragu bertanya dan membahas materi di kelas.", sumber: "tamu" },
  ],
  kinestetik: [
    { teks: "Pakai alat peraga atau benda nyata untuk memahami konsep.", sumber: "tamu" },
    { teks: "Cari contoh penerapan materi dalam kehidupan sehari-hari.", sumber: "tamu" },
    { teks: "Ambil jeda singkat di sela belajar, lalu lanjutkan sambil bergerak.", sumber: "tamu" },
    { teks: "Dengarkan rekaman materi sambil berjalan atau berolahraga ringan.", sumber: "tamu" },
    { teks: "Perhatikan demonstrasi atau peragakan langkah-langkahnya sendiri.", sumber: "tamu" },
  ],
};

/** Saran yang berlaku untuk semua orang, apa pun preferensinya. */
const SARAN_UMUM = [
  { teks: "Uji dirimu dengan latihan soal, jangan hanya membaca ulang.", sumber: "dunlosky2013" },
  { teks: "Cicil belajarmu dalam beberapa hari, jangan dikebut semalam.", sumber: "dunlosky2013" },
  { teks: "Gabungkan kata dan gambar, misalnya catatan yang dilengkapi diagram.", sumber: "weinstein2018" },
  { teks: "Kalau satu cara belajar tidak berhasil, coba cara lain.", sumber: "tamu" },
];

const DISCLAIMER = {
  teks:
    "Hasil kuis ini adalah gambaran preferensi belajarmu untuk refleksi diri, bukan aturan belajar yang baku. " +
    "Penelitian menunjukkan bahwa belajar hanya dengan satu gaya tidak terbukti membuat hasil belajar lebih baik, " +
    "jadi tetap coba berbagai cara belajar.",
  sumber: ["pashler2008", "husmann2019"],
};

/**
 * Mengambil tips untuk ditampilkan.
 * @param {string[]} hasil contoh: ["visual"] atau ["visual", "auditori"] kalau seri
 * @returns {{preferensi: string, teks: string, sumber: string}[]}
 */
function ambilTips(hasil) {
  const jumlah = hasil.length === 1 ? 4 : 2;
  return hasil.flatMap((pref) =>
    TIPS_PREFERENSI[pref].slice(0, jumlah).map((t) => ({ preferensi: pref, ...t }))
  );
}

/**
 * Menyusun satu kalimat deskripsi hasil.
 * @param {string[]} hasil contoh: ["visual"] atau ["visual", "auditori"]
 * @returns {string}
 */
function susunDeskripsi(hasil) {
  if (hasil.length === 1) {
    return "Kamu cenderung lebih mudah menangkap informasi lewat " + CARA_MENANGKAP[hasil[0]] + ".";
  }
  return (
    "Kamu punya dua preferensi yang sama kuat, jadi cenderung lebih mudah menangkap informasi lewat " +
    CARA_MENANGKAP[hasil[0]] + ", juga lewat " + CARA_MENANGKAP[hasil[1]] + "."
  );
}

if (typeof module !== "undefined") {
  module.exports = {
    SUMBER_SOAL, DASAR_KUNCI, INDIKATOR, BANK_SOAL, KUNCI_JAWABAN, KUNCI_DENGAN_DASAR,
    PILIHAN_8_SOAL, pilihSoalPerIndikator, ambilSoal, hitungHasil,
    SUMBER_TIPS, CARA_MENANGKAP, DESKRIPSI_PREFERENSI, TIPS_PREFERENSI, SARAN_UMUM, DISCLAIMER, ambilTips,
    susunDeskripsi,
  };
}
