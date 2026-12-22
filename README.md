# BelajarPas: Kuis Gaya Belajar

Website kuis 8 soal untuk mengetahui preferensi belajar (visual, auditori, atau kinestetik), dibuat dengan HTML, CSS, dan JavaScript murni tanpa framework.
Tugas Bagian 3 Tes Keahlian LKP Grafologi Indonesia. BelajarPas adalah produk fiktif untuk keperluan tes.

## Struktur proyek

```
belajarpas/
  index.html        landing page
  kuis.html         8 soal dan formulir
  hasil.html        halaman hasil
  tentang.html      tentang dan metodologi
  privasi.html      kebijakan privasi
  404.html          halaman tidak ditemukan
  css/style.css     tema warna dan tata letak
  js/data.js        soal, kunci, deskripsi, tips, saran (gabungan soal.js dan tips.js)
  js/state.js       sessionStorage dan penangkapan UTM
  js/tracking.js    Meta Pixel (mode demo) dan event
  js/kuis.js        alur soal, validasi, penghitungan
  js/hasil.js       tampilan hasil dan tombol bagikan
  js/navigasi.js    izin masuk kuis dan hasil, pop up keluar, reset progres
  tes/cek-data.js   pengujian data soal, kunci, dan dasar sumber (node tes/cek-data.js)
  assets/           favicon dan gambar Open Graph
```

## Cara menjalankan

- **Cepat:** buka `index.html` langsung di Chrome. Semua alur berjalan, kecuali halaman 404 (hanya berfungsi di server).
- **Seperti di Vercel:** jalankan server lokal dari folder ini, misalnya `npx serve .` atau `python -m http.server 8000`, lalu buka `http://localhost:8000`.
- **Online:** unggah folder ini ke GitHub, lalu impor repositorinya di Vercel (Framework Preset: Other, tanpa build command). Vercel otomatis memakai `404.html` untuk alamat yang tidak ada.

## Setelah online di Vercel

1. Di `index.html`, ubah `og:image` menjadi alamat lengkap, misalnya `https://nama-proyek.vercel.app/assets/og-image.png`, supaya gambar pratinjau muncul saat tautan dibagikan.
2. Pixel ID asli (kalau nanti dipakai): isi `PIXEL_ID` di `js/tracking.js`. Selama kosong, website berjalan dalam mode demo.

## Tracking (mode demo)

Selama `PIXEL_ID` kosong, setiap event hanya ditulis ke console browser dengan awalan `[demo]` dan tidak dikirim ke mana pun.

| Event | Jenis | Dipicu saat | Parameter |
|---|---|---|---|
| PageView | Standar | Setiap halaman dibuka | tidak ada |
| StartQuiz | Custom | Tombol "Cek Preferensi Belajarmu" ditekan | tidak ada |
| Lead | Standar | Formulir valid terkirim | `content_name` dan UTM yang tersimpan |
| ViewResult | Custom | Halaman hasil tampil | `preferensi` (contoh: `visual` atau `visual_auditori`) |

Nama dan email tidak pernah masuk ke parameter event. `tracking.js` juga membuang parameter bernama `nama`, `email`, dan sejenisnya sebagai pengaman.

**Tips pengujian:** di DevTools > Console, centang **Preserve log** supaya event StartQuiz dan Lead tidak hilang saat pindah halaman.

## Data yang disimpan di sessionStorage

| Kunci | Isi |
|---|---|
| `bp_utm` | UTM dari alamat (tidak ditimpa oleh kunjungan tanpa UTM, tetap ada saat kuis diulang) |
| `bp_soal` | Set 8 id soal untuk sesi ini (1 soal per indikator); dihapus saat kuis diulang supaya set berikutnya baru |
| `bp_izin_kuis` | Izin masuk halaman kuis, disimpan saat tombol mulai kuis atau "Ulangi Kuis" diklik, dipakai sekali |
| `bp_izin_hasil` | Izin masuk halaman hasil, disimpan tepat sebelum formulir valid berpindah ke hasil, dipakai sekali |
| `bp_urutan` | Urutan pilihan jawaban yang sudah diacak per soal |
| `bp_jawaban` | Jawaban per nomor soal |
| `bp_posisi` | Posisi soal terakhir |
| `bp_hasil` | Hasil akhir, contoh `["visual"]` |
| `bp_nama` | Nama untuk sapaan |

Email tidak disimpan di mana pun. Semua data terhapus otomatis saat tab ditutup.

## Logika penilaian

Setiap soal punya tepat satu pilihan untuk Visual, Auditori, dan Kinestetik. Setiap jawaban bernilai 1 poin, total selalu 8. Preferensi dengan poin tertinggi menjadi hasil. Kalau dua preferensi seri, hasilnya ganda (contoh "Visual dan Auditori") dengan 2 tips dari masing-masing. Seri tiga arah tidak mungkin karena 8 tidak habis dibagi 3.

Soal yang dipakai: setiap sesi mengambil 1 soal acak dari setiap indikator di bank 20 soal, jadi tetap 8 soal yang mewakili 8 indikator berbeda. Lihat bagian "Pengacak Soal per Indikator".

## Hasil pengujian

Skenario uji di bagian 16 dokumen requirement sudah dijalankan otomatis di Chrome headless (layar 360 x 640 dan 1280 x 800):

| No | Skenario | Status |
|---|---|---|
| 1 | Landing dengan `?utm_source=instagram&utm_medium=paid_social` menyimpan UTM | Lolos |
| 2 | Tombol atas dan bawah membuka kuis, console `[demo] StartQuiz` | Lolos |
| 3 | Semua jawaban Visual menghasilkan Visual dengan 4 tips | Lolos |
| 4 | Skor 4 Visual dan 4 Auditori menghasilkan "Visual dan Auditori" | Lolos |
| 5 | Lanjut tidak bisa ditekan sebelum memilih | Lolos |
| 6 | Kembali: jawaban dan urutan pilihan sama, jawaban bisa diganti | Lolos |
| 7 | Muat ulang di soal 5 lanjut di soal 5 | Lolos |
| 8 | Pesan kesalahan untuk nama 1 huruf, email tanpa "@", tanpa centang | Lolos |
| 9 | `[demo] Lead` berisi UTM, tanpa nama dan email | Lolos |
| 10 | Tidak ada request yang membawa nama atau email | Lolos |
| 11 | Membuka `hasil.html` langsung diarahkan ke landing | Lolos |
| 12 | Tautan WhatsApp berisi UTM WhatsApp, tanpa nama | Lolos |
| 13 | Ulangi Kuis menghapus data, UTM tetap | Lolos |
| 14 | Alamat yang tidak ada menampilkan 404 | Lolos (di server lokal) |
| 15 | Seluruh alur bisa dijalankan dengan keyboard | Lolos |
| 16 | Tidak ada geser ke samping di 360 piksel, tombol atas terlihat | Lolos |
| 17 | Demo Vercel dibuka dari HP lain | Diuji setelah online |

Skenario 14 di Vercel dan 17 perlu diuji ulang sendiri setelah website online, termasuk di HP asli.

## Keputusan desain

- Formulir diletakkan setelah soal dan sebelum hasil, supaya hambatan di awal kecil.
- Penilaian memakai kunci jawaban tanpa AI, jadi hasilnya konsisten dan mudah dijelaskan.
- Hanya preferensi terkuat yang ditampilkan, supaya hasil fokus.
- Istilah yang dipakai adalah "preferensi", bukan "gaya belajar bawaan", karena penelitian tidak mendukung klaim bahwa belajar sesuai satu gaya meningkatkan hasil belajar.
- Tracking berjalan dalam mode demo karena soal melarang memasang kode di akun iklan sungguhan.
- Email tidak disimpan, sesuai prinsip pengumpulan data terbatas.
- Warna utama `#602373` dari theme-color situs Grafologi Indonesia; font Poppins dari Google Fonts.

