/* Public invitation page: load by id, countdown, RSVP and wishes. */
(function (App) {
  "use strict";
  var el = App.el;
  var mount = document.querySelector("#public-mount");
  if (!mount) return;
  var params = new URLSearchParams(location.search);
  var id = params.get("id") || "";
  var guest = (params.get("to") || "Tamu Undangan").slice(0, 60);

  function notice(title, text, retry) {
    var box = el("div", "notice");
    box.append(el("h1", "", title), el("p", "", text));
    if (retry) {
      var b = el("button", "btn", "Coba lagi");
      b.type = "button";
      b.addEventListener("click", load);
      box.append(b);
    }
    mount.replaceChildren(box);
  }

  function countdown(date) {
    var s = el("section", "inv-section");
    var out = el("p", "date-big");
    s.append(el("h2", "", "Menuju hari bahagia"), out);
    var target = new Date(date + "T00:00:00");
    function tick() {
      var ms = target - Date.now();
      if (ms <= 0) {
        out.textContent = ms > -864e5 ? "Hari ini acaranya" : "Acara telah berlangsung";
        return;
      }
      out.textContent = Math.floor(ms / 864e5) + " hari " + Math.floor(ms / 36e5) % 24 + " jam " +
        Math.floor(ms / 6e4) % 60 + " menit";
    }
    tick();
    setInterval(tick, 15000);
    return s;
  }

  function wish(w) {
    var li = el("li");
    li.append(el("strong", "", w.name), el("p", "", w.message));
    return li;
  }

  function rsvpSection(wishes) {
    var s = el("section", "inv-section rsvp");
    var form = el("form");
    function field(label, input) {
      var l = el("label", "", label);
      l.append(input);
      return l;
    }
    var name = el("input");
    name.required = true;
    name.maxLength = 60;
    name.value = params.get("to") ? guest : "";
    var attend = el("select");
    [["hadir", "Insyaallah hadir"], ["ragu", "Belum pasti"], ["tidak", "Berhalangan hadir"]].forEach(function (o) {
      var x = el("option", "", o[1]);
      x.value = o[0];
      attend.append(x);
    });
    var count = el("input");
    count.type = "number";
    count.min = 1;
    count.max = 10;
    count.value = 1;
    var countField = field("Jumlah yang hadir", count);
    attend.addEventListener("change", function () {
      countField.hidden = attend.value !== "hadir";
      count.disabled = countField.hidden;
    });
    var message = el("textarea");
    message.maxLength = 300;
    message.rows = 3;
    var send = el("button", "open-btn", "Kirim");
    var status = el("p");
    status.setAttribute("role", "status");
    var list = el("ul", "wishes");
    wishes.forEach(function (w) { list.append(wish(w)); });

    form.append(field("Nama", name), field("Kehadiran", attend), countField,
      field("Ucapan dan doa (opsional, terlihat oleh tamu lain)", message), send, status);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!name.value.trim()) { status.textContent = "Isi nama Anda."; name.focus(); return; }
      var text = message.value.trim();
      send.disabled = true;
      status.textContent = "Mengirim…";
      App.api.call("", { action: "rsvp", id: id, name: name.value, attend: attend.value, count: count.value, message: text })
        .then(function () {
          status.textContent = "Jazakumullahu khairan, konfirmasi Anda sudah terkirim.";
          if (text) list.prepend(wish({ name: name.value.trim(), message: text }));
          message.value = "";
        })
        .catch(function (err) { status.textContent = err.message; send.disabled = false; });
    });
    s.append(el("h2", "", "Konfirmasi kehadiran"), form, list);
    return s;
  }

  function show(res) {
    var d = res.invitation;
    var t = App.findTemplate(d.template) || App.templates[0];
    d.photos = [];
    if (d.verse && !d.verse.arabic && !d.verse.meaning) d.verse = null;
    var inv = App.renderInvitation(t, d, guest);
    var closing = inv.querySelector(".closing");
    closing.before(countdown(d.date), rsvpSection(res.wishes || []));
    document.title = d.title + " | Undangan";
    mount.replaceChildren(inv);
  }

  function load() {
    if (!id) return notice("Tautan tidak lengkap", "Minta tautan undangan yang lengkap kepada pengundang.");
    if (!App.api.ready()) return notice("Belum tersambung", "Server undangan belum diatur.");
    notice("Memuat undangan…", "Mohon tunggu sebentar.");
    App.api.call("?id=" + encodeURIComponent(id)).then(show)
      .catch(function (e) { notice("Undangan tidak bisa dibuka", e.message, true); });
  }
  load();
})(window.App);
