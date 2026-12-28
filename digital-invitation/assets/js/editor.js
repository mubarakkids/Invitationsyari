/* Editor: form, validation, media previews, autosave and live preview. */
(function (App) {
  "use strict";
  var el = App.el;
  var form = document.querySelector("#form");
  if (!form) return;
  var live = document.querySelector("#live");
  var status = document.querySelector("#save-status");
  var MAX_PHOTOS = 3, MAX_EVENTS = 4;

  function str(v, fallback) { return typeof v === "string" ? v : (fallback || ""); }
  function list(v) { return Array.isArray(v) ? v : []; }

  /* Builds a clean draft from stored (untrusted or outdated) data. */
  function draftFor(cat, saved) {
    var s = App.samples[cat], d = saved || {}, venue = d.venue || {}, verse = d.verse || s.verse;
    var events = list(d.events).slice(0, MAX_EVENTS);
    if (!events.length) events = s.events.map(function (e) { return { name: e.name, time: "" }; });
    return {
      eyebrow: str(d.eyebrow, s.eyebrow), title: str(d.title), date: str(d.date),
      intro: str(d.intro, s.intro),
      hosts: s.hosts.map(function (_, i) {
        var h = list(d.hosts)[i] || {};
        return { name: str(h.name), note: str(h.note) };
      }),
      events: events.map(function (e) { return { name: str(e && e.name), time: str(e && e.time) }; }),
      venue: { name: str(venue.name), address: str(venue.address) },
      verse: verse ? { arabic: str(verse.arabic), meaning: str(verse.meaning), source: str(verse.source) } : null,
      photos: list(d.photos).filter(function (p) {
        return typeof p === "string" && p.indexOf("data:image/jpeg;base64,") === 0;
      }).slice(0, MAX_PHOTOS)
    };
  }

  var saved = App.storage.load() || {};
  var drafts = {};
  Object.keys(App.categories).forEach(function (c) { drafts[c] = draftFor(c, (saved.drafts || {})[c]); });
  var fromUrl = new URLSearchParams(location.search).get("template");
  var template = App.findTemplate(fromUrl) || App.findTemplate(saved.template) || App.templates[0];
  var published = saved.published || {};
  var audioUrl = null, audioName = "", touched = {}, saveTimer = null;

  function data() { return drafts[template.category]; }

  function persist() {
    clearTimeout(saveTimer);
    saveTimer = null;
    var ok = App.storage.save({ template: template.id, drafts: drafts, published: published });
    status.textContent = ok ? "Draf tersimpan." :
      "Draf tidak bisa disimpan. Penyimpanan browser penuh atau diblokir; coba hapus sebagian foto.";
    status.classList.toggle("is-error", !ok);
  }
  function changed() {
    status.textContent = "Menyimpan…";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { persist(); draw(); }, 300);
  }
  window.addEventListener("pagehide", function () { if (saveTimer) persist(); });

  /* Live preview: empty fields show a label so the layout stays readable. */
  function draw() {
    var d = JSON.parse(JSON.stringify(data()));
    d.title = d.title.trim() || "Judul undangan";
    d.hosts.forEach(function (h) { h.name = h.name.trim() || "Nama"; });
    d.venue.name = d.venue.name.trim() || "Nama tempat";
    d.venue.address = d.venue.address.trim() || "Alamat lengkap";
    d.events.forEach(function (e) { e.name = e.name || "Nama acara"; e.time = e.time || "Waktu acara"; });
    if (d.verse && !d.verse.arabic && !d.verse.meaning) d.verse = null;
    var scroll = live.parentNode.scrollTop;
    var inv = App.renderInvitation(template, d, "Tamu Undangan");
    inv.querySelector(".inv-body").hidden = false;
    inv.querySelector(".open-btn").hidden = true;
    var map = inv.querySelector(".map-link");
    if (!data().venue.name.trim()) map.remove();
    live.replaceChildren(inv);
    live.parentNode.scrollTop = scroll;
  }

  /* ---- Validation ---- */
  function errors() {
    var d = data(), out = {};
    function need(key, value, msg) { if (!value.trim()) out[key] = msg; }
    need("title", d.title, "Isi judul, misalnya nama panggilan.");
    need("date", d.date, "Pilih tanggal acara.");
    d.hosts.forEach(function (h, i) { need("host-name-" + i, h.name, "Isi nama lengkap."); });
    d.events.forEach(function (e, i) {
      need("event-name-" + i, e.name, "Isi nama acara.");
      need("event-time-" + i, e.time, "Isi waktu acara.");
    });
    need("venue-name", d.venue.name, "Isi nama tempat.");
    need("venue-address", d.venue.address, "Isi alamat tempat.");
    return out;
  }
  function today() {
    var n = new Date();
    return new Date(n - n.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  }
  function showErrors(all) {
    var errs = errors();
    form.querySelectorAll("[data-key]").forEach(function (input) {
      var key = input.dataset.key, msg = (all || touched[key]) ? errs[key] : "";
      var note = form.querySelector("#err-" + key);
      input.setAttribute("aria-invalid", String(!!msg));
      note.textContent = msg || "";
    });
    var past = data().date && data().date < today();
    var warn = form.querySelector("#warn-date");
    if (warn) warn.textContent = past ? "Tanggal ini sudah lewat. Periksa kembali." : "";
    return errs;
  }

  /* ---- Form building ---- */
  function field(key, label, value, set, opt) {
    opt = opt || {};
    var wrap = el("div", "field");
    var lab = el("label", "", label + (opt.optional ? " (opsional)" : ""));
    var input = el(opt.rows ? "textarea" : "input");
    input.id = "f-" + key;
    lab.htmlFor = input.id;
    if (opt.rows) input.rows = opt.rows; else input.type = opt.type || "text";
    input.maxLength = opt.max || 100;
    input.value = value;
    if (opt.placeholder) input.placeholder = opt.placeholder;
    if (opt.lang) { input.lang = opt.lang; input.dir = "rtl"; }
    input.addEventListener("input", function () { set(input.value); changed(); showErrors(); });
    wrap.append(lab, input);
    if (!opt.optional) {
      input.dataset.key = key;
      input.required = true;
      var note = el("p", "error");
      note.id = "err-" + key;
      input.setAttribute("aria-describedby", note.id);
      input.addEventListener("blur", function () { touched[key] = true; showErrors(); });
      wrap.append(note);
    }
    return wrap;
  }
  function group(title, hint) {
    var f = el("fieldset");
    f.append(el("legend", "", title));
    if (hint) f.append(el("p", "hint", hint));
    return f;
  }
  function button(text, cls, fn) {
    var b = el("button", cls, text);
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }

  function build() {
    var d = data(), cat = template.category, wedding = cat === "pernikahan";
    form.replaceChildren();

    var g = group("Template");
    var sel = el("select");
    sel.id = "f-template";
    sel.setAttribute("aria-label", "Template");
    App.templates.forEach(function (t) {
      var o = el("option", "", t.name + " (" + App.categories[t.category] + ")");
      o.value = t.id;
      sel.append(o);
    });
    sel.value = template.id;
    sel.addEventListener("change", function () {
      template = App.findTemplate(sel.value);
      touched = {};
      persist(); build(); draw();
      form.querySelector("#f-template").focus();
    });
    g.append(sel, el("p", "hint", "Setiap jenis acara punya drafnya sendiri."));
    form.append(g);

    g = group("Sampul");
    g.append(
      field("eyebrow", "Tulisan kecil di atas judul", d.eyebrow, function (v) { d.eyebrow = v; }, { optional: true, max: 40 }),
      field("title", "Judul", d.title, function (v) { d.title = v; }, { max: 40, placeholder: App.samples[cat].title }),
      field("date", "Tanggal acara", d.date, function (v) { d.date = v; }, { type: "date" }));
    var warn = el("p", "warn");
    warn.id = "warn-date";
    g.append(warn, field("intro", "Kalimat pembuka", d.intro, function (v) { d.intro = v; }, { optional: true, rows: 4, max: 400 }));
    form.append(g);

    d.hosts.forEach(function (h, i) {
      var title = wedding ? (i ? "Mempelai wanita" : "Mempelai pria") : "Ananda";
      var box = group(title);
      box.append(
        field("host-name-" + i, "Nama lengkap", h.name, function (v) { h.name = v; }, { max: 60 }),
        field("host-note-" + i, "Keterangan orang tua", h.note, function (v) { h.note = v; },
          { optional: true, max: 120, placeholder: App.samples[cat].hosts[i].note }));
      form.append(box);
    });

    g = group("Acara");
    d.events.forEach(function (e, i) {
      var row = el("div", "event-row");
      row.append(
        field("event-name-" + i, "Nama acara " + (i + 1), e.name, function (v) { e.name = v; }, { max: 60 }),
        field("event-time-" + i, "Waktu " + (i + 1), e.time, function (v) { e.time = v; },
          { max: 40, placeholder: "08.00 – 10.00 WIB" }));
      if (d.events.length > 1) row.append(button("Hapus acara " + (i + 1), "link-btn", function () {
        d.events.splice(i, 1);
        touched = {};
        changed(); build();
        form.querySelector("#f-event-name-0").focus();
      }));
      g.append(row);
    });
    if (d.events.length < MAX_EVENTS) g.append(button("Tambah acara", "btn btn-line", function () {
      d.events.push({ name: "", time: "" });
      changed(); build();
      form.querySelector("#f-event-name-" + (d.events.length - 1)).focus();
    }));
    form.append(g);

    g = group("Tempat", "Tautan Google Maps dibuat otomatis dari nama dan alamat.");
    g.append(
      field("venue-name", "Nama tempat", d.venue.name, function (v) { d.venue.name = v; }, { max: 80 }),
      field("venue-address", "Alamat", d.venue.address, function (v) { d.venue.address = v; }, { rows: 2, max: 200 }));
    form.append(g);

    if (d.verse) {
      g = group("Ayat atau doa", "Kosongkan teks Arab dan artinya bila tidak ingin ditampilkan. Periksa kembali teksnya bila diubah.");
      g.append(
        field("verse-ar", "Teks Arab", d.verse.arabic, function (v) { d.verse.arabic = v; }, { optional: true, rows: 3, max: 600, lang: "ar" }),
        field("verse-id", "Arti", d.verse.meaning, function (v) { d.verse.meaning = v; }, { optional: true, rows: 3, max: 500 }),
        field("verse-src", "Sumber", d.verse.source, function (v) { d.verse.source = v; }, { optional: true, max: 60 }));
      form.append(g);
    }

    form.append(photoGroup(d), audioGroup(), publishGroup());

    g = el("div", "form-actions");
    var summary = el("div", "summary");
    summary.setAttribute("role", "status");
    g.append(button("Periksa kelengkapan", "btn", function () {
      var errs = showErrors(true), keys = Object.keys(errs);
      summary.textContent = keys.length ? "Masih ada " + keys.length + " isian yang kosong." : "Semua isian wajib sudah lengkap.";
      if (keys.length) form.querySelector("#f-" + keys[0]).focus();
    }), button("Hapus semua draf", "link-btn", function () {
      if (!window.confirm("Hapus semua draf dan foto di perangkat ini? Undangan yang sudah terbit tetap ada, tetapi tidak bisa diperbarui lagi.")) return;
      published = {};
      clearTimeout(saveTimer);
      saveTimer = null;
      var ok = App.storage.clear();
      Object.keys(drafts).forEach(function (c) { drafts[c] = draftFor(c); });
      setAudio(null);
      touched = {};
      build(); draw();
      status.textContent = ok ? "Draf dihapus." : "Draf tidak bisa dihapus dari penyimpanan browser.";
    }), summary);
    form.append(g);
    showErrors();
  }

  /* ---- Photos: resized to JPEG so they fit in localStorage ---- */
  function shrink(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file), img = new Image();
      img.onload = function () {
        var k = Math.min(1, 900 / Math.max(img.width, img.height));
        var c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * k));
        c.height = Math.max(1, Math.round(img.height * k));
        var x = c.getContext("2d");
        x.fillStyle = "#fff";
        x.fillRect(0, 0, c.width, c.height);
        x.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL("image/jpeg", 0.78));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("decode")); };
      img.src = url;
    });
  }
  function fileField(id, label, accept, multiple, onPick) {
    var wrap = el("div", "field");
    var lab = el("label", "", label);
    var input = el("input");
    input.type = "file";
    input.id = id;
    input.accept = accept;
    input.multiple = multiple;
    lab.htmlFor = id;
    input.addEventListener("change", function () { onPick(Array.from(input.files)); input.value = ""; });
    wrap.append(lab, input);
    return wrap;
  }
  function photoGroup(d) {
    var g = group("Foto", "Maksimal 3, misalnya tempat acara atau dekorasi. Template ini dirancang tanpa gambar makhluk bernyawa.");
    var msg = el("p", "error");
    msg.setAttribute("role", "alert");
    var thumbs = el("div", "thumbs");
    function drawThumbs() {
      thumbs.replaceChildren.apply(thumbs, d.photos.map(function (src, i) {
        var box = el("figure");
        var img = el("img");
        img.src = src;
        img.alt = "Foto " + (i + 1);
        box.append(img, button("Hapus foto " + (i + 1), "link-btn", function () {
          d.photos.splice(i, 1);
          drawThumbs(); changed();
        }));
        return box;
      }));
    }
    g.append(fileField("f-photos", "Pilih foto", "image/jpeg,image/png,image/webp", true, function (files) {
      msg.textContent = "";
      files.reduce(function (chain, file) {
        return chain.then(function () {
          if (d.photos.length >= MAX_PHOTOS) { msg.textContent = "Hanya 3 foto yang bisa dipakai."; return; }
          if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size > 10e6) {
            msg.textContent = "Gunakan JPG, PNG, atau WebP di bawah 10 MB."; return;
          }
          return shrink(file).then(function (src) { d.photos.push(src); },
            function () { msg.textContent = "Foto tidak bisa dibaca."; });
        });
      }, Promise.resolve()).then(function () { drawThumbs(); changed(); });
    }), msg, thumbs);
    drawThumbs();
    return g;
  }

  /* ---- Audio: preview only, too large for localStorage ---- */
  var player, audioNote;
  function setAudio(file) {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = file ? URL.createObjectURL(file) : null;
    audioName = file ? file.name : "";
  }
  function showAudio() {
    player.hidden = !audioUrl;
    if (audioUrl && player.getAttribute("src") !== audioUrl) player.src = audioUrl;
    if (!audioUrl) player.removeAttribute("src");
    audioNote.textContent = audioName;
  }
  function audioGroup() {
    var g = group("Audio", "Opsional, misalnya nasyid tanpa alat musik. Hanya untuk didengarkan di sini; berkasnya tidak disimpan.");
    var msg = el("p", "error");
    msg.setAttribute("role", "alert");
    player = el("audio");
    player.controls = true;
    audioNote = el("p", "hint");
    g.append(fileField("f-audio", "Pilih berkas audio", "audio/*", false, function (files) {
      var f = files[0];
      msg.textContent = "";
      if (!f) return;
      if (f.type.indexOf("audio/") !== 0 || f.size > 8e6) { msg.textContent = "Gunakan berkas audio di bawah 8 MB."; return; }
      setAudio(f); showAudio();
    }), msg, audioNote, player);
    player.addEventListener("error", function () { msg.textContent = "Audio ini tidak bisa diputar di browser."; });
    showAudio();
    return g;
  }

  /* ---- Publish and share ---- */
  function publishGroup() {
    var cat = template.category, d = data();
    var g = group("Terbitkan", "Teks undangan dikirim ke server dan bisa dibaca siapa pun yang memegang tautannya. Foto dan audio tidak ikut terkirim.");
    g.className = "share";
    if (!App.api.ready()) {
      g.append(el("p", "warn", "Server belum diatur, jadi undangan belum bisa diterbitkan."));
      return g;
    }
    var msg = el("p", "hint");
    msg.setAttribute("role", "status");
    var box = el("div");
    var send = button("", "btn", function () {
      var errs = showErrors(true), keys = Object.keys(errs);
      if (keys.length) {
        msg.textContent = "Lengkapi dulu " + keys.length + " isian wajib.";
        form.querySelector("#f-" + keys[0]).focus();
        return;
      }
      var payload = JSON.parse(JSON.stringify(d));
      delete payload.photos;
      payload.template = template.id;
      var old = published[cat] || {};
      send.disabled = true;
      msg.textContent = "Mengirim…";
      App.api.call("", { action: "publish", data: payload, id: old.id, key: old.key }).then(function (r) {
        published[cat] = { id: r.id, key: r.key };
        persist();
        msg.textContent = old.id ? "Undangan diperbarui. Tautannya tetap sama." : "Undangan sudah terbit.";
        drawShare();
      }).catch(function (e) {
        if (e.gone) { delete published[cat]; persist(); drawShare(); }
        msg.textContent = e.message;
      }).finally(function () { send.disabled = false; });
    });
    function drawShare() {
      var p = published[cat];
      send.textContent = p ? "Perbarui undangan" : "Terbitkan undangan";
      box.replaceChildren();
      if (!p) return;
      var to = el("input");
      to.id = "f-guest";
      to.maxLength = 60;
      var lab = el("label", "", "Nama tamu (opsional)");
      lab.htmlFor = to.id;
      var wrap = el("div", "field");
      wrap.append(lab, to);
      var out = el("output");
      function link() {
        var u = new URL("../invitation/index.html", location.href);
        u.searchParams.set("id", p.id);
        if (to.value.trim()) u.searchParams.set("to", to.value.trim());
        return u.href;
      }
      var wa = el("a", "btn", "Bagikan ke WhatsApp");
      wa.target = "_blank";
      wa.rel = "noopener";
      var open = el("a", "btn btn-line", "Buka undangan");
      open.target = "_blank";
      open.rel = "noopener";
      function refresh() {
        var url = link();
        out.textContent = open.href = url;
        wa.href = "https://wa.me/?text=" + encodeURIComponent("Assalamu’alaikum. Kami mengundang " +
          (to.value.trim() || "Bapak/Ibu/Saudara/i") + " untuk hadir. Undangan: " + url);
      }
      to.addEventListener("input", refresh);
      var actions = el("div", "actions");
      actions.append(wa, open, button("Salin tautan", "link-btn", function () {
        navigator.clipboard.writeText(link()).then(function () { msg.textContent = "Tautan disalin."; },
          function () { msg.textContent = "Salin tautan secara manual."; });
      }));
      box.append(wrap, out, actions);
      refresh();
    }
    g.append(send, msg, box);
    drawShare();
    return g;
  }

  document.querySelectorAll(".tabs button").forEach(function (b) {
    b.addEventListener("click", function () {
      document.querySelector("#editor").dataset.view = b.dataset.view;
      document.querySelectorAll(".tabs button").forEach(function (x) {
        x.setAttribute("aria-pressed", String(x === b));
      });
      document.querySelector("#editor").scrollIntoView();
    });
  });
  form.addEventListener("submit", function (e) { e.preventDefault(); });

  build();
  draw();
})(window.App);