## Prompt AI

Penulisan kode dibantu AI (Claude) dengan prompt:

> buatkan web dengan berdasarkan dokumen requirement ini. Dan ini dibuat untuk mengerjakan soal. buat dengan hanya menggunakan html, css, dan js.

Disertai lampiran dokumen requirement, `soal.js`, dan `tips.js`.

## Sumber

- Fleming, N. D., & Mills, C. (1992). Not Another Inventory, Rather a Catalyst for Reflection.
- Dewi, R., & Budimarwanti, C. (2025). Validitas dan Reliabilitas Instrumen Penilaian Gaya Belajar Siswa.
- DePorter, B., & Hernacki, M. Quantum Learning.
- Texas A&M University Academic Success Center, Learning Modalities.
- Dunlosky dan rekan (2013), Improving Students' Learning With Effective Learning Techniques.
- Weinstein, Madan, dan Sumeracki (2018), Teaching the science of learning.
- Pashler dan rekan (2008), Learning Styles: Concepts and Evidence.
- Husmann dan O'Loughlin (2019), Another Nail in the Coffin for Learning Styles?
- Meta for Developers, Conversion Tracking.
- W3C, Understanding SC 1.4.3 Contrast (Minimum).
- Apple Developer, UI Design Dos and Don'ts.
- UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.

Tautan lengkap tiap sumber penelitian ada di halaman `tentang.html`.

## Perbaikan Tampilan

Tampilan disesuaikan dengan prinsip desain grafis dan tema visual situs induk, grafologiindonesia.com. Logika aplikasi tidak diubah: `js/state.js`, `js/tracking.js`, `js/kuis.js`, dan `js/data.js` sama persis dengan versi sebelumnya. Di `js/hasil.js` hanya ditambah satu baris tampilan yang mengisi atribut `data-preferensi` pada kartu kepala hasil.

### Token warna

| Token | Kode | Asal | Dipakai untuk |
|---|---|---|---|
| `--ungu` | #602373 | theme-color resmi situs | Logo, progress bar, pilihan terpilih, tautan, cincin fokus |
| `--ungu-tua` | #300F3E | Diambil dari tangkapan layar situs | Semua judul, nomor langkah dan nomor tips (16,62:1 di atas putih) |
| `--ungu-sedang` | #8264A0 | Diambil dari tangkapan layar situs | Subjudul hero, garis tepi lencana, hover pilihan (4,91:1 di atas putih) |
| `--magenta` | #DF1869 | Diambil dari tangkapan layar situs | Khusus tombol aksi utama dan lingkaran ikon (teks putih 4,70:1) |
| `--magenta-gelap` | #B8125A | Diambil dari tangkapan layar situs | Hover dan active tombol utama (teks putih 6,42:1) |
| `--kuning` | #FBBE0E | Diambil dari tangkapan layar situs | Hanya dekorasi: garis bawah kata kunci dan garis pendek di bawah h2 |
| `--kuning-muda-1` / `--kuning-muda-2` | #FFE793 / #FFF6DB | Diambil dari tangkapan layar situs | Gradasi kartu sorotan |
| `--lavender` | #F2EEFC | Diambil dari tangkapan layar situs | Latar bagian, latar halaman baca, kartu sekunder |
| `--latar` | #FEF9FD | Diambil dari tangkapan layar situs | Latar halaman |
| `--garis` | #E3D9E7 | Turunan | Garis tepi pilihan dan kolom, tombol nonaktif |
| `--teks` / `--teks-2` | #2B2230 / #5E5C5F | Turunan | Isi paragraf (15,28:1) dan teks keterangan (6,62:1) |
| `--merah` | #C0392B | Umum | Pesan kesalahan formulir |

Bentuk dan ruang: sudut tombol 12px, sudut kartu 24px, bayangan lembut `0 8px 24px rgba(48, 15, 62, 0.08)`, lebar baca 680px, lebar landing 1080px (juga dipakai top bar dan footer di semua halaman, supaya logo dan tautan tidak berpindah posisi).

### Skala jarak

Semua jarak diambil dari landing page dan disimpan sebagai token di `:root`, lalu dipakai di semua halaman. Dengan begitu, jarak antarelemen sama di setiap halaman dan cukup diubah di satu tempat.

| Token | HP | Layar lebar (768px ke atas) | Dipakai untuk |
|---|---|---|---|
| `--ruang-item` | 12px | 12px | Antar pilihan jawaban, tombol bertumpuk, kartu chip di hero |
| `--ruang-kartu` | 16px | 24px | Antar kartu: manfaat, langkah, tips, saran, kartu kepala dan isi hasil |
| `--ruang-judul` | 20px | 28px | Dari judul ke isinya: h2 bagian, judul soal, sub-judul halaman, antar kolom formulir |
| `--ruang-blok` | 32px | 40px | Antar blok di dalam satu kartu (bagian Tentang dan Privasi, blok hasil, tombol navigasi kuis, disclaimer) |
| `--ruang-atas` | 32px | 64px | Awal konten di bawah top bar, sama dengan bagian atas hero |
| `--ruang-bagian` | 56px | 80px | Antar bagian landing page, dan akhir konten sebelum footer di semua halaman |
| `--pad-kartu` | 24px 20px | 32px | Padding kartu utama: masalah, manfaat, kuis, isi hasil, Tentang, Privasi |
| `--pad-kartu-kecil` | 20px | 24px | Padding kartu kecil: langkah, tips, saran, catatan, contoh, disclaimer |
| `--pad-sorot` | 32px 20px | 48px 40px | Padding kartu sorotan kuning: ajakan penutup dan kepala hasil |

Penyesuaian dari versi sebelumnya supaya semua halaman konsisten:
- Kartu kuis, isi hasil, Tentang, dan Privasi di layar lebar memakai padding 32px (sebelumnya 40px), sama dengan kartu di landing page.
- Jarak awal konten di halaman kuis, hasil, Tentang, Privasi, dan 404 menjadi 32px di HP dan 64px di layar lebar, sama dengan hero.
- Jarak judul ke isi di halaman hasil, Tentang, dan Privasi menjadi 20px dan 28px (sebelumnya 12px atau 24px).
- Antar kartu tips dan saran menjadi 16px dan 24px (sebelumnya 12px), sama dengan antar kartu di landing page.
- Di landing page sendiri: kartu langkah di layar lebar memakai padding 24px (sebelumnya 28px 24px), antar kartu manfaat 24px di layar lebar, catatan memakai padding kartu kecil, dan jarak bawah hero di HP 56px.
- Footer berlatar `--lavender` di semua halaman.

### Prinsip desain yang diterapkan

- **Hierarki:** h1 30px, h2 24px, h3 18px di HP; 44px, 32px, 20px di layar lebar. Semua judul berwarna `--ungu-tua`.
- **Titik fokus:** magenta hanya dipakai untuk tombol aksi utama dan lingkaran ikon, jadi tombol utama selalu menjadi elemen paling mencolok.
- **Repetisi:** sudut kartu 24px, sudut tombol 12px, dan lencana berbentuk pil dipakai di semua halaman.
- **Perataan:** hero dan ajakan penutup rata tengah; bagian berisi daftar atau paragraf panjang rata kiri.
- **Ruang kosong:** jarak antarbagian 56px di HP dan 80px di layar lebar; padding kartu minimal 20px. Semua jarak memakai token di bagian "Skala jarak".
- **Keseimbangan:** landing page memakai grid 4 kolom (manfaat) dan 3 kolom (cara kerja) di layar lebar; halaman lain dibungkus kartu putih di atas latar lavender.

### Perubahan per halaman

