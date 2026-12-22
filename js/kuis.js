/**
 * BelajarPas: kuis.js
 * Alur 8 soal (satu per layar, 1 soal acak per indikator), formulir nama dan
 * email, validasi, dan penghitungan hasil. Membutuhkan data.js, state.js, dan tracking.js.
 */
(function () {
  "use strict";

  /**
   * Set soal sesi ini: 1 soal acak per indikator (pilihSoalPerIndikator di data.js),
   * disimpan di bp_soal supaya muat ulang dan tombol Kembali menampilkan soal yang sama.
   */
  function siapkanSoal() {
    const daftarIndikator = Object.keys(INDIKATOR);
    const tersimpan = State.baca(KUNCI_STATE.soal);
    const valid =
      Array.isArray(tersimpan) &&
      tersimpan.length === daftarIndikator.length &&
      new Set(tersimpan).size === tersimpan.length &&
      tersimpan.every((id) => BANK_SOAL.some((s) => s.id === id)) &&
      daftarIndikator.every(
        (ind) => tersimpan.filter((id) => BANK_SOAL.find((s) => s.id === id).indikator === ind).length === 1
      );

    if (valid) return tersimpan.map((id) => BANK_SOAL.find((s) => s.id === id));

    // Set baru: hapus progres lama supaya tidak tercampur dengan set sebelumnya.
    const baru = pilihSoalPerIndikator();
    State.simpan(KUNCI_STATE.soal, baru);
    State.hapus(KUNCI_STATE.urutan);
    State.hapus(KUNCI_STATE.jawaban);
    State.hapus(KUNCI_STATE.posisi);
    return baru.map((id) => BANK_SOAL.find((s) => s.id === id));
  }

  const SOAL = siapkanSoal();
  const TOTAL = SOAL.length;

  const el = {
    blokProgres: document.getElementById("blok-progres"),
    labelProgres: document.getElementById("label-progres"),
    jalurProgres: document.getElementById("jalur-progres"),
    isiProgres: document.getElementById("isi-progres"),
    layarSoal: document.getElementById("layar-soal"),
    layarForm: document.getElementById("layar-form"),
    formSoal: document.getElementById("form-soal"),
    teksSoal: document.getElementById("teks-soal"),
    daftarPilihan: document.getElementById("daftar-pilihan"),
    btnKembali: document.getElementById("btn-kembali"),
    btnLanjut: document.getElementById("btn-lanjut"),
    judulForm: document.getElementById("judul-form"),
    formData: document.getElementById("form-data"),
    btnKembaliForm: document.getElementById("btn-kembali-form"),
    nama: document.getElementById("nama"),
    email: document.getElementById("email"),
    setuju: document.getElementById("setuju"),
  };

  /* ---------- Persiapan state ---------- */

  function acak(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /** KZ-02: urutan pilihan diacak sekali, lalu disimpan. */
  function siapkanUrutan() {
    const tersimpan = State.baca(KUNCI_STATE.urutan);
    const valid =
      Array.isArray(tersimpan) &&
      tersimpan.length === TOTAL &&
      SOAL.every((s, i) => {
        const kode = s.pilihan.map((p) => p.kode).sort().join();
        return Array.isArray(tersimpan[i]) && tersimpan[i].slice().sort().join() === kode;
      });
    if (valid) return tersimpan;
    const baru = SOAL.map((s) => acak(s.pilihan.map((p) => p.kode)));
    State.simpan(KUNCI_STATE.urutan, baru);
    return baru;
  }

  const urutan = siapkanUrutan();
  const jawaban = State.baca(KUNCI_STATE.jawaban, {}) || {}; // { idSoal: kodePilihan }

  /** Posisi tidak boleh melewati soal pertama yang belum dijawab. */
  function batasiPosisi(pos) {
    const belum = SOAL.findIndex((s) => !jawaban[s.id]);
    const maks = belum === -1 ? TOTAL : belum;
    const angka = Number.isInteger(pos) ? pos : 0;
    return Math.max(0, Math.min(angka, maks));
  }

  let posisi = batasiPosisi(State.baca(KUNCI_STATE.posisi, 0));

  /* ---------- Tampilan ---------- */

  function aturProgres() {
    // Di langkah form blok progres disembunyikan: judul "Satu langkah lagi" sudah menjelaskan posisinya
    el.blokProgres.hidden = posisi >= TOTAL;
    if (posisi < TOTAL) {
      el.labelProgres.textContent = "Soal " + (posisi + 1) + " dari " + TOTAL;
      el.jalurProgres.setAttribute("aria-valuenow", String(posisi + 1));
      el.isiProgres.style.width = ((posisi + 1) / TOTAL) * 100 + "%";
    }
  }

  function animasi(layar) {
    layar.classList.remove("masuk");
    void layar.offsetWidth; // mulai ulang animasi
    layar.classList.add("masuk");
  }

  function tampilkanSoal(fokus) {
    const soal = SOAL[posisi];
    const pilihanById = Object.fromEntries(soal.pilihan.map((p) => [p.kode, p]));

    el.teksSoal.textContent = soal.pertanyaan;
    el.daftarPilihan.innerHTML = "";

    urutan[posisi].forEach((kode) => {
      const p = pilihanById[kode];
      const label = document.createElement("label");
      label.className = "pilihan";

      const input = document.createElement("input");
      input.type = "radio";
      input.name = "jawaban";
      input.value = p.kode;
      input.checked = jawaban[soal.id] === p.kode;

      const kotak = document.createElement("span");
      kotak.className = "pilihan-kotak";
      const bulat = document.createElement("span");
      bulat.className = "pilihan-bulat";
      bulat.setAttribute("aria-hidden", "true");
      const teks = document.createElement("span");
      teks.textContent = p.teks;
      kotak.append(bulat, teks);

      label.append(input, kotak);
      el.daftarPilihan.appendChild(label);
    });

    el.btnLanjut.disabled = !jawaban[soal.id];
    el.btnKembali.hidden = posisi === 0;

    el.layarForm.hidden = true;
    el.layarSoal.hidden = false;
    animasi(el.layarSoal);
    if (fokus) el.teksSoal.focus();
  }

  function tampilkanForm(fokus) {
    el.layarSoal.hidden = true;
    el.layarForm.hidden = false;
    animasi(el.layarForm);
    if (fokus) el.judulForm.focus();
  }

  function render(fokus) {
    aturProgres();
    if (posisi < TOTAL) tampilkanSoal(fokus);
    else tampilkanForm(fokus);
  }

  function pindah(posBaru) {
    posisi = batasiPosisi(posBaru);
    State.simpan(KUNCI_STATE.posisi, posisi);
    render(true);
    window.scrollTo(0, 0);
  }

  /* ---------- Interaksi soal ---------- */

  // KZ-03 dan KZ-04: pilihan langsung disimpan, tombol Lanjut aktif.
  el.daftarPilihan.addEventListener("change", (e) => {
    if (e.target.name !== "jawaban") return;
    jawaban[SOAL[posisi].id] = e.target.value;
    State.simpan(KUNCI_STATE.jawaban, jawaban);
    el.btnLanjut.disabled = false;
  });

  el.formSoal.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!jawaban[SOAL[posisi].id]) return;
    pindah(posisi + 1);
  });

  el.btnKembali.addEventListener("click", () => pindah(posisi - 1));
  el.btnKembaliForm.addEventListener("click", () => pindah(TOTAL - 1));

  /* ---------- Formulir dan validasi (KZ-05 sampai KZ-08) ---------- */

  const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setSalah(input, pesan) {
    const kotakPesan = document.getElementById("salah-" + input.id);
    kotakPesan.textContent = pesan;
    if (pesan) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  function jumlahHuruf(teks) {
    const cocok = teks.match(/\p{L}/gu);
    return cocok ? cocok.length : 0;
  }

  function validasi() {
    const nama = el.nama.value.trim();
    const email = el.email.value.trim();
    const daftarSalah = [];

    if (jumlahHuruf(nama) < 2) {
      setSalah(el.nama, "Nama minimal 2 huruf.");
      daftarSalah.push(el.nama);
    } else setSalah(el.nama, "");

    if (!POLA_EMAIL.test(email)) {
      setSalah(el.email, email ? "Format email belum benar, contoh: nama@email.com" : "Email wajib diisi, contoh: nama@email.com");
      daftarSalah.push(el.email);
    } else setSalah(el.email, "");

    if (!el.setuju.checked) {
      setSalah(el.setuju, "Centang kotak ini dulu untuk melihat hasil.");
      daftarSalah.push(el.setuju);
    } else setSalah(el.setuju, "");

    return daftarSalah;
  }

  // Pesan kesalahan hilang begitu kolom diperbaiki.
  [el.nama, el.email].forEach((input) =>
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid")) setSalah(input, "");
    })
  );
  el.setuju.addEventListener("change", () => {
    if (el.setuju.checked) setSalah(el.setuju, "");
  });

  el.formData.addEventListener("submit", (e) => {
    e.preventDefault();

    // Pengaman: semua soal harus sudah terjawab.
    const belum = SOAL.findIndex((s) => !jawaban[s.id]);
    if (belum !== -1) {
      pindah(belum);
      return;
    }

    const salah = validasi();
    if (salah.length > 0) {
      salah[0].focus();
      return;
    }

    const preferensi = SOAL.map((s) => KUNCI_JAWABAN[s.id][jawaban[s.id]]);
    const hasil = hitungHasil(preferensi);

    // Event Lead: hanya UTM, tanpa nama dan email.
    Tracking.standar("Lead", Object.assign({ content_name: "kuis_belajarpas" }, State.ambilUTM()));

    State.simpan(KUNCI_STATE.hasil, hasil);
    State.simpan(KUNCI_STATE.nama, el.nama.value.trim());
    // Email sengaja tidak disimpan di mana pun.
    el.email.value = "";

    State.simpan(KUNCI_STATE.izinHasil, true);
    if (window.Memuat) window.Memuat.mulai();
    window.location.href = "hasil.html";
  });

  render(false);
})();
