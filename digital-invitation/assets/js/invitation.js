/* Renders a template with data. Phase 3 reuses this for the public page. */
(function (App) {
  "use strict";

  /* All text goes through textContent, so user input is never parsed as HTML. */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  App.el = el;

  App.formatDate = function (iso) {
    var d = new Date(iso + "T00:00:00");
    if (isNaN(d)) return "";
    return d.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  };

  function themed(node, t) {
    Object.keys(t.colors).forEach(function (k) { node.style.setProperty("--t-" + k, t.colors[k]); });
    node.classList.add("theme", "theme-" + t.id, "pattern-" + t.pattern);
    return node;
  }

  App.renderCover = function (t, data) {
    var cover = themed(el("div", "cover"), t);
    var frame = el("div", "frame frame-" + t.frame);
    frame.append(
      el("p", "cover-kind", data.eyebrow),
      el("p", "cover-title", data.title),
      el("p", "cover-date", App.formatDate(data.date))
    );
    cover.append(frame);
    return cover;
  };

  function section(title, cls) {
    var s = el("section", "inv-section " + (cls || ""));
    if (title) s.append(el("h2", "", title));
    return s;
  }

  App.renderInvitation = function (t, data, guest) {
    var root = themed(el("article", "invitation"), t);
    var cover = App.renderCover(t, data);
    var greet = el("div", "cover-guest");
    var open = el("button", "open-btn", "Buka undangan");
    open.type = "button";
    greet.append(el("p", "", "Kepada Yth."), el("strong", "", guest), open);
    cover.querySelector(".frame").append(greet);

    var body = el("div", "inv-body");
    body.hidden = true;

    var intro = section("Assalamu’alaikum warahmatullahi wabarakatuh", "intro");
    intro.append(el("p", "", data.intro));

    var hosts = section(data.hosts.length > 1 ? "Kedua mempelai" : "Ananda kami", "hosts");
    data.hosts.forEach(function (h) {
      var p = el("div", "host");
      p.append(el("h3", "", h.name), el("p", "", h.note));
      hosts.append(p);
    });

    var events = section("Waktu dan tempat", "events");
    events.append(el("p", "date-big", App.formatDate(data.date)));
    data.events.forEach(function (e) {
      var row = el("div", "event");
      row.append(el("h3", "", e.name), el("p", "", e.time));
      events.append(row);
    });
    events.append(el("p", "venue", data.venue.name), el("p", "", data.venue.address));
    var map = el("a", "map-link", "Buka di Google Maps");
    map.href = "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(data.venue.name + ", " + data.venue.address);
    map.target = "_blank";
    map.rel = "noopener";
    events.append(map);

    /* Samples have no "photos" key and show placeholders. A user's draft has an
       array: show its photos, or no gallery at all when it is empty. */
    var gallery = null;
    if (!data.photos || data.photos.length) {
      gallery = section("Galeri", "gallery");
      var grid = el("div", "gallery-grid");
      (data.photos || [null, null, null]).forEach(function (src, i) {
        if (!src) { grid.append(el("div", "photo-slot", "Tempat foto")); return; }
        var img = el("img", "photo-slot");
        img.src = src;
        img.alt = "Foto " + (i + 1);
        grid.append(img);
      });
      gallery.append(grid);
    }

    var closing = section("", "closing");
    if (data.verse) {
      var ar = el("p", "arabic", data.verse.arabic);
      ar.lang = "ar";
      ar.dir = "rtl";
      closing.append(ar, el("p", "", data.verse.meaning), el("p", "source", data.verse.source));
    }
    closing.append(el("p", "", "Merupakan kebahagiaan bagi kami atas kehadiran dan doa restu Anda."),
      el("p", "", "Wassalamu’alaikum warahmatullahi wabarakatuh"));

    body.append.apply(body, [intro, hosts, events, gallery, closing].filter(Boolean));
    root.append(cover, body);

    open.addEventListener("click", function () {
      body.hidden = false;
      root.classList.add("is-open");
      open.hidden = true;
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      intro.tabIndex = -1;
      intro.focus({ preventScroll: true });
      intro.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    });
    return root;
  };
})(window.App = window.App || {});