**Komponen bersama**
- Latar halaman `--latar`; header putih dengan bayangan lembut menggantikan garis bawah.
- Top bar dan footer sama di semua halaman. Lihat bagian "Navigasi dan Reset Progres" untuk rinciannya.
- Tombol utama magenta dengan hover `--magenta-gelap`; tombol kedua bergaris tepi ungu dengan latar putih; tombol nonaktif berlatar `--garis` dengan teks `--teks-2`, tanpa bayangan.

**Landing page (index.html)**
- Hero rata tengah dengan gradasi `--latar` ke `--lavender` dan pola kisi 40px dari CSS.
- Frasa "cara belajar" pada judul diberi garis bawah kuning melengkung dari SVG inline (`aria-hidden`).
- Subjudul `--ungu-sedang` berat 500. Latar tepat di belakang subjudul dibuat polos `--latar` dengan tepi memudar, supaya garis kisi tidak menurunkan kontrasnya di bawah 4,5:1.
- Tombol "Cek Preferensi Belajarmu" magenta dengan ikon panah kanan, selebar layar di HP dan 320px di layar lebar.
- Label Visual, Auditori, dan Kinestetik menjadi tiga kartu kecil dengan ikon putih di lingkaran magenta 40px.
- Paragraf masalah di kartu putih bergaris tepi kiri 4px `--ungu`.
- Kartu manfaat dengan ikon di lingkaran magenta 48px, 4 kolom di layar lebar.
- Nomor langkah di lingkaran `--ungu-tua` 44px, 3 kolom rata tengah di layar lebar.
- Ajakan penutup di kartu sorotan kuning dengan tombol magenta yang sama.

**Kuis dan formulir (kuis.html)**
- Latar `--lavender`; progres, soal, pilihan, dan tombol dibungkus satu kartu putih (padding `--pad-kartu`: 24px 20px di HP, 32px di layar lebar).
- Progress bar setinggi 8px; teks "Soal X dari 8" `--teks-2`.
- Judul soal 20px di HP dan 24px di layar lebar.
- Pilihan bersudut 16px; hover bergaris `--ungu-sedang`; terpilih bergaris `--ungu` dengan latar `--lavender`.
- Tombol "Lanjut" dan "Lihat Hasil" magenta dengan ikon panah.
- Kolom isian bersudut 12px; saat fokus bergaris `--ungu` dengan cincin ungu transparan.

**Hasil (hasil.html)**
- Kepala hasil menjadi kartu sorotan kuning berisi ikon preferensi (lingkaran magenta 56px; dua ikon untuk hasil ganda), sapaan, label, nama preferensi 36px atau 48px dengan garis bawah kuning per baris, lalu deskripsi.
- Ikon dipilih lewat CSS dari atribut `data-preferensi` yang diisi `hasil.js`.
- Tips menjadi kartu putih bernomor di lingkaran `--ungu-tua`; saran umum menjadi kartu lavender dengan ikon centang ungu.
- Tombol "Bagikan ke WhatsApp" magenta dengan ikon chat sederhana dan "Ulangi Kuis" tombol kedua; berdampingan di layar lebar, bertumpuk di HP.
- Disclaimer di kartu bergaris tepi 1px `--garis`.

**Tentang, Privasi, dan 404**
- Tentang dan Privasi: latar lavender, h1 `--ungu-tua`, isi di kartu putih, h2 dengan garis kuning pendek 48px, kotak contoh berlatar `--lavender`.
- Tanggal pembaruan di Privasi menjadi lencana pil.
- Tombol "Mulai Kuis" di Tentang diubah menjadi tombol kedua, karena magenta hanya untuk lima tombol aksi utama yang ditentukan.
- 404: angka "404" `--ungu-tua` dengan garis bawah kuning, tombol "Kembali ke Beranda" magenta.

### Hasil pemeriksaan

Diperiksa otomatis di Chrome headless pada layar 390 x 844 dan 1280 x 900:

| Pemeriksaan | Hasil |
|---|---|
| Alur landing, 8 soal, formulir, hasil, Ulangi Kuis, Bagikan ke WhatsApp | Lolos (semua skenario uji bagian 16 lolos ulang) |
| Console menampilkan `[demo] StartQuiz`, `[demo] Lead`, `[demo] ViewResult` | Lolos |
| Tombol hero selebar layar (350px) dan terlihat tanpa menggulir di 390 x 844; tidak ada geser samping | Lolos |
| Satu tombol magenta per layar | Lolos (dua tombol di landing tidak pernah tampil di layar yang sama; Tentang dan Privasi tidak punya tombol magenta) |
| Teks minimal 16px; tombol, pilihan, dan kolom minimal 44px | Lolos |
| Kontras teks minimal 4,5:1 | Lolos (terendah 4,70:1, teks putih di tombol magenta) |
| Seluruh alur bisa dijalankan dengan keyboard, fokus selalu terlihat | Lolos |
| id, class, dan atribut yang dilindungi tidak berubah | Lolos |

### Highlight

Highlight dipakai sedikit dan konsisten supaya informasi penting menonjol tanpa menyaingi tombol aksi utama. Hanya ada empat jenis, masing-masing dengan satu makna. Semua memakai token warna yang sudah ada; tidak ada warna baru.

| Jenis | Class | Bentuk | Makna | Batas pemakaian |
|---|---|---|---|---|
| Garis bawah kuning melengkung | `.sorot` | SVG inline `aria-hidden` di bawah kata | Kata kunci pada judul utama | Maksimal 1 per halaman |
| Stabilo kuning | `.stabilo` (pada `<mark>`) | `linear-gradient(transparent 55%, var(--kuning-muda-1) 55%)`, padding 0 2px, `box-decoration-break: clone` | Frasa penting di dalam paragraf | Maksimal 1 frasa per paragraf |
| Kartu sorotan kuning | `.kartu-sorot` | Gradasi `--kuning-muda-1` ke `--kuning-muda-2`, sudut 24px | Momen "hasil" atau ajakan akhir | Maksimal 1 per bagian |
| Label pil ungu | `.label-pil` | Latar `--lavender`, teks `--ungu`, sudut 999px, padding 4px 12px, berat 600 | Penanda kategori atau keterangan singkat | Hanya untuk label, bukan kalimat |

Kontras teks di atas highlight: `--teks` di atas `--kuning-muda-1` 12,45:1; `--teks-2` di atas `--kuning-muda-1` 5,39:1; `--ungu` di atas `--lavender` 9,27:1.

**Tempat pemakaian**

| Halaman | Bagian | Highlight |
|---|---|---|
| Landing | Hero | `.sorot` pada "cara belajar" (sudah ada sebelumnya) |
| Landing | Masalah | `.stabilo` pada "membaca ulang" |
| Landing | Manfaat | Tidak ada highlight warna (kartu sudah punya ikon magenta) |
| Landing | Cara kerja | Tidak ada highlight; ketiga langkah tampil setara |
| Landing | Ajakan penutup | `.kartu-sorot` (sudah ada sebelumnya) |
| Kuis | Layar soal | Tidak ada highlight, supaya pengguna fokus menjawab |
| Kuis | Formulir | `.stabilo` pada seluruh kalimat "Data ini tidak dikirim ke server mana pun.", ikon gembok di luar sorotan |
| Hasil | Kepala hasil | `.kartu-sorot` dan garis bawah kuning pada nama preferensi (sudah ada sebelumnya) |
| Hasil | Tips belajar untukmu | Tidak ada highlight; dua subjudul h3 "Sesuai preferensi ..." dan "Ampuh untuk semua preferensi" |

**Penanda pendukung (bukan highlight warna)**

- Cara kerja: setiap langkah menjadi kartu bergaris tepi dengan garis penghubung putus-putus `--ungu-sedang` (vertikal di HP, horizontal di belakang lingkaran nomor di layar lebar). Garis dibuat dengan pseudo-element dan tidak menimpa teks.
- Disclaimer di halaman hasil diberi ikon info `--ungu-sedang` dan sengaja tidak diberi warna kuning.
- Tips nomor 1 di setiap kelompok diberi garis tepi kiri 4px `--kuning` sebagai tips yang disarankan dicoba lebih dulu. Nomor 1 tetap tampil, jadi warna bukan satu-satunya penandanya.

