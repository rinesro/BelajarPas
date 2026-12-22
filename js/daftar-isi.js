/* Daftar isi "Di halaman ini" di halaman Tentang dan Privasi.
   - Desktop (1024px ke atas): details selalu terbuka, tautan bagian yang sedang dibaca ditandai.
   - HP dan tablet: details tertutup, ditutup lagi setelah tautan dipilih.
   Tanpa JavaScript, details tetap bisa dibuka dan ditutup secara manual. */
(function () {
  var nav = document.querySelector(".daftar-isi");
  if (!nav) return;
  var lipat = nav.querySelector("details");
  var tautan = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
  if (!lipat || !tautan.length) return;

  var desktop = window.matchMedia("(min-width: 1024px)");

  var judul = lipat.querySelector("summary");

  function aturBuka() {
    lipat.open = desktop.matches;
    // Di desktop summary hanya judul kecil, jadi tidak perlu menjadi tempat berhenti Tab
    if (desktop.matches) {
      judul.setAttribute("tabindex", "-1");
    } else {
      judul.removeAttribute("tabindex");
    }
  }
  aturBuka();
  if (desktop.addEventListener) {
    desktop.addEventListener("change", aturBuka);
  } else if (desktop.addListener) {
    desktop.addListener(aturBuka);
  }

  // Di desktop summary tidak bisa ditutup (pointer-events: none),
  // ini menjaga agar keyboard juga tidak menutupnya.
  lipat.addEventListener("toggle", function () {
    if (desktop.matches && !lipat.open) lipat.open = true;
  });

  // Klik tautan di HP dan tablet: tutup daftar isi, lompatan bawaan browser tetap berjalan
  tautan.forEach(function (a) {
    a.addEventListener("click", function () {
      if (!desktop.matches) lipat.open = false;
    });
  });

  // Penanda bagian aktif
  var pasangan = tautan
    .map(function (a) {
      var judul = document.getElementById(a.getAttribute("href").slice(1));
      return judul ? { tautan: a, judul: judul } : null;
    })
    .filter(Boolean);
  if (!pasangan.length) return;

  function tandai(a) {
    tautan.forEach(function (x) {
      if (x === a) {
        x.setAttribute("aria-current", "true");
      } else {
        x.removeAttribute("aria-current");
      }
    });
  }

  // Posisi paling atas: tautan pertama yang aktif
  tandai(pasangan[0].tautan);

  if (!("IntersectionObserver" in window)) return;

  var terlihat = new Set();

  function perbarui() {
    // Halaman sudah digulir sampai dasar: bagian terakhir yang aktif,
    // karena judul bagian terakhir yang pendek tidak pernah sampai ke area baca
    var akar = document.documentElement;
    if (window.innerHeight + window.scrollY >= akar.scrollHeight - 2) {
      tandai(pasangan[pasangan.length - 1].tautan);
      return;
    }
    // Pilih judul pertama (urutan dokumen) yang sedang berada di area baca
    for (var i = 0; i < pasangan.length; i++) {
      if (terlihat.has(pasangan[i].judul)) {
        tandai(pasangan[i].tautan);
        return;
      }
    }
    // Tidak ada judul di area baca: pakai judul terakhir yang sudah dilewati
    var aktif = pasangan[0];
    for (var j = 0; j < pasangan.length; j++) {
      if (pasangan[j].judul.getBoundingClientRect().top < 88) aktif = pasangan[j];
    }
    tandai(aktif.tautan);
  }

  var pengamat = new IntersectionObserver(
    function (entri) {
      entri.forEach(function (e) {
        if (e.isIntersecting) {
          terlihat.add(e.target);
        } else {
          terlihat.delete(e.target);
        }
      });
      perbarui();
    },
    { rootMargin: "-88px 0px -60% 0px" }
  );

  pasangan.forEach(function (p) {
    pengamat.observe(p.judul);
  });

  // Cadangan untuk lompatan jauh (mis. kembali ke paling atas) yang tidak melewati area pengamatan
  var antre = false;
  window.addEventListener(
    "scroll",
    function () {
      if (antre) return;
      antre = true;
      window.requestAnimationFrame(function () {
        antre = false;
        perbarui();
      });
    },
    { passive: true }
  );
})();
