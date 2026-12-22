/**
 * BelajarPas: tes/cek-data.js
 * Pengujian data soal, kunci jawaban, dan dasar sumber.
 * Jalankan dari folder proyek: node tes/cek-data.js   (tanpa library)
 */
"use strict";

const path = require("path");
const {
  SUMBER_SOAL,
  DASAR_KUNCI,
  INDIKATOR,
  BANK_SOAL,
  KUNCI_DENGAN_DASAR,
  pilihSoalPerIndikator,
  CARA_MENANGKAP,
  DESKRIPSI_PREFERENSI,
  susunDeskripsi,
  ambilTips,
} = require(path.join(__dirname, "..", "js", "data.js"));

const PREFERENSI = ["visual", "auditori", "kinestetik"];
let gagal = 0;

function cek(nomor, nama, daftarMasalah) {
  if (daftarMasalah.length === 0) {
    console.log(`LOLOS  ${nomor}. ${nama}`);
  } else {
    gagal++;
    console.log(`GAGAL  ${nomor}. ${nama}`);
    daftarMasalah.slice(0, 10).forEach((m) => console.log("       - " + m));
  }
}

/* 1. 20 soal dengan id unik */
{
  const masalah = [];
  if (BANK_SOAL.length !== 20) masalah.push(`jumlah soal ${BANK_SOAL.length}, seharusnya 20`);
  const ids = BANK_SOAL.map((s) => s.id);
  const ganda = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (ganda.length) masalah.push(`id ganda: ${ganda.join(", ")}`);
  cek(1, "BANK_SOAL berisi 20 soal dengan id unik", masalah);
}

/* 2. Tepat satu pilihan per preferensi */
{
  const masalah = [];
  BANK_SOAL.forEach((s) => {
    const daftar = s.pilihan.map((p) => p.preferensi).sort().join(",");
    if (s.pilihan.length !== 3 || daftar !== PREFERENSI.slice().sort().join(",")) {
      masalah.push(`soal ${s.id}: preferensi pilihan [${daftar}]`);
    }
  });
  cek(2, "Setiap soal punya tepat satu pilihan visual, auditori, dan kinestetik", masalah);
}

/* 3. Setiap pilihan punya minimal satu kode dasar yang terdaftar */
{
  const masalah = [];
  BANK_SOAL.forEach((s) =>
    s.pilihan.forEach((p) => {
      if (!Array.isArray(p.dasar) || p.dasar.length === 0) {
        masalah.push(`soal ${s.id} pilihan ${p.kode}: tidak punya dasar`);
        return;
      }
      p.dasar.forEach((kode) => {
        if (!DASAR_KUNCI[kode]) masalah.push(`soal ${s.id} pilihan ${p.kode}: kode "${kode}" tidak ada di DASAR_KUNCI`);
      });
    })
  );
  cek(3, "Setiap pilihan punya minimal satu kode dasar, dan semuanya ada di DASAR_KUNCI", masalah);
}

/* 4. Preferensi kode dasar sama dengan preferensi pilihan */
{
  const masalah = [];
  BANK_SOAL.forEach((s) =>
    s.pilihan.forEach((p) =>
      (p.dasar || []).forEach((kode) => {
        const d = DASAR_KUNCI[kode];
        if (d && d.preferensi !== p.preferensi) {
          masalah.push(`soal ${s.id} pilihan ${p.kode} (${p.preferensi}) memakai ${kode} (${d.preferensi})`);
        }
      })
    )
  );
  // KUNCI_DENGAN_DASAR harus sama dengan isi BANK_SOAL
  BANK_SOAL.forEach((s) =>
    s.pilihan.forEach((p) => {
      const k = KUNCI_DENGAN_DASAR[s.id] && KUNCI_DENGAN_DASAR[s.id][p.kode];
      if (!k || k.preferensi !== p.preferensi || k.dasar.join() !== p.dasar.join()) {
        masalah.push(`KUNCI_DENGAN_DASAR tidak cocok untuk soal ${s.id} pilihan ${p.kode}`);
      }
    })
  );
  cek(4, "Preferensi setiap kode dasar sama dengan preferensi pilihan yang memakainya", masalah);
}