Semua ikon memakai SVG inline bergaya garis dengan `aria-hidden="true"`, termasuk ikon label yang disalin `hasil.js` dari kepala hasil. Di `js/hasil.js` hanya ditambahkan kode tampilan untuk label pil dan ikonnya.

**Hasil pemeriksaan highlight** (Chrome headless, 390 x 844 dan 1280 x 800)

| Pemeriksaan | Hasil |
|---|---|
| Alur lengkap; console `[demo] StartQuiz`, `[demo] Lead`, `[demo] ViewResult` | Lolos |
| Paling banyak satu jenis highlight kuning per bagian landing page | Lolos |
| Tombol magenta tetap paling mencolok di setiap layar yang memuatnya | Lolos |
| Garis penghubung tidak menimpa teks atau ikon | Lolos (HP dan layar lebar) |
| Kontras teks di atas highlight minimal 4,5:1 | Lolos (terendah 5,39:1) |
| Ikon dan garis dekorasi `aria-hidden`; urutan baca benar | Lolos |
| id, class, dan atribut yang dipakai JavaScript tidak berubah | Lolos |

## Pengacak Soal per Indikator

Sebelumnya kuis selalu memakai 8 soal yang sama (`PILIHAN_8_SOAL`), sehingga 12 soal di bank tidak pernah terpakai. Sekarang setiap sesi kuis memilih soal acak per indikator, dan setiap pilihan jawaban menyimpan dasar sumber yang bisa ditelusuri.

### Cara kerja pemilihan soal

1. Saat halaman kuis dibuka, `kuis.js` memanggil `siapkanSoal()`.
2. Kalau `bp_soal` di sessionStorage berisi set yang valid (8 id, semua ada di `BANK_SOAL`, tanpa id ganda, dan setiap indikator terwakili tepat satu kali), set itu dipakai lagi. Karena itu memuat ulang halaman atau menekan "Kembali" tetap menampilkan soal yang sama.
3. Kalau belum ada atau tidak valid, `pilihSoalPerIndikator()` di `data.js` mengambil 1 soal acak (`Math.random()`) dari setiap indikator, mengikuti urutan kunci di `INDIKATOR`. Set baru disimpan ke `bp_soal`, lalu `bp_urutan`, `bp_jawaban`, dan `bp_posisi` dihapus supaya tidak tercampur dengan set lama.
4. Soal pembuka selalu soal dari indikator metode belajar, yang paling mudah dijawab.
5. "Ulangi Kuis" menghapus `bp_soal`, jadi sesi berikutnya mendapat set baru. UTM tidak ikut dihapus.
6. `PILIHAN_8_SOAL` tetap ada di `data.js` sebagai cadangan, tetapi tidak lagi dipakai `kuis.js`.

| Indikator | Nomor soal | Jumlah |
|---|---|---|
| metode | 1, 10, 17, 18 | 4 |
| media | 7, 8, 14, 19 | 4 |
| hafalan | 4, 13, 16 | 3 |
| praktik | 6, 11, 12 | 3 |
| konsentrasi | 5, 20 | 2 |
| gerak | 9, 15 | 2 |
| instruksi | 2 | 1 |
| catatan | 3 | 1 |

Kemungkinan kombinasi soal: 4 x 4 x 3 x 3 x 2 x 2 x 1 x 1 = 576 set berbeda.

### Sumber dasar kunci jawaban

| Kode sumber | Sumber |
|---|---|
| `fleming1992` | Fleming, N. D., & Mills, C. (1992). Not Another Inventory, Rather a Catalyst for Reflection. To Improve the Academy, 11, 137. |
| `lehigh` | Lehigh University, Administering the VARK Learning Styles Survey (ringkasan definisi kategori Fleming dan Mills, 1992) |
| `dewi2025` | Dewi, R., & Budimarwanti, C. (2025). Validitas dan Reliabilitas Instrumen Penilaian Gaya Belajar Siswa. Jurnal Riset Pembelajaran Kimia, 10(1), 36-42. Tabel 1, hal. 39-40. |
| `tamu` | Texas A&M University Academic Success Center, Learning Modalities |

Kode dasar disimpan di konstanta `DASAR_KUNCI` (ringkasan isi sumber dan kode sumbernya). Awalan `FM` merujuk Fleming dan Mills (1992) lewat ringkasan Lehigh, `DB` merujuk indikator di Dewi dan Budimarwanti (2025), dan `TAMU` merujuk panduan Texas A&M University.

### Kunci jawaban beserta dasarnya

Setiap pilihan di `BANK_SOAL` punya properti `dasar` (array kode dasar), dan setiap soal punya `kekuatanDasar`: `langsung` kalau perilaku di soal sesuai langsung dengan indikator atau strategi di sumber, `turunan` kalau hanya diturunkan dari definisi umum modalitas. `KUNCI_DENGAN_DASAR` membentuk kunci dan dasarnya sekaligus: `{ idSoal: { kodePilihan: { preferensi, dasar } } }`.

| No | Indikator | Pilihan visual | Pilihan auditori | Pilihan kinestetik | kekuatanDasar |
|---|---|---|---|---|---|
| 1 | metode | DB-V-metode, FM-V | DB-A-metode, FM-A | DB-K-metode, FM-K | langsung |
| 2 | instruksi | DB-V-instruksi | DB-A-instruksi | DB-K-melakukan | langsung |
| 3 | catatan | DB-V-rapi, TAMU-V | FM-A, TAMU-A | DB-K-melakukan | langsung |
| 4 | hafalan | FM-V | TAMU-A | DB-K-metode, TAMU-K | langsung |
| 5 | konsentrasi | DB-V-rapi | DB-A-konsentrasi | DB-K-konsentrasi, TAMU-K | langsung |
| 6 | praktik | FM-V | FM-A | DB-K-melakukan, FM-K | langsung |
| 7 | media | FM-V | FM-A, TAMU-A | FM-K | langsung |
| 8 | media | FM-V, TAMU-V | FM-A | FM-K, TAMU-K | langsung |
| 9 | gerak | TAMU-V | TAMU-A | DB-K-konsentrasi | turunan |
| 10 | metode | TAMU-V | TAMU-A | TAMU-K | langsung |
| 11 | praktik | FM-V | DB-A-metode | TAMU-K, FM-K | langsung |
| 12 | praktik | FM-V | FM-A | DB-K-melakukan | langsung |
| 13 | hafalan | FM-V | FM-A | FM-K | turunan |
| 14 | media | TAMU-V | FM-A | TAMU-K | turunan |
| 15 | gerak | FM-V | TAMU-A | DB-K-melakukan | turunan |
| 16 | hafalan | FM-V | FM-A | FM-K | langsung |
| 17 | metode | FM-V | FM-A | FM-K | langsung |
| 18 | metode | TAMU-V | TAMU-A | TAMU-K | langsung |
| 19 | media | FM-V | TAMU-A | TAMU-K | langsung |
| 20 | konsentrasi | DB-V-metode | FM-A | DB-K-konsentrasi | turunan |

Catatan soal 4: pilihan kinestetik ("menghafal sambil berjalan") memakai `DB-K-metode`, karena menghafal sambil berjalan termasuk indikator metode belajar kinestetik di Dewi dan Budimarwanti (2025).

### Pengujian data

Jalankan `node tes/cek-data.js` (tanpa library). Skrip ini memeriksa bahwa bank berisi 20 soal dengan id unik, setiap soal punya tepat satu pilihan per preferensi, setiap pilihan punya kode dasar yang valid dan preferensinya cocok, setiap kode sumber terdaftar, dan `pilihSoalPerIndikator()` yang dijalankan 1.000 kali selalu menghasilkan 8 soal unik (satu per indikator) serta pernah memilih seluruh 20 soal.

