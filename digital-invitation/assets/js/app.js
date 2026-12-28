/* Page behaviour: mobile menu, hero showcase, catalog, preview. */
(function (App) {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var el = App.el;
  var base = document.body.dataset.base || "./"; // path back to the site root
  var previewUrl = function (t) { return base + "preview/index.html?template=" + encodeURIComponent(t.id); };

  function initMenu() {
    var btn = $(".menu-btn"), nav = $(".site-nav");
    if (!btn || !nav) return;
    function set(open) {
      btn.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    }
    btn.addEventListener("click", function () { set(btn.getAttribute("aria-expanded") !== "true"); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { set(false); btn.focus(); }
    });
  }

  function initHero() {
    var stage = $("#hero-stage"), picker = $("#hero-picker");
    if (!stage || !picker) return;
    function show(t) {
      var link = el("a", "hero-card");
      link.href = previewUrl(t);
      link.setAttribute("aria-label", "Pratinjau template " + t.name);
      link.append(App.renderCover(t, App.samples[t.category]));
      stage.replaceChildren(link);
      picker.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.id === t.id));
      });
    }
    App.templates.forEach(function (t) {
      var b = el("button", "swatch", t.name);
      b.type = "button";
      b.dataset.id = t.id;
      b.style.setProperty("--dot", t.colors.bg);
      b.addEventListener("click", function () { show(t); });
      picker.append(b);
    });
    show(App.templates[0]);
  }

  function initCatalog() {
    var grid = $("#catalog"), filters = $("#filters"), count = $("#count");
    if (!grid) return;
    function draw(cat) {
      var list = App.templates.filter(function (t) { return cat === "semua" || t.category === cat; });
      grid.replaceChildren.apply(grid, list.map(function (t) {
        var card = el("article", "card");
        var link = el("a", "card-link");
        link.href = previewUrl(t);
        var thumb = el("div", "thumb");
        thumb.setAttribute("aria-hidden", "true");
        thumb.append(App.renderCover(t, App.samples[t.category]));
        link.append(thumb, el("h3", "", t.name), el("p", "card-cat", App.categories[t.category]),
          el("p", "", t.summary), el("span", "card-cta", "Lihat pratinjau"));
        card.append(link);
        return card;
      }));
      if (count) count.textContent = list.length + " template";
      if (filters) filters.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.cat === cat));
      });
    }
    if (filters) {
      [["semua", "Semua"]].concat(Object.entries(App.categories)).forEach(function (c) {
        var b = el("button", "chip", c[1]);
        b.type = "button";
        b.dataset.cat = c[0];
        b.addEventListener("click", function () { draw(c[0]); });
        filters.append(b);
      });
    }
    draw("semua");
  }

  function initPreview() {
    var mount = $("#preview-mount");
    if (!mount) return;
    var params = new URLSearchParams(location.search);
    var id = params.get("template") || App.templates[0].id;
    var t = App.findTemplate(id);
    var picker = $("#template-select");
    App.templates.forEach(function (x) {
      var o = el("option", "", x.name + " (" + App.categories[x.category] + ")");
      o.value = x.id;
      picker.append(o);
    });
    picker.addEventListener("change", function () {
      params.set("template", picker.value);
      location.search = params.toString();
    });
    if (!t) {
      picker.selectedIndex = -1;
      var box = el("div", "notice");
      var back = el("a", "btn", "Lihat semua template");
      back.href = base + "templates/index.html";
      box.append(el("h1", "", "Template tidak ditemukan"),
        el("p", "", "Alamat ini tidak cocok dengan template mana pun. Pilih dari katalog."), back);
      mount.append(box);
      return;
    }
    picker.value = t.id;
    var use = $("#use-template");
    if (use) use.href = base + "editor/index.html?template=" + encodeURIComponent(t.id);
    document.title = "Pratinjau " + t.name + " | InvitationSyari";
    var guest = (params.get("to") || "Tamu Undangan").slice(0, 60);
    mount.append(App.renderInvitation(t, App.samples[t.category], guest));
  }

  try {
    initMenu(); initHero(); initCatalog(); initPreview();
  } catch (err) {
    console.error(err);
    var m = $("main");
    if (m) m.prepend(el("p", "notice", "Sebagian halaman gagal dimuat. Muat ulang halaman ini."));
  }
})(window.App);
