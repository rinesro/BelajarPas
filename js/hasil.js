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

  document.getElementById("sapaan").textContent =
    typeof nama === "string" && nama ? "Halo, " + nama + "!" : "Halo!";

  const namaPreferensi = hasil.map((p) => LABEL[p]).join(" dan ");
  document.getElementById("nama-preferensi").textContent = namaPreferensi;
  document.title = "Hasil: " + namaPreferensi + " | BelajarPas";

  const wadahDesk = document.getElementById("deskripsi");
  if (hasil.length === 2) {
    const pengantar = document.createElement("p");
    pengantar.textContent = "Skormu seimbang di dua preferensi, jadi kamu nyaman dengan keduanya.";
    wadahDesk.appendChild(pengantar);
  }
  hasil.forEach((p) => {
    const par = document.createElement("p");
    par.textContent = DESKRIPSI_PREFERENSI[p];
    wadahDesk.appendChild(par);
  });

  // 4 tips untuk hasil tunggal, 2 tips per preferensi kalau seri (ambilTips di data.js).
  const tips = ambilTips(hasil);
  const wadahTips = document.getElementById("wadah-tips");
  hasil.forEach((p) => {
    const grup = document.createElement("div");
    grup.className = "tips-grup";
    if (hasil.length === 2) {
      const judul = document.createElement("h3");
      judul.textContent = LABEL[p];
      // Tampilan: label pil dengan ikon preferensi yang sama dengan kepala hasil.
      judul.className = "label-pil label-grup";
      const ikonKepala = document.querySelector('.hasil-kepala [data-ikon="' + p + '"] svg');
      if (ikonKepala) {
        const ikon = ikonKepala.cloneNode(true);
        ikon.setAttribute("aria-hidden", "true");
        judul.insertBefore(ikon, judul.firstChild);
      }
      grup.appendChild(judul);
    }
    const ul = document.createElement("ul");
    ul.className = "daftar-tips";
    tips
      .filter((t) => t.preferensi === p)
      .forEach((t) => {
        const li = document.createElement("li");
        li.textContent = t.teks;
        ul.appendChild(li);
      });
    grup.appendChild(ul);
    wadahTips.appendChild(grup);
  });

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
    window.location.href = "kuis.html";
  });

  /* ---------- Tampilan: pilih ikon preferensi lewat atribut data-preferensi ---------- */

  document.querySelector(".hasil-kepala").setAttribute("data-preferensi", hasil.join(" "));

  /* ---------- Tampilkan dan catat ViewResult satu kali (HS-02) ---------- */

  document.getElementById("konten").hidden = false;
  Tracking.custom("ViewResult", { preferensi: hasil.join("_") });
})();
