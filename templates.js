/* Template registry and sample data. Add a template by adding one entry here
   and, if it needs a new frame shape, one .frame-* rule in templates.css. */
(function (App) {
  "use strict";

  App.categories = { pernikahan: "Pernikahan", aqiqah: "Aqiqah", khitan: "Khitanan" };

  App.templates = [
    { id: "sakinah", name: "Sakinah", category: "pernikahan", frame: "mihrab", pattern: "octagram",
      summary: "Lengkung mihrab, hijau zamrud dan emas.",
      colors: { bg: "#0f3d36", panel: "#f6f4ea", ink: "#173a32", accent: "#c7a255", on: "#f3ecd8" } },
    { id: "mawaddah", name: "Mawaddah", category: "pernikahan", frame: "kubah", pattern: "bunga",
      summary: "Kubah lembut dengan warna mawar dan anggur.",
      colors: { bg: "#f1dcda", panel: "#fffafa", ink: "#5b2333", accent: "#a8566a", on: "#5b2333" } },
    { id: "rahmah", name: "Rahmah", category: "pernikahan", frame: "garis", pattern: "polos",
      summary: "Minimalis: garis ganda, putih dan hitam arang.",
      colors: { bg: "#fbfbf9", panel: "#ffffff", ink: "#222624", accent: "#7a817d", on: "#222624" } },
    { id: "nusantara", name: "Nusantara", category: "pernikahan", frame: "gunungan", pattern: "kawung",
      summary: "Motif kawung, cokelat sogan dan kuning gading.",
      colors: { bg: "#4a2b1a", panel: "#f3e6c8", ink: "#3d2314", accent: "#d19a3e", on: "#f3e6c8" } },
    { id: "hilal", name: "Hilal", category: "khitan", frame: "lingkar", pattern: "bintang",
      summary: "Malam biru dengan bulan sabit dan bintang.",
      colors: { bg: "#111f45", panel: "#eef1fa", ink: "#17274f", accent: "#e3c56f", on: "#eef1fa" } },
    { id: "raudhah", name: "Raudhah", category: "aqiqah", frame: "taman", pattern: "daun",
      summary: "Taman hijau sage yang teduh untuk si kecil.",
      colors: { bg: "#cfdccc", panel: "#f8faf5", ink: "#2c4532", accent: "#5f8262", on: "#2c4532" } }
  ];

  /* Fictional sample content. The shape mirrors what the Phase 2 editor will save. */
  var venue = { name: "Gedung Serbaguna Al-Hikmah", address: "Jl. Melati No. 12, Bandung" };
  App.samples = {
    pernikahan: {
      eyebrow: "Walimatul ‘Ursy", title: "Nasrul & Aisha", date: "2027-04-11",
      intro: "Dengan memohon rahmat dan ridha Allah Subhanahu wa Ta’ala, kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada pernikahan putra-putri kami.",
      hosts: [
        { name: "Nasrul Hakim", note: "Putra Bapak Ahmad Fauzi dan Ibu Siti Rahmah" },
        { name: "Aisha Zahra", note: "Putri Bapak Hasan Basri dan Ibu Nur Laila" }
      ],
      events: [
        { name: "Akad nikah", time: "08.00 – 10.00 WIB" },
        { name: "Walimah", time: "11.00 – 14.00 WIB" }
      ],
      verse: {
        arabic: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً",
        meaning: "Di antara tanda kebesaran-Nya, Dia menciptakan pasangan untukmu agar kamu merasa tenteram, dan Dia menumbuhkan kasih serta sayang di antara kalian.",
        source: "QS. Ar-Rum: 21"
      }
    },
    aqiqah: {
      eyebrow: "Tasyakuran Aqiqah", title: "Hafshah", date: "2027-02-14",
      intro: "Alhamdulillah, telah lahir putri kami. Kami mengundang Bapak/Ibu/Saudara/i untuk hadir mendoakannya.",
      hosts: [{ name: "Hafshah Azzahra", note: "Putri Bapak Ridwan dan Ibu Maryam" }],
      events: [{ name: "Aqiqah dan doa bersama", time: "09.00 – 12.00 WIB" }]
    },
    khitan: {
      eyebrow: "Walimatul Khitan", title: "Fatih", date: "2027-06-20",
      intro: "Dengan memohon ridha Allah Subhanahu wa Ta’ala, kami mengundang Bapak/Ibu/Saudara/i pada tasyakuran khitan putra kami.",
      hosts: [{ name: "Muhammad Al-Fatih", note: "Putra Bapak Yusuf dan Ibu Khadijah" }],
      events: [{ name: "Tasyakuran khitan", time: "10.00 – 13.00 WIB" }]
    }
  };
  Object.keys(App.samples).forEach(function (k) { App.samples[k].venue = venue; });

  App.findTemplate = function (id) {
    return App.templates.find(function (t) { return t.id === id; }) || null;
  };
})(window.App = window.App || {});