### Batasan

- Soal dalam satu indikator dianggap setara, tetapi belum diuji secara statistik.
- Bank soal ini belum diuji validitas dan reliabilitasnya. Dewi dan Budimarwanti (2025) menunjukkan pentingnya uji ini: dari 25 item angket mereka, 8 item tidak valid setelah diuji pada 153 siswa.
- Soal 9, 13, 14, 15, dan 20 berdasar "turunan", yaitu diturunkan dari definisi umum modalitas, bukan dari indikator perilaku yang diuji langsung.
- Hasil kuis tetap untuk refleksi diri, bukan diagnosis. Halaman Lehigh University yang merangkum VARK juga menekankan bahwa kuesioner seperti ini dibuat untuk memulai refleksi, bukan untuk mendiagnosis.

### Hasil pengujian browser

Diuji di Chrome headless (390 x 844):

| No | Skenario | Status |
|---|---|---|
| 1 | Beberapa sesi setelah "Ulangi Kuis" mendapat set soal berbeda, masing-masing tetap 8 soal | Lolos (6 sesi, 6 set berbeda) |
| 2 | Muat ulang di soal 5 menampilkan soal, urutan pilihan, dan jawaban yang sama | Lolos |
| 3 | "Kembali" ke soal sebelumnya menampilkan soal dan jawaban yang sama | Lolos |
| 4 | `bp_soal` diisi data rusak lalu dimuat ulang: set baru dibuat dari soal 1 tanpa error | Lolos (6 jenis data rusak) |
| 5 | Hasil, tips, `[demo] Lead`, dan `[demo] ViewResult` tetap muncul | Lolos |

## Navigasi dan Reset Progres

### Izin masuk

Pengunjung selalu mulai dari halaman utama. Semua aturan ini ada di `js/navigasi.js`, yang dimuat di awal `<body>` setiap halaman tepat setelah `js/state.js`, supaya pemeriksaan berjalan sebelum isi halaman tampil. Setiap `<body>` punya `data-halaman`: `beranda`, `kuis`, `hasil`, `tentang`, `privasi`, atau `404`.

| Halaman | Jenis navigasi | Yang terjadi |
|---|---|---|
| `kuis.html` | Muat ulang | Kuis berlanjut, progres tetap ada |
| `kuis.html` | Bukan muat ulang, ada `bp_izin_kuis` | Izin dihapus, progres direset, kuis baru dari soal 1 |
| `kuis.html` | Bukan muat ulang, tanpa izin | Progres direset, pindah ke halaman utama |
| `hasil.html` | Muat ulang dan hasil masih ada | Hasil tampil |
| `hasil.html` | Bukan muat ulang, ada `bp_izin_hasil` | Izin dihapus, hasil tampil |
| `hasil.html` | Selain itu | Progres direset, pindah ke halaman utama |
| `kuis.html` atau `hasil.html` | Ditampilkan dari cache browser (tombol Back, `pageshow` dengan `persisted`) | Progres direset, pindah ke halaman utama |

Jenis navigasi dibaca dari `performance.getEntriesByType("navigation")[0].type`. Izin kuis disimpan saat tautan ber-atribut `data-mulai-kuis` diklik (dua tombol "Cek Preferensi Belajarmu" di halaman utama dan tombol ajakan di halaman Tentang) dan saat "Ulangi Kuis" ditekan. Izin hasil disimpan `kuis.js` tepat sebelum pindah ke halaman hasil. Halaman yang dialihkan disembunyikan dulu, jadi soal atau hasil lama tidak sempat terlihat.

### Kapan progres direset

- Keluar dari halaman kuis lewat tautan di header. Kalau sudah ada minimal 1 jawaban, pop up konfirmasi muncul dulu; kalau belum ada, halaman langsung berpindah.
- Memilih "Ya, Keluar" di pop up.
- Keluar dari halaman hasil lewat logo atau "Kembali ke Beranda" di header (tanpa pop up). Header hasil sengaja tidak memuat Tentang dan Privasi supaya membaca halaman lain tidak menghapus hasil; Tentang tetap bisa dibuka dari "Cara penilaian dan dasar penelitian" di tab baru.
- Kembali ke halaman kuis atau hasil lewat tombol Back atau Forward browser.
- Membuka `kuis.html` atau `hasil.html` langsung tanpa izin.
- Menekan "Ulangi Kuis" atau menutup tab.

Yang tidak mereset progres: memuat ulang halaman, tautan "Kebijakan Privasi" di formulir (terbuka di tab baru), "Cara penilaian dan dasar penelitian" (terbuka di tab baru), dan "Bagikan ke WhatsApp". `bp_utm`, `bp_izin_kuis`, dan `bp_izin_hasil` tidak ikut dihapus oleh `resetKuis()`.

### Pop up konfirmasi

Dibuat dengan elemen bawaan `<dialog>` dan `showModal()`, jadi fokus otomatis terkunci di dalam pop up dan Esc berfungsi. Isinya ikon keluar di lingkaran magenta 56px, judul "Yakin mau keluar?", teks penjelas, tombol utama (magenta, fokus pertama), dan tombol "Ya, Keluar" (garis tepi ungu). Teks penjelas dan tombol utama mengikuti layar yang sedang tampil, dibaca dari `#layar-form` tepat sebelum pop up dibuka:

| Layar | Isi | Tombol utama |
|---|---|---|
| Soal | Progresmu tidak akan disimpan. | Lanjutkan Kuis |
| Form | Jawaban kuismu akan hilang. | Lanjutkan |

Konfirmasi cadangan `window.confirm()` untuk browser tanpa `<dialog>` memakai teks yang sama ("Yakin mau keluar? " lalu teks penjelas). Esc dan klik di luar kartu sama dengan tombol utama, dan setelah pop up tertutup fokus kembali ke tautan yang diklik. Di HP tombol bertumpuk dengan "Lanjutkan Kuis" di atas; di layar lebar berdampingan dengan "Lanjutkan Kuis" di kanan. Animasi muncul 150ms dimatikan saat `prefers-reduced-motion: reduce`.

### Keterbatasan dialog tutup tab

Browser tidak mengizinkan pop up buatan sendiri saat tab ditutup. Selama ada jawaban di halaman kuis, `navigasi.js` memasang `beforeunload`, sehingga browser menampilkan dialog bawaannya. Teks dialog ditentukan browser, bukan oleh BelajarPas, dan dialog ini hanya muncul kalau pengguna sudah berinteraksi dengan halaman. Di banyak browser HP dialog ini tidak muncul sama sekali. Dialog tidak muncul setelah "Ya, Keluar" atau saat formulir valid dikirim. Kalau tab yang ditutup dipulihkan, aturan izin masuk akan mereset progres dan mengarahkan pengguna ke halaman utama.

### Perubahan tampilan per halaman

