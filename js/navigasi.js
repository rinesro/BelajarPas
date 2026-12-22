/**
 * BelajarPas: navigasi.js
 * Dimuat di semua halaman, tepat setelah state.js, di awal <body>.
 *
 * Bagian A: pengunjung selalu mulai dari halaman utama.
 *   - Tautan ber-atribut data-mulai-kuis menyimpan izin masuk kuis (bp_izin_kuis).
 *   - kuis.js menyimpan izin masuk hasil (bp_izin_hasil) sebelum pindah ke hasil.html.
 *   - kuis.html dan hasil.html diperiksa sebelum isinya tampil:
 *     muat ulang boleh lanjut, ada izin boleh masuk, selain itu progres direset
 *     dan pengunjung dipindahkan ke halaman utama.
 *   - Kembali lewat tombol Back (halaman dari cache browser) juga mereset progres.
 *
 * Bagian B: reset progres saat keluar.
 *   - Halaman kuis: tautan di header atau footer menampilkan pop up konfirmasi
 *     kalau sudah ada jawaban; tanpa jawaban langsung pindah dan progres direset.
 *   - Menutup tab saat kuis berjalan memunculkan dialog bawaan browser.
 *   - Halaman hasil: header ringkas (logo dan "Kembali ke Beranda"). Tautannya mereset
 *     hasil lalu pindah ke Beranda tanpa pop up. Tentang tetap bisa dibuka dari
 *     "Cara penilaian dan dasar penelitian" di tab baru, yang tidak menghapus hasil.
 *   - Teks pop up keluar mengikuti layar yang tampil: layar soal atau layar form.
 *
 * Bagian C (blok terpisah di akhir file): loading layar penuh "Mohon tunggu"
 * yang hanya muncul kalau perpindahan halaman lebih dari 1 detik.
 *
 * File ini tidak mengirim event tracking apa pun.
 */
