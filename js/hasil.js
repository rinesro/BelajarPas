/**
 * BelajarPas: hasil.js
 * Menampilkan preferensi, tips, saran umum, disclaimer, serta tombol
 * Ulangi Kuis dan Bagikan ke WhatsApp. Membutuhkan data.js, state.js, tracking.js.
 */
(function () {
  "use strict";

  const LABEL = { visual: "Visual", auditori: "Auditori", kinestetik: "Kinestetik" };

  const UTM_WHATSAPP = {
    utm_source: "whatsapp",
    utm_medium: "social",
    utm_campaign: "kuis_belajarpas_jan2027",
  };

  /* HS-01: tanpa hasil yang valid, kembali ke landing page. */
  const hasil = State.baca(KUNCI_STATE.hasil);
  const valid =
    Array.isArray(hasil) &&
    hasil.length >= 1 &&
    hasil.length <= 2 &&
    hasil.every((p) => Object.prototype.hasOwnProperty.call(LABEL, p));

  if (!valid) {
    window.location.replace("index.html");
    return;
  }

  const nama = State.baca(KUNCI_STATE.nama, "");

  /* ---------- Isi halaman ---------- */

  // Sapaan dan label digabung dalam satu baris, juga untuk hasil ganda
  document.querySelector(".hasil-label").textContent =
    typeof nama === "string" && nama ? nama + ", preferensi belajarmu:" : "Preferensi belajarmu:";

  const namaPreferensi = hasil.map((p) => LABEL[p]).join(" dan ");
  document.getElementById("nama-preferensi").textContent = namaPreferensi;
  document.title = "Hasil: " + namaPreferensi + " | BelajarPas";
  // Subjudul tips pertama mengikuti hasil; "Sesuai preferensimu" di HTML adalah cadangan tanpa JavaScript.
  document.getElementById("judul-tips-preferensi").textContent = "Sesuai preferensi " + namaPreferensi;

  // Satu kalimat deskripsi, untuk hasil tunggal maupun ganda (susunDeskripsi di data.js)
  const par = document.createElement("p");
  par.textContent = susunDeskripsi(hasil);
  document.getElementById("deskripsi").appendChild(par);

  // Satu daftar bernomor: 4 tips untuk hasil tunggal, atau 2 tips preferensi pertama
  // lalu 2 tips preferensi kedua kalau seri (ambilTips di data.js).
  const ulTips = document.createElement("ul");
  ulTips.className = "daftar-tips";
  ambilTips(hasil).forEach((t) => {
    const li = document.createElement("li");
    li.textContent = t.teks;
    ulTips.appendChild(li);
  });
  document.getElementById("wadah-tips").appendChild(ulTips);

  const daftarSaran = document.getElementById("daftar-saran");
  SARAN_UMUM.forEach((s) => {
    const li = document.createElement("li");
    li.textContent = s.teks;
    daftarSaran.appendChild(li);
  });

  document.getElementById("disclaimer").textContent = DISCLAIMER.teks;

  /* ---------- HS-04: Bagikan ke WhatsApp (tanpa nama pengguna) ---------- */

  function alamatLanding() {
    const dasar = /^https?:$/.test(window.location.protocol) ? "./" : "index.html";
    const url = new URL(dasar, window.location.href);
    url.search = "";
    url.hash = "";
    Object.keys(UTM_WHATSAPP).forEach((k) => url.searchParams.set(k, UTM_WHATSAPP[k]));
    return url.toString();
  }

  const pesan =
    "Aku baru coba kuis BelajarPas buat tahu cara belajar yang paling nyaman. " +
    "Cuma 8 pertanyaan, gratis, dan langsung dapat tips. Coba juga yuk: " +
    alamatLanding();

  document.getElementById("btn-bagikan").href = "https://wa.me/?text=" + encodeURIComponent(pesan);

  /* ---------- HS-03: Ulangi Kuis (UTM tetap disimpan) ---------- */

  document.getElementById("btn-ulangi").addEventListener("click", () => {
    State.resetKuis();
    State.simpan(KUNCI_STATE.izinKuis, true);
    if (window.Memuat) window.Memuat.mulai();
    window.location.href = "kuis.html";
  });

  /* ---------- Tampilan: pilih ikon preferensi lewat atribut data-preferensi ---------- */

  document.querySelector(".hasil-kepala").setAttribute("data-preferensi", hasil.join(" "));

  /* ---------- Tampilkan dan catat ViewResult satu kali (HS-02) ---------- */

  document.getElementById("konten").hidden = false;
  Tracking.custom("ViewResult", { preferensi: hasil.join("_") });
})();