- **Semua halaman selain kuis dan hasil:** header yang sama, yaitu logo di kiri (tautan ke halaman utama, dengan `aria-current="page"` di halaman utama) serta "Beranda", "Tentang", dan "Privasi" di kanan. "Privasi" memakai `aria-label="Kebijakan Privasi"`. Halaman aktif ditandai garis bawah kuning. Di layar di bawah 430px, logo dan jarak antartautan dirapatkan supaya tetap satu baris di 360px, tanpa mengecilkan huruf tautan di bawah 16px. Footer di semua halaman hanya berisi keterangan "BelajarPas adalah produk fiktif untuk keperluan tes.", tanpa tautan. Gaya `header-tengah` dihapus.
- **Komponen `.hero-halaman`:** hero untuk Tentang dan 404, dengan gradasi dan pola kisi yang sama dengan hero halaman utama. Di Tentang dipakai versi ringkas tanpa pola kisi (`.hero-artikel`). Lihat bagian "Peran Halaman".
- **Tentang:** tata letak artikel. Lihat bagian "Peran Halaman".
- **Kebijakan Privasi:** tata letak dokumen. Lihat bagian "Peran Halaman". Kalimat tentang kapan data terhapus diperbarui sesuai aturan reset yang baru.
- **Kuis:** header ringkas (logo dan "Keluar"), footer tanpa tautan, ditambah pop up konfirmasi.
- **Hasil:** header ringkas (logo dan "Kembali ke Beranda" dengan ikon panah kiri, gaya `.nav-ringkas` yang sama dengan "Keluar" di kuis), dengan latar gradasi dan pola kisi hero di belakang kartu kepala hasil. "Cara penilaian dan dasar penelitian" terbuka di tab baru.
- **404:** header dan footer baru, dengan latar hero di belakang angka 404. Semua tautan dan file memakai jalur absolut.

### Hasil pengujian

Diuji di Chrome headless pada 390 x 844 dan 1280 x 800. Semua skenario lolos di kedua ukuran:

| No | Skenario | Status |
|---|---|---|
| 1 | Membuka `kuis.html` langsung | Lolos (pindah ke halaman utama; isi kuis tidak sempat tampil) |
| 2 | Membuka `hasil.html` langsung | Lolos (hasil lama juga dihapus) |
| 3 | Klik "Cek Preferensi Belajarmu" | Lolos |
| 4 | Menjawab 3 soal lalu memuat ulang | Lolos |
| 5 | Menjawab 3 soal lalu klik "Tentang" di header | Lolos |
| 6 | "Lanjutkan Kuis", Esc, atau klik di luar kartu | Lolos |
| 7 | "Ya, Keluar" | Lolos |
| 8 | Klik "Beranda" sebelum menjawab | Lolos |
| 9 | Menutup tab setelah menjawab | Lolos (dialog bawaan muncul di Chrome desktop) |
| 10 | Klik "Kebijakan Privasi" di formulir | Lolos |
| 11 | Menyelesaikan kuis | Lolos |
| 12 | Memuat ulang halaman hasil | Lolos |
| 13 | Dari hasil klik "Tentang" lalu Back | Lolos |
| 14 | Klik "Cara penilaian dan dasar penelitian" | Lolos |
| 15 | Klik "Ulangi Kuis" | Lolos |
| 16 | Semua halaman di layar 360px | Lolos (header satu baris, tanpa geser samping) |
| 17 | Pop up hanya dengan keyboard | Lolos |
| 18 | `prefers-reduced-motion` aktif | Lolos |

## Peran Halaman

Semua halaman memakai satu sistem desain yang sama: token warna, font Poppins, gaya tombol, sudut kartu dan tombol, gaya fokus keyboard, serta header dan footer. Yang berbeda hanya tingkat "ramai" tiap halaman, yaitu seberapa banyak kartu, ikon, warna aksen, dan highlight yang dipakai. Tingkat itu menyesuaikan tugas halamannya: halaman promosi boleh ekspresif, halaman tugas harus tenang, dan halaman bacaan harus nyaman dibaca.

| Halaman | Peran | Tingkat ekspresi | Perubahan |
|---|---|---|---|
| Beranda | Promosi, meyakinkan pengunjung | Tinggi | Tidak berubah |
| Hasil | Puncak pengalaman, layak dibagikan | Tinggi | Tidak berubah |
| Kuis | Alur tugas, harus fokus | Rendah | Header ringkas |
| Tentang | Bacaan seperti artikel | Sedang | Tata letak artikel |
| Kebijakan Privasi | Dokumen resmi | Paling rendah | Tata letak dokumen |
| 404 | Utilitas | Rendah | Tidak berubah |

**Aturan highlight:** Tentang paling banyak punya 2 elemen sorotan, yaitu langkah bernomor pada cara penilaian dan 1 kartu kuning contoh perhitungan. Kebijakan Privasi tidak punya kartu kuning, kartu berikon, stabilo, lencana, maupun garis bawah kuning di isinya. Garis kuning di bawah "Privasi" pada header adalah penanda halaman aktif milik header, yang sama di semua halaman.

### Alasan

- **Konsistensi.** Nielsen Norman Group menempatkan konsistensi dan standar sebagai salah satu dari 10 heuristik kegunaan: pola yang sama di seluruh produk membuat pengguna tahu apa yang diharapkan dan bagaimana memakainya. Karena itu sistem desainnya tidak diubah; yang disesuaikan hanya kepadatan dekorasi.
- **Header ringkas di kuis.** Panduan "Enclosed Checkout" dari Baymard Institute menyarankan menghapus navigasi utama selama checkout, karena elemen di luar alur, seperti menu utama, bisa mengalihkan perhatian pengguna, sambil tetap menyediakan jalan keluar yang jelas. Kuis BelajarPas memakai pola yang sama: header hanya berisi logo dan "Keluar", dan keduanya tetap dilindungi pop up konfirmasi.
- **Panjang baris di halaman bacaan.** Baymard Institute merekomendasikan panjang baris teks isi 50 sampai 75 karakter. Kolom Tentang dan Privasi dibatasi `52ch`. Di font Poppins, `1ch` (lebar angka 0) lebih lebar dari rata-rata huruf, sehingga batas 68ch dari rencana awal menghasilkan baris sampai 96 karakter. Dengan 52ch, hasil ukurnya di desktop adalah median 58 dan terpanjang 72 karakter di Tentang, serta median 56 dan terpanjang 64 karakter di Privasi.

### Perubahan per halaman

- **Kuis:** header ringkas berisi logo (tautan ke Beranda) dan tautan "Keluar" dengan ikon silang 18px dan `aria-label="Keluar dari kuis"` (area sentuh 92 x 44px). Menu Beranda, Tentang, dan Privasi tidak ditampilkan. Klik logo atau "Keluar" setelah ada jawaban memunculkan pop up konfirmasi; sebelum ada jawaban langsung kembali ke Beranda.
- **Tentang:** kepala halaman ringkas tanpa pola kisi (lencana "Metodologi", h1 dengan garis bawah kuning pada "Metodologi", dan subjudul). Isinya satu kolom rata kiri di atas latar putih, dengan daftar isi "Di halaman ini" bergaris tepi kiri. Bagian dipisah jarak 56px (HP) dan 72px (layar lebar) serta garis tipis di atas setiap h2 kecuali yang pertama. Paragraf 17px dengan tinggi baris 1,7, dan h2 24px atau 28px. Langkah cara penilaian tetap bernomor dengan garis penghubung tetapi tanpa kartu. Contoh perhitungan adalah satu-satunya kartu kuning. "Dari mana soalnya?" dan daftar keterbatasan menjadi daftar berpoin biasa. Bagian "Daftar pustaka" berupa daftar bernomor (16px, `--teks-2`) dengan tautan teks "Buka sumber", selalu terlihat. Ajakan penutup berupa pita lavender dengan tombol "Cek Preferensi Belajarmu".
- **Kebijakan Privasi:** kepala halaman putih rata kiri: h1 tanpa garis bawah kuning dan tanggal pembaruan sebagai teks biasa `--teks-2`. Pengantar berupa paragraf 18px. "Data yang diminta" dan "Tujuan penggunaan" kembali menjadi dua bagian dengan daftar biasa ("Nama" dan "Email" ditebalkan). Penyimpanan menjadi daftar biasa, Tracking menjadi paragraf dengan catatan versi demo berikon info, dan Hakmu menjadi paragraf biasa. Daftar isi "Di halaman ini" memakai gaya yang sama dengan Tentang.
- **Beranda, Hasil, dan 404:** tidak berubah. Tangkapan layar sebelum dan sesudah sama persis (0 piksel berbeda) di HP dan desktop.
- **CSS:** class yang tidak dipakai lagi setelah perubahan ini dihapus, antara lain `sumber-lipat`, `daftar-sumber`, `tautan-sumber`, `daftar-kartu`, `kartu-grid-2`, `kartu-label`, `kartu-hak`, `prosa`, `tumpukan`, `bagian-garis`, `hal-lebar`, serta sisa gaya lama `halaman-teks`, `kartu-teks`, `sub-judul`, `contoh`, `aksi-teks`, `btn-penuh`, dan `sr-only`. Tidak ada warna baru.