(function () {
  "use strict";

  // Di halaman 404 yang dibuka langsung dari komputer (file://), state.js bisa gagal dimuat.
  if (typeof State === "undefined" || typeof KUNCI_STATE === "undefined") return;

  const halaman = document.body ? document.body.getAttribute("data-halaman") : null;

  /* ================= Bagian A: izin masuk ================= */

  function jenisNavigasi() {
    try {
      const entri = performance.getEntriesByType("navigation")[0];
      if (entri && entri.type) return entri.type; // "navigate", "reload", "back_forward", "prerender"
    } catch (e) {
      /* abaikan, pakai cara lama di bawah */
    }
    if (performance && performance.navigation) {
      return performance.navigation.type === 1 ? "reload" : "navigate";
    }
    return "navigate";
  }

  /** Reset progres lalu pindah ke halaman utama, tanpa memperlihatkan isi halaman ini. */
  function kembaliKeBeranda() {
    document.documentElement.style.display = "none";
    State.resetKuis();
    window.location.replace("index.html");
  }

  if (halaman === "kuis") {
    if (jenisNavigasi() !== "reload") {
      if (State.baca(KUNCI_STATE.izinKuis)) {
        // Masuk lewat tombol mulai kuis: mulai kuis baru dari soal 1.
        State.hapus(KUNCI_STATE.izinKuis);
        State.resetKuis();
      } else {
        kembaliKeBeranda();
        return;
      }
    }
  } else if (halaman === "hasil") {
    const adaHasil = State.baca(KUNCI_STATE.hasil) !== null;
    if (jenisNavigasi() === "reload" && adaHasil) {
      // Muat ulang: tampilkan hasil seperti biasa.
    } else if (State.baca(KUNCI_STATE.izinHasil)) {
      State.hapus(KUNCI_STATE.izinHasil);
    } else {
      kembaliKeBeranda();
      return;
    }
  }

  // Halaman kuis atau hasil yang ditampilkan dari cache browser (tombol Back).
  window.addEventListener("pageshow", function (e) {
    if (e.persisted && (halaman === "kuis" || halaman === "hasil")) kembaliKeBeranda();
  });

  // Tautan menuju kuis yang sah: simpan izin masuk.
  document.addEventListener("click", function (e) {
    if (e.target.closest("[data-mulai-kuis]")) State.simpan(KUNCI_STATE.izinKuis, true);
  });

  /* ================= Bagian B: reset progres saat keluar ================= */

  function adaProgres() {
    const jawaban = State.baca(KUNCI_STATE.jawaban, {}) || {};
    return Object.keys(jawaban).length > 0; // layar formulir berarti semua soal sudah dijawab
  }

  /** Tautan di header atau footer yang membuka halaman situs ini di tab yang sama. */
  function tautanInternalKeluar(target) {
    const a = target.closest(".header a[href], .footer a[href]");
    if (!a || a.target === "_blank") return null;
    try {
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return null;
    } catch (err) {
      return null;
    }
    return a;
  }

  // B3. Menutup tab atau browser saat kuis berjalan: dialog bawaan browser.
  let bolehKeluar = false;
  function peringatanTutupTab(e) {
    // Tidak memperingatkan setelah "Ya, Keluar", saat formulir valid dikirim
    // (kuis.js menyimpan bp_izin_hasil tepat sebelum pindah), atau kalau belum ada jawaban.
    if (bolehKeluar || State.baca(KUNCI_STATE.izinHasil) || !adaProgres()) return;
    e.preventDefault();
    e.returnValue = ""; // browser lama
  }
  if (halaman === "kuis") window.addEventListener("beforeunload", peringatanTutupTab);

  function lepasPeringatan() {
    bolehKeluar = true;
    window.removeEventListener("beforeunload", peringatanTutupTab);
  }

  // Teks pop up dan konfirmasi cadangan mengikuti layar yang sedang tampil.
  // Teks bawaan di kuis.html adalah teks layar soal, supaya halaman tanpa JavaScript tetap benar.
  const TEKS_KELUAR = {
    soal: { isi: "Progresmu tidak akan disimpan.", lanjut: "Lanjutkan Kuis" },
    form: { isi: "Jawaban kuismu akan hilang.", lanjut: "Lanjutkan" },
  };

  function teksLayar() {
    const layarForm = document.getElementById("layar-form");
    return layarForm && !layarForm.hidden ? TEKS_KELUAR.form : TEKS_KELUAR.soal;
  }

  // B2. Pop up konfirmasi (elemen <dialog> di kuis.html).
  let tautanTertahan = null;

  function siapkanDialog() {
    const dialog = document.getElementById("dialog-keluar");
    if (!dialog || typeof dialog.showModal !== "function") return null;
    if (dialog.dataset.siap) return dialog;
    dialog.dataset.siap = "1";

    dialog.querySelector("[data-aksi='lanjut']").addEventListener("click", function () {
      dialog.close();
    });

    dialog.querySelector("[data-aksi='keluar']").addEventListener("click", function () {
      const tujuan = tautanTertahan ? tautanTertahan.href : "index.html";
      tautanTertahan = null;
      State.resetKuis();
      lepasPeringatan();
      dialog.close();
      if (window.Memuat) window.Memuat.mulai();
      window.location.href = tujuan;
    });

    // Klik di luar kartu sama dengan "Lanjutkan Kuis".
    dialog.addEventListener("click", function (e) {
      if (e.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      const diLuar = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      if (diLuar) dialog.close();
    });

    // Esc memicu "cancel" lalu "close". Setelah tertutup, fokus kembali ke tautan yang diklik.
    dialog.addEventListener("close", function () {
      if (tautanTertahan) {
        tautanTertahan.focus();
        tautanTertahan = null;
      }
    });
    return dialog;
  }

  document.addEventListener("click", function (e) {
    if (halaman !== "kuis" && halaman !== "hasil") return;
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = tautanInternalKeluar(e.target);
    if (!a) return;

    // B4. Halaman hasil: reset lalu pindah, tanpa pop up.
    if (halaman === "hasil") {
      State.resetKuis();
      return;
    }

    // B1. Halaman kuis tanpa jawaban: langsung pindah, progres direset.
    if (!adaProgres()) {
      State.resetKuis();
      return;
    }

    // B1. Halaman kuis dengan progres: tahan dan tanyakan dulu.
    const dialog = siapkanDialog();
    if (!dialog) {
      // Browser tanpa dukungan <dialog>: pakai konfirmasi bawaan.
      if (!window.confirm("Yakin mau keluar? " + teksLayar().isi)) {
        e.preventDefault();
        return;
      }
      State.resetKuis();
      lepasPeringatan();
      return;
    }
    e.preventDefault();
    tautanTertahan = a;
    // Hanya isi dan tombol utama yang berubah; judul, ikon, dan "Ya, Keluar" tetap.
    const teks = teksLayar();
    document.getElementById("teks-keluar").textContent = teks.isi;
    dialog.querySelector("[data-aksi='lanjut']").textContent = teks.lanjut;
    dialog.showModal();
  });

  /* ================= Bantuan tampilan ================= */

  // <details data-buka-lebar> terbuka otomatis di layar lebar (dipakai daftar sumber di Tentang).
  document.addEventListener("DOMContentLoaded", function () {
    if (!window.matchMedia("(min-width: 768px)").matches) return;
    document.querySelectorAll("details[data-buka-lebar]").forEach(function (d) {
      d.open = true;
    });
  });
})();

/* ================= Bagian C: loading layar penuh =================
 * Blok terpisah supaya window.Memuat selalu ada, juga saat blok di atas berhenti lebih awal.
 * Listener klik di bawah terdaftar setelah listener pop up keluar di atas, jadi
 * e.defaultPrevented sudah diketahui saat klik "Keluar" ditahan pop up.
 */
(function () {
  "use strict";

  const JEDA_MUNCUL = 1000; // loading hanya muncul kalau halaman belum berganti setelah 1 detik
  const BATAS_TAMPIL = 15000; // setelah 15 detik tampil, loading dilepas supaya pengguna tidak terkunci
  const LAMA_TRANSISI = 150;

  let elemen = null;
  let timerMuncul = null;
  let timerBatas = null;
  let timerSembunyi = null;

  function buatElemen() {
    if (elemen) return elemen;
    elemen = document.createElement("div");
    elemen.className = "layar-memuat";
    elemen.setAttribute("role", "status");
    elemen.setAttribute("aria-live", "polite");
    elemen.hidden = true;
    const putaran = document.createElement("span");
    putaran.className = "putaran-memuat";
    putaran.setAttribute("aria-hidden", "true");
    const teks = document.createElement("p");
    teks.className = "teks-memuat";
    elemen.appendChild(putaran);
    elemen.appendChild(teks);
    document.body.appendChild(elemen);
    return elemen;
  }

  function tampilkan() {
    timerMuncul = null;
    const el = buatElemen();
    clearTimeout(timerSembunyi);
    el.hidden = false;
    void el.offsetWidth; // pastikan transisi opacity berjalan dari 0
    el.classList.add("tampil");
    // Teks diisi saat tampil, supaya pembaca layar mengumumkan "Mohon tunggu".
    el.querySelector(".teks-memuat").textContent = "Mohon tunggu";
    timerBatas = setTimeout(batal, BATAS_TAMPIL);
  }

  function batal() {
    clearTimeout(timerMuncul);
    clearTimeout(timerBatas);
    timerMuncul = null;
    timerBatas = null;
    if (!elemen || elemen.hidden) return;
    elemen.classList.remove("tampil");
    elemen.querySelector(".teks-memuat").textContent = "";
    timerSembunyi = setTimeout(function () {
      if (elemen && !elemen.classList.contains("tampil")) elemen.hidden = true;
    }, LAMA_TRANSISI);
  }

  function mulai() {
    if (timerMuncul || (elemen && !elemen.hidden)) return;
    // Elemen dibuat sekarang (masih tersembunyi), supaya wilayah aria-live sudah ada saat teks diisi.
    if (document.body) buatElemen();
    timerMuncul = setTimeout(tampilkan, JEDA_MUNCUL);
  }

  window.Memuat = { mulai: mulai, batal: batal };

  // Termasuk kembali lewat tombol Back dari cache browser.
  window.addEventListener("pageshow", batal);

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || a.hasAttribute("download")) return;
    if (a.target && a.target !== "_self") return; // tab baru, mis. "Cara penilaian dan dasar penelitian"
    let url;
    try {
      url = new URL(a.href, window.location.href);
    } catch (err) {
      return;
    }
    if (url.origin !== window.location.origin) return;
    // Tautan lompat di halaman yang sama, mis. daftar isi "#judul-cara".
    if (url.hash && url.pathname === window.location.pathname && url.search === window.location.search) return;
    mulai();
  });
})();