/* 5. Setiap kode sumber di DASAR_KUNCI ada di SUMBER_SOAL */
{
  const masalah = [];
  Object.entries(DASAR_KUNCI).forEach(([kode, d]) => {
    if (!Array.isArray(d.sumber) || d.sumber.length === 0) masalah.push(`${kode}: tidak punya sumber`);
    (d.sumber || []).forEach((src) => {
      if (!SUMBER_SOAL[src]) masalah.push(`${kode}: sumber "${src}" tidak ada di SUMBER_SOAL`);
    });
  });
  cek(5, "Setiap kode sumber di DASAR_KUNCI ada di SUMBER_SOAL", masalah);
}

/* 6. pilihSoalPerIndikator() 1.000 kali */
{
  const masalah = [];
  const indikator = Object.keys(INDIKATOR);
  const pernah = new Set();
  const PUTARAN = 1000;
  for (let i = 0; i < PUTARAN; i++) {
    const set = pilihSoalPerIndikator();
    set.forEach((id) => pernah.add(id));
    if (set.length !== 8) masalah.push(`putaran ${i + 1}: ${set.length} soal`);
    if (new Set(set).size !== set.length) masalah.push(`putaran ${i + 1}: ada id ganda`);
    const indSet = set.map((id) => (BANK_SOAL.find((s) => s.id === id) || {}).indikator);
    indikator.forEach((ind) => {
      const n = indSet.filter((x) => x === ind).length;
      if (n !== 1) masalah.push(`putaran ${i + 1}: indikator ${ind} muncul ${n} kali`);
    });
    if (masalah.length > 10) break;
  }
  const belum = BANK_SOAL.map((s) => s.id).filter((id) => !pernah.has(id));
  if (belum.length) masalah.push(`soal yang tidak pernah terpilih: ${belum.join(", ")}`);
  cek(6, `pilihSoalPerIndikator() ${PUTARAN} kali: selalu 8 soal unik, 1 per indikator, dan ${pernah.size} dari 20 soal pernah terpilih`, masalah);
}

/* 7. susunDeskripsi() dan ambilTips() untuk hasil tunggal dan ganda */
{
  const masalah = [];
  const tunggal = PREFERENSI.map((p) => [p]);
  const pasangan = [
    ["visual", "auditori"],
    ["visual", "kinestetik"],
    ["auditori", "kinestetik"],
  ];
  [...tunggal, ...pasangan].forEach((hasil) => {
    const label = hasil.join("-");
    const kalimat = susunDeskripsi(hasil);
    const titik = (kalimat.match(/\./g) || []).length;
    if (!kalimat.endsWith(".") || titik !== 1) masalah.push(`${label}: bukan tepat satu kalimat yang diakhiri titik`);
    const frasa = kalimat.split("menangkap informasi lewat").length - 1;
    if (frasa !== 1) masalah.push(`${label}: frasa "menangkap informasi lewat" muncul ${frasa} kali`);
    if (hasil.length === 1 && kalimat !== DESKRIPSI_PREFERENSI[hasil[0]]) {
      masalah.push(`${label}: kalimat berbeda dengan DESKRIPSI_PREFERENSI`);
    }
    if (hasil.length === 2) {
      const i1 = kalimat.indexOf(CARA_MENANGKAP[hasil[0]]);
      const i2 = kalimat.indexOf(CARA_MENANGKAP[hasil[1]]);
      if (i1 < 0 || i2 < 0 || i1 >= i2) masalah.push(`${label}: isi CARA_MENANGKAP tidak lengkap atau urutannya salah`);
    }
    const n = ambilTips(hasil).length;
    if (n !== 4) masalah.push(`${label}: ambilTips() mengembalikan ${n} tips, seharusnya 4`);
  });
  cek(7, "susunDeskripsi() satu kalimat untuk 3 hasil tunggal dan 3 pasangan, ambilTips() selalu 4 tips", masalah);
}

console.log(gagal === 0 ? "\nSemua pengujian lolos." : `\n${gagal} pengujian gagal.`);
process.exitCode = gagal === 0 ? 0 : 1;