### Hasil pemeriksaan

Diuji di Chrome headless pada 390 x 844 dan 1280 x 800:

| No | Pemeriksaan | Hasil |
|---|---|---|
| 1 | Beranda, Hasil, dan 404 tidak berubah | Lolos (0 piksel berbeda) |
| 2 | Header kuis hanya logo dan "Keluar"; pop up muncul setelah 1 jawaban, langsung pindah sebelum menjawab | Lolos |
| 3 | Tentang hanya punya 1 kartu kuning; panjang baris paragraf di desktop tidak melebihi sekitar 75 karakter | Lolos (terpanjang 72) |
| 4 | Privasi tanpa kartu kuning, kartu berikon, stabilo, atau garis bawah kuning di isi halaman | Lolos |
| 5 | Daftar isi menggulir ke bagian yang benar dan judul tidak tertutup header | Lolos (judul berhenti 16px di bawah header) |
| 6 | Tombol "Cek Preferensi Belajarmu" di Tentang memulai kuis dari soal 1 dengan `[demo] StartQuiz` | Lolos |
| 7 | Seluruh alur dan pop up keluar masih berjalan | Lolos |
| 8 | Satu h1 per halaman dan heading tidak melompat | Lolos |
| 9 | Teks minimal 16px dan kontras minimal 4,5:1 | Lolos (kontras terendah 4,70:1 pada tombol magenta) |

### Rujukan

- Nielsen Norman Group, Consistency and Standards: https://www.nngroup.com/articles/consistency-and-standards/
- Baymard Institute, "Enclosed Checkout" Design (Guideline #606): https://baymard.com/guidelines/606-enclosed-checkout-design
- Baymard Institute, Readability: The Optimal Line Length: https://baymard.com/research-articles/line-length-readability

## Daftar Pustaka dan Loading Layar Penuh

### Nama rujukan yang lebih jelas

- Judul bagian terakhir di Tentang menjadi "Daftar pustaka", begitu juga tautannya di daftar isi "Di halaman ini". Id `judul-sumber` tetap, jadi tautan lompat tidak berubah.
- Tautan di kotak disclaimer halaman hasil menjadi "Cara penilaian dan dasar penelitian", sesuai judul bagian "Cara penilaian" dan "Dasar penelitian dan keterbatasan" di Tentang. Tujuannya tetap `tentang.html` di tab baru.

### Loading layar penuh

Kalau perpindahan halaman lebih dari 1 detik (internet atau perangkat lambat), muncul lapisan ungu tua transparan `rgba(48, 15, 62, 0.6)` di atas seluruh layar, dengan ikon berputar 56px (garis 5px, lintasan putih transparan, bagian berputar `--magenta`, satu putaran 0,9 detik) dan teks "Mohon tunggu" putih 16px tebal 600 di bawahnya. Tanpa kotak, tombol, bayangan, dan `backdrop-filter`. Lapisan berada di atas header yang menempel dan menutup semua elemen, jadi halaman di belakangnya tidak bisa diklik. Muncul dan hilang dengan transisi opacity 150ms; dengan `prefers-reduced-motion: reduce` ikon diam dan transisi mati. Kontras teks "Mohon tunggu" paling rendah 4,56:1 (saat lapisan menutupi latar putih).

Elemen dibuat oleh `navigasi.js` saat pertama dibutuhkan (`div.layar-memuat` dengan `role="status"` dan `aria-live="polite"`), jadi keenam file HTML tidak diubah. Teks "Mohon tunggu" baru diisi saat lapisan tampil, supaya pembaca layar mengumumkannya.

Logika ada di `window.Memuat` (blok terpisah di akhir `navigasi.js`, supaya selalu tersedia):

- `Memuat.mulai()` hanya memasang timer 1 detik. Kalau halaman terbuka lebih cepat, loading tidak pernah muncul. Tidak ada jeda palsu.
- `Memuat.batal()` menghapus timer dan menyembunyikan loading. Dipanggil otomatis 15 detik setelah loading tampil kalau halaman belum berganti, dan pada setiap `pageshow` (termasuk kembali lewat Back dari cache browser).
- Klik tautan memicu `Memuat.mulai()` hanya untuk halaman lain di situs yang sama, di tab yang sama, dengan klik kiri tanpa Ctrl, Cmd, Shift, atau Alt, dan kalau klik belum dibatalkan. Tautan daftar isi, tautan tab baru ("Cara penilaian dan dasar penelitian", "Bagikan ke WhatsApp", "Kebijakan Privasi" di formulir), dan klik "Keluar" yang ditahan pop up tidak memicu loading. Listener ini terdaftar setelah listener pop up keluar.
- Perpindahan lewat JavaScript memanggil `Memuat.mulai()` tepat sebelum `window.location.href` diubah: "Ya, Keluar" (`navigasi.js`), formulir valid (`kuis.js`), dan "Ulangi Kuis" (`hasil.js`). Pengalihan otomatis dengan `window.location.replace()` tidak memakai loading.

### Hasil pengujian

Diuji di Chromium dengan perlambatan setara Chrome DevTools "Slow 3G" (latensi 2000ms, 400 kbps) dan CPU 4x lebih lambat.

| No | Pengujian | Hasil |
|---|---|---|
| 1 | Tentang: "Daftar pustaka" di judul dan daftar isi, tautan lompat tetap jalan | Lolos |
| 2 | Hasil: "Cara penilaian dan dasar penelitian" membuka Tentang di tab baru tanpa loading | Lolos |
| 3 | Koneksi normal: header, "Cek Preferensi Belajarmu", "Lihat Hasil", "Ulangi Kuis", "Kembali ke Beranda" tanpa loading | Lolos |
| 4 | Slow 3G: kelima perpindahan memunculkan loading sekitar 1 detik setelah klik (1005 sampai 1010 ms) | Lolos |
| 5 | Kuis dengan jawaban: "Keluar" memunculkan pop up tanpa loading, "Lanjutkan Kuis" dan "Lanjutkan" tanpa loading, "Ya, Keluar" baru memicu loading | Lolos |
| 6 | Daftar isi, tab baru, Ctrl atau Cmd, dan Shift tidak memicu loading | Lolos |
| 7 | Setelah pindah lalu Back, loading tidak tersisa (muat baru maupun dari cache browser) | Lolos |
| 8 | Koneksi macet: loading muncul 1 detik setelah klik dan hilang sendiri 15 detik setelah tampil. Dalam mode offline penuh, browser langsung menampilkan halaman galatnya sendiri | Lolos |
| 9 | `prefers-reduced-motion: reduce`: ikon diam | Lolos |
| 10 | Pembaca layar: wilayah status berisi "Mohon tunggu" saat loading tampil | Lolos |
| 11 | `node tes/cek-data.js` lolos dan console bebas error | Lolos |

## Perataan Halaman Bacaan dengan Header

Di desktop (1024px ke atas), Tentang dan Privasi sekarang mengikuti bingkai yang sama dengan header dan landing page (`--lebar-landing`, padding kiri-kanan 20px). Tepi kiri daftar isi sejajar dengan tepi kiri logo, misalnya sama-sama di x = 200 pada layar 1440px.

- `.tata-artikel`: `max-width: var(--lebar-landing)`, dua kolom `240px` dan `minmax(0, var(--lebar-baca-artikel-lebar))`, jarak 64px.
- Token baru `--lebar-baca-artikel-lebar: 60ch` untuk kolom artikel di desktop (sekitar 640px). Di 1440px kolom artikel mulai di x = 504.
- `.hero-artikel .wadah`: `max-width: var(--lebar-landing)`. (Awalnya judul disejajarkan dengan awal kolom artikel lewat `padding-left`; sejak "Aturan Perataan" di bawah, judul pita rata tengah dan `padding-left` itu dihapus.)
- Sisa ruang di kanan artikel (sekitar 95px di 1440px) sengaja dibiarkan kosong, supaya baris tidak terlalu panjang.
- Di bawah 1024px tidak ada perubahan: daftar isi bisa dibuka-tutup di atas artikel dan lebar baca tetap `--lebar-baca-artikel` (52ch).

Panjang baris hasil ukur di 1440px: paragraf dan daftar 17px median 66 karakter, terpanjang 78 (Tentang) dan 76 (Privasi). Daftar pustaka memakai huruf 16px sehingga barisnya lebih panjang (median 76, terpanjang 86 karakter).

Header ringkas di halaman kuis dan hasil memakai kelas yang sama, `.nav-ringkas` dan `.ikon-nav`: ikon X untuk "Keluar" di kuis dan panah kiri untuk "Kembali ke Beranda" di hasil.

### Hasil pengujian

| No | Pengujian | Hasil |
|---|---|---|
| 1 | 1280, 1440, 1920: tepi kiri daftar isi Tentang dan Privasi sejajar dengan logo (selisih 0px) | Lolos |
| 2 | 1440: kolom artikel mulai di x = 504, lebar 640px, judul sejajar dengan kolom artikel | Lolos |
| 3 | 1024: daftar isi, jarak, dan artikel muat tanpa scroll horizontal | Lolos |
| 4 | 390 dan 768: Tentang dan Privasi sama persis dengan sebelumnya | Lolos |
| 5 | Daftar isi tetap menempel dan penanda bagian aktif berpindah | Lolos |
| 6 | Kuis, layar soal dan form: ikon X 18px di kiri "Keluar", di HP dan desktop | Lolos |
| 7 | "Keluar" memunculkan pop up sesuai layar, "Ya, Keluar" memicu loading saat lambat | Lolos |
| 8 | Header hasil tetap panah kiri dan "Kembali ke Beranda" | Lolos |
| 9 | Nama kelas lama untuk tombol "Keluar" tidak ditemukan lagi di proyek | Lolos |
| 10 | Console bebas error | Lolos |

## Satu Bagian Tips di Halaman Hasil

Sebelumnya halaman hasil punya dua judul setara untuk tips dan saran, sehingga pembaca bisa mengira tips pertama tidak efektif, dan di desktop judul kedua terpotong dua baris. Sekarang keduanya menjadi satu bagian:

- h2 "Tips belajar untukmu", lalu dua subbagian h3 (`.subjudul-tips`, 18px, tebal 600, `--ungu-tua`):
  - "Sesuai preferensi" diikuti nama hasil, misalnya "Sesuai preferensi Kinestetik" atau "Sesuai preferensi Visual dan Auditori". Diisi `hasil.js`; teks HTML "Sesuai preferensimu" adalah cadangan tanpa JavaScript. Isinya 4 tips bernomor.
  - "Ampuh untuk semua preferensi", berisi 4 saran bertanda centang.
- HP dan tablet (di bawah 1024px): kedua subbagian bertumpuk dengan jarak 32px.
- Desktop (1024px ke atas): judul bagian membentang di atas, lalu `.tips-kolom` menjadi dua kolom sama lebar dengan jarak 48px dan rata atas. Grid dua kolom lama di `.hasil-isi` dihapus, sehingga tombol dan disclaimer tetap selebar kartu tanpa aturan tambahan.

### Hasil pengujian

| No | Pengujian | Hasil |
|---|---|---|
| 1 | Hasil tunggal: "Tips belajar untukmu", "Sesuai preferensi Kinestetik" dengan 4 tips bernomor, "Ampuh untuk semua preferensi" dengan 4 saran bercentang | Lolos |
| 2 | Hasil ganda: "Sesuai preferensi Visual dan Auditori", tetap 4 tips | Lolos |
| 3 | 1024, 1280, 1440: judul bagian di atas, dua subbagian berdampingan, kedua subjudul sejajar satu baris | Lolos |
| 4 | 360, 390, 768: subbagian preferensi di atas, subbagian umum di bawah | Lolos |
| 5 | Tombol, disclaimer, dan tautan "Cara penilaian dan dasar penelitian" tetap di bawah dan berfungsi | Lolos |
| 6 | Urutan judul: h1, h2 "Tips belajar untukmu", lalu dua h3 | Lolos |
| 7 | Judul lama di halaman hasil tidak tersisa di proyek | Lolos |
| 8 | `ViewResult` tercatat, `node tes/cek-data.js` lolos, console bebas error | Lolos |

## Aturan Perataan

Berlaku untuk seluruh situs:

1. **Judul halaman dan judul section rata tengah**, di HP maupun desktop. Judul ini pendek dan berfungsi membuka bagian.
2. **Isi bacaan rata kiri**: paragraf panjang, daftar tips, subjudul kecil (h3), judul bagian di dalam artikel, isi kartu, label form, dan pertanyaan kuis.
3. Pengecualian: paragraf pendek di bawah judul section Beranda boleh ikut rata tengah, dengan lebar maksimal 60ch.

Penerapannya:

| Halaman | Rata tengah | Tetap rata kiri |
|---|---|---|
| Beranda | Hero, `.bagian-judul` ("Sudah belajar lama...", "Yang kamu dapatkan", "Cara kerjanya"), `.bagian-teks` ("Bisa jadi karena...", maksimal 60ch, `margin: 0 auto`), ajakan penutup | Isi kartu manfaat, langkah "Cara kerjanya" |
| Hasil | Kartu kepala hasil, judul bagian "Tips belajar untukmu" (`.blok-tips > h2`) | Subjudul `.subjudul-tips`, daftar tips, daftar saran, disclaimer |
| Tentang dan Privasi | Pita judul `.hero-artikel`: judul, tanggal pembaruan, dan kalimat UU PDP (`.kepala-meta`, maksimal 60ch) | Daftar isi, judul bagian di dalam artikel, seluruh isi artikel |
| Kuis | Tidak ada | Judul soal, pilihan, label, pesan error |
| 404 | Seluruh isi (sudah rata tengah) | Tidak ada |

`.hero-artikel .wadah` sekarang selebar `--lebar-landing` dengan padding 20px di semua ukuran layar, sama seperti `.wadah` lain. Posisi daftar isi dan kolom artikel tidak berubah.

### Hasil pengujian

Diuji di 360, 390, 768, 1024, 1280, dan 1440 piksel.

| No | Pengujian | Hasil |
|---|---|---|
| 1 | Beranda: judul ketiga section dan paragraf "Bisa jadi karena..." di tengah; isi kartu rata kiri | Lolos |
| 2 | Hasil tunggal dan ganda: "Tips belajar untukmu" di tengah; subjudul, daftar, dan disclaimer rata kiri | Lolos |
| 3 | Tentang: "Tentang BelajarPas" tepat di tengah pita (selisih kiri dan kanan maksimal 2px) | Lolos |
| 4 | Privasi: judul, tanggal, dan kalimat UU PDP di tengah pita; kalimat UU PDP maksimal 60ch | Lolos |
| 5 | Tentang dan Privasi: daftar isi dan artikel tidak bergeser, daftar isi tetap menempel | Lolos |
| 6 | Halaman soal, form, dan 404 tidak berubah | Lolos |
| 7 | Console bebas error | Lolos |
