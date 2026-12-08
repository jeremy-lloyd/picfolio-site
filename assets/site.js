/* ============================================================
   picfolio.co.uk — motion layer.
   Everything here ENHANCES a page that is complete without it:
   all copy and every vignette's composed state live in the markup.
   GSAP + ScrollTrigger from cdnjs; no other dependencies.
   ============================================================ */
(function () {
  "use strict";

  /* ---------- launch flag (the only launch-day edit lives in index.html) ---------- */
  var ctas = document.querySelectorAll(".js-store-cta");
  if (typeof LAUNCH !== "undefined" && LAUNCH && typeof STORE_URL === "string" && STORE_URL) {
    ctas.forEach(function (a) { a.setAttribute("href", STORE_URL); a.setAttribute("rel", "noopener"); });
    var heroCta = document.querySelector(".s-hero .js-store-cta");
    if (heroCta) heroCta.textContent = "Add to Chrome, free";
    var note = document.querySelector(".js-store-note");
    if (note) note.remove();
  }

  /* mobile burger: close the panel when a link is tapped (enhancement only) */
  var navCheck = document.getElementById("navCheck");
  if (navCheck) {
    document.querySelectorAll(".s-nav a").forEach(function (a) {
      a.addEventListener("click", function () { navCheck.checked = false; });
    });
  }

  /* ---------- arriving at /#section from another page ----------
     Smooth scrolling is for clicks inside this page. On arrival the browser used to start an
     animated scroll to the section, and ScrollTrigger, measuring the page when it finished
     loading, cancelled it part-way, leaving the visitor near the top. So the page starts with
     instant scrolling (site.css), lands on the section, is put right once more after load in
     case late images moved it, and only then turns smooth scrolling on. */
  (function () {
    var root = document.documentElement, touched = false;
    function mark() { touched = true; }
    ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) {
      window.addEventListener(ev, mark, { passive: true, once: true });
    });
    function settle() {
      var id = "";
      try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) {}
      var el = id && document.getElementById(id);
      if (el && !touched && Math.abs(el.getBoundingClientRect().top) > 4) el.scrollIntoView();
    }
    function ready() {
      setTimeout(function () { settle(); root.classList.add("s-smooth"); }, 400);
    }
    if (document.readyState === "complete") ready(); else window.addEventListener("load", ready);
  })();

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /* ≤760px: the hero animation still runs; every other vignette stays as its
     CSS-composed still (guards at the top of each initialiser below) */
  var mobileStill = window.matchMedia("(max-width: 760px)").matches;
  if (reduced) return; // the designed static experience is the markup itself

  /* ---------- helpers ---------- */
  function $(s, c) { return (c || document).querySelector(s); }
  function $all(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  var pageVisible = !document.hidden;
  document.addEventListener("visibilitychange", function () { pageVisible = !document.hidden; });

  /* watch: run/pause a ticker while an element is on screen */
  function watch(el, onChange) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { onChange(e.isIntersecting); });
    }, { threshold: 0.15 });
    io.observe(el);
  }

  /* The player vignette is a self-contained iframe (assets/player-vignette.html)
     with its own engine, reduced-motion guard and off-screen sleep.
     It posts a running commentary up to the caption line. */
  (function commentary() {
    if (mobileStill) return;
    var cap = document.getElementById("playerCommentary");
    var tl = document.getElementById("vigTimeline");
    var frame = document.querySelector(".s-vignette-frame iframe");
    if (!tl || !frame) return;
    var segs = $all(".s-vig-seg", tl);
    var fills = segs.map(function (s) { return s.querySelector(".bar i"); });
    var curBeat = 0, paused = false;
    function send(msg) { try { frame.contentWindow.postMessage(msg, "*"); } catch (err) {} }
    function paint(beat, dur) {
      curBeat = beat;
      segs.forEach(function (s, i) {
        s.classList.toggle("done", i < beat);
        s.classList.toggle("active", i === beat);
      });
      fills.forEach(function (f, i) {
        if (i < beat) { f.style.transition = "none"; f.style.width = "100%"; }
        else if (i > beat) { f.style.transition = "none"; f.style.width = "0%"; }
        else { f.style.transition = "none"; f.style.width = "0%"; void f.offsetWidth;
               f.style.transition = "width " + dur + "ms linear"; f.style.width = "100%"; }
      });
    }
    window.addEventListener("message", function (e) {
      var d = e.data;
      if (!d || !d.pfVignette) return;
      if (typeof d.text === "string" && cap) cap.textContent = d.text;
      if (typeof d.beat === "number" && !paused) paint(d.beat, d.dur || 4000);
    });
    segs.forEach(function (s) {
      var i = +s.dataset.beat;
      s.addEventListener("mouseenter", function () {
        paused = true;
        send({ pfCmd: "pause" });
        var f = fills[curBeat], w = getComputedStyle(f).width;
        f.style.transition = "none"; f.style.width = w;   /* freeze the active fill mid-flight */
      });
      s.addEventListener("mouseleave", function () {
        if (!paused) return;
        paused = false;
        send({ pfCmd: "goto", beat: curBeat });
      });
      s.addEventListener("click", function () {
        paused = false;
        curBeat = i;
        send({ pfCmd: "goto", beat: i });
      });
    });
  })();

  /* Everything below needs GSAP */

  /* Everything below needs GSAP */
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  /* (hover-preview bubble removed with the strip-card vignette, round 3) */

  /* the floating cursor dot shared by the keep vignettes (same design as the player demo) */
  function vigCursor(cont, dark) {
    var dot = document.createElement("span");
    dot.className = "s-vig-cursor" + (dark ? " dark" : "");
    cont.appendChild(dot);
    var pos = { x: 0, y: 0 };
    function center(el, dx, dy) {
      var r = el.getBoundingClientRect(), c = cont.getBoundingClientRect();
      return { x: r.left - c.left + r.width / 2 + (dx || 0), y: r.top - c.top + r.height / 2 + (dy || 0) };
    }
    function place(x, y, ms) {
      dot.style.transitionDuration = (ms || 0) + "ms, .5s";
      dot.style.transform = "translate(" + x + "px," + y + "px)";
      pos = { x: x, y: y };
    }
    return {
      moveTo: function (el, ms, dx, dy) { var p = center(el, dx, dy); place(p.x, p.y, ms); },
      showAt: function (x, y) { place(x, y, 0); dot.style.opacity = "1"; },
      hide: function () { dot.style.opacity = "0"; },
      press: function () {
        var r = document.createElement("span");
        r.className = "s-vig-ripple" + (dark ? " dark" : "");
        r.style.left = pos.x + "px"; r.style.top = pos.y + "px";
        cont.appendChild(r);
        setTimeout(function () { r.remove(); }, 600);
      }
    };
  }

  /* ============================================================
     KEEP 1 — slideshows: the Save flow. The cursor glides to Save,
     menu drops, the eye walks the options, "Save this slideshow…"
     is chosen, and a toast confirms it landed in the Library.
     ============================================================ */
  (function saveVig() {
    if (mobileStill) return;
    var vig = $(".s-save-vig");
    if (!vig) return;
    var btn = $("#saveVigBtn"), menu = $("#saveVigMenu"), toast = $("#saveVigToast");
    var items = $all("[data-si]", menu);
    var cur = vigCursor(vig, false);
    var running = false, timers = [];
    function t(fn, ms) { timers.push(setTimeout(function () { if (running && pageVisible) fn(); }, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }
    function restState() {
      btn.classList.remove("hov");
      menu.classList.remove("open");
      toast.classList.remove("show");
      items.forEach(function (i) { i.classList.remove("hov"); });
      cur.hide();
    }
    function play() {
      restState();
      t(function () { cur.showAt(vig.clientWidth * 0.4, vig.clientHeight - 50); }, 500);
      t(function () { cur.moveTo(btn, 1100, 0, 2); }, 900);
      t(function () { btn.classList.add("hov"); cur.press(); }, 2100);
      t(function () { menu.classList.add("open"); }, 2350);
      t(function () { cur.moveTo(items[0], 600); }, 3000);
      t(function () { items[0].classList.add("hov"); }, 3650);
      t(function () { items[0].classList.remove("hov"); cur.moveTo(items[1], 450); }, 4400);
      t(function () { items[1].classList.add("hov"); }, 4900);
      t(function () { items[1].classList.remove("hov"); cur.moveTo(items[3], 450); }, 5650);
      t(function () { items[3].classList.add("hov"); }, 6150);
      t(function () { cur.press(); }, 6900);
      t(function () { menu.classList.remove("open"); btn.classList.remove("hov"); items[3].classList.remove("hov"); }, 7200);
      t(function () { cur.hide(); }, 7400);
      t(function () { toast.classList.add("show"); }, 7800);
      t(function () { toast.classList.remove("show"); }, 10600);
      t(function () { play(); }, 12000);
    }
    watch(vig, function (v) {
      running = v;
      clearAll();
      if (v) play(); else restState();
    });
  })();

  /* ============================================================
     KEEP 2 — contact sheets: the "choose images" picker. The cursor
     glides tile to tile ticking each one, the count climbs, and the
     run ends on the Create sheet press.
     ============================================================ */
  (function sheetPicker() {
    if (mobileStill) return;
    var sheet = $("#sheetVig");
    if (!sheet) return;
    var tiles = $all("[data-pt]", sheet);
    var go = $("#pickGo"), count = $("#pickCount");
    var order = [0, 3, 5, 1];
    var cur = vigCursor(sheet, false);
    var running = false, timers = [];
    function t(fn, ms) { timers.push(setTimeout(function () { if (running && pageVisible) fn(); }, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }
    function restState() {
      go.classList.remove("press");
      count.textContent = "0";
      tiles.forEach(function (x) { x.classList.remove("on"); });
      cur.hide();
    }
    function play() {
      restState();
      t(function () { cur.showAt(sheet.clientWidth / 2, sheet.clientHeight - 40); }, 500);
      order.forEach(function (idx, n) {
        t(function () { cur.moveTo(tiles[idx].querySelector(".chk"), 650, 0, 1); }, 900 + n * 1150);
        t(function () { cur.press(); tiles[idx].classList.add("on"); count.textContent = String(n + 1); }, 1650 + n * 1150);
      });
      t(function () { cur.moveTo(go, 800, 0, 1); }, 5600);
      t(function () { cur.press(); go.classList.add("press"); }, 6550);
      t(function () { go.classList.remove("press"); }, 6900);
      t(function () { cur.hide(); }, 7600);
      t(function () { play(); }, 9800);
    }
    watch(sheet, function (v) {
      running = v;
      clearAll();
      if (v) play(); else restState();
    });
  })();

  /* ============================================================
     KEEP 3 — moodboard: the cursor selects a tile, drags it free
     to overlap, pops the palette, then Tidy layout snaps the board
     to a neat grid — looping like the other keeps.
     ============================================================ */
  (function moodboard() {
    if (mobileStill) return;
    var board = $("#boardVig");
    if (!board) return;
    var canvas = $("#boardCanvas");
    var t4 = $("#bt4"), anch = $("#boardAnch"), anch2 = $("#boardAnch2");
    var tidyBtn = $("#boardTidy"), palBtn = $("#boardPaletteBtn"), pal = $("#boardPalette");
    var cur = vigCursor(board, false);
    var running = false, timers = [];
    function t(fn, ms) { timers.push(setTimeout(function () { if (running && pageVisible) fn(); }, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }
    function restState() {
      canvas.classList.remove("moved", "grown", "tidy");
      t4.classList.remove("sel");
      pal.classList.remove("show");
      cur.hide();
    }
    function play() {
      restState();
      t(function () { cur.showAt(board.clientWidth / 2, board.clientHeight - 40); }, 500);
      t(function () { cur.moveTo(t4, 900); }, 900);
      t(function () { cur.press(); t4.classList.add("sel"); }, 1950);
      t(function () { canvas.classList.add("moved"); cur.moveTo(anch, 1100); }, 2400);
      /* resize: grab the tile's corner and drag it outwards — the image grows */
      t(function () { cur.moveTo(t4, 600, t4.offsetWidth / 2 - 3, t4.offsetHeight / 2 - 3); }, 3900);
      t(function () { cur.press(); }, 4600);
      t(function () { canvas.classList.add("grown"); cur.moveTo(anch2, 1100); }, 4800);
      t(function () { t4.classList.remove("sel"); cur.moveTo(palBtn, 1000); }, 6400);
      t(function () { cur.press(); pal.classList.add("show"); }, 7550);
      t(function () { cur.moveTo(tidyBtn, 800); }, 9000);
      t(function () { cur.press(); canvas.classList.remove("moved", "grown"); canvas.classList.add("tidy"); }, 9950);
      t(function () { cur.hide(); }, 11400);
      t(function () { play(); }, 14200);
    }
    watch(board, function (v) {
      running = v;
      clearAll();
      if (v) play(); else restState();
    });
  })();

  /* ============================================================
     KEEP 4 — scrapbook: the cursor drags a print free, washi tape
     slaps on, a caption is double-clicked and writes itself, and a
     heart doodle pops from + Add — looping like the other keeps.
     ============================================================ */
  (function scrapbook() {
    if (mobileStill) return;
    var vig = $("#scrapVig");
    if (!vig) return;
    var canvas = $("#scrapCanvas");
    var sp2 = $("#sp2"), anch = $("#scrapAnch"), tape = $("#scrapTape");
    var cap = $("#scrapCap"), addBtn = $("#scrapAdd"), heart = $("#scrapHeart");
    var journal = $("#scrapJournal"), jourAnch = $("#scrapJourAnch"), note = $("#scrapNote"), sp3 = $("#sp3");
    var cur = vigCursor(vig, false);
    var running = false, timers = [];
    function t(fn, ms) { timers.push(setTimeout(function () { if (running && pageVisible) fn(); }, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }
    function restState() {
      canvas.classList.remove("moved");
      sp2.classList.remove("sel");
      tape.classList.remove("show");
      cap.classList.remove("edit");
      heart.classList.remove("show");
      journal.classList.remove("write");
      note.classList.remove("show");
      cur.hide();
    }
    function play() {
      restState();
      t(function () { cur.showAt(vig.clientWidth / 2, vig.clientHeight - 40); }, 500);
      t(function () { cur.moveTo(sp2, 900); }, 900);
      t(function () { cur.press(); sp2.classList.add("sel"); }, 1950);
      t(function () { canvas.classList.add("moved"); cur.moveTo(anch, 1100); }, 2400);
      t(function () { tape.classList.add("show"); sp2.classList.remove("sel"); }, 3900);
      t(function () { cur.moveTo(cap, 900, 0, 2); }, 4600);
      t(function () { cur.press(); }, 5650);
      t(function () { cur.press(); cap.classList.add("edit"); }, 5850);
      /* journal: a line written straight onto the paper */
      t(function () { cur.moveTo(jourAnch, 900); }, 7900);
      t(function () { cur.press(); journal.classList.add("write"); }, 8950);
      /* + Add: a heart doodle drops on */
      t(function () { cur.moveTo(addBtn, 1000); }, 11100);
      t(function () { cur.press(); }, 12250);
      t(function () { heart.classList.add("show"); }, 12550);
      /* a sticky note, assigned to the ridge-walk print */
      t(function () { cur.moveTo(sp3, 900, 30, 20); }, 13300);
      t(function () { cur.press(); note.classList.add("show"); }, 14350);
      t(function () { cur.hide(); }, 15700);
      t(function () { play(); }, 18800);
    }
    watch(vig, function (v) {
      running = v;
      clearAll();
      if (v) play(); else restState();
    });
  })();

  /* ============================================================
     HERO — icon → found → play, told with pulled-out fragments.
     ============================================================ */
  (function heroFrags() {
    var vig = $("#heroFrags");
    if (!vig) return;
    var pulse = $("#hfPulse"), icon = $("#hfIcon");
    var player = $("#hfPlayer"), ctr = $("#hfCtr");
    var stage = $all("[data-hfimg]", vig), thumbs = $all("[data-hfthumb]", vig);
    var cur = vigCursor(vig, false);
    var prog = $("#hfProgress i");
    function progReset() { if (prog) { prog.style.transition = "none"; prog.style.width = "0"; } }
    function progRun() {
      if (!prog) return;
      progReset(); void prog.offsetWidth;
      prog.style.transition = "width 17.6s linear";
      prog.style.width = "100%";
    }
    var running = false, timers = [];
    function t(fn, ms) { timers.push(setTimeout(function () { if (running && pageVisible) fn(); }, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }
    function showN(n) {
      stage.forEach(function (im, i) { im.classList.toggle("lit", i === Math.min(n, stage.length - 1)); });
      thumbs.forEach(function (th, i) { th.classList.toggle("on", i === n); });
      ctr.textContent = (n + 1) + " / 24";
    }
    function fsShow(n) {
      stage.forEach(function (im, i) { im.classList.toggle("lit", i === n); });
    }
    function restState() {
      player.classList.remove("in", "fsmode");
      showN(0);
      thumbs.forEach(function (th) { th.classList.remove("hov"); });
      cur.hide();
      progReset();
    }
    function play() {
      restState();
      progRun();
      /* 1 — the page, at rest, before Picfolio */
      t(function () { cur.showAt(vig.clientWidth * 0.2, vig.clientHeight * 0.45); }, 1300);
      /* 2 — click the pinned icon */
      t(function () { cur.moveTo(icon, 1100); }, 1700);
      t(function () {
        cur.press();
        pulse.classList.add("go");
        setTimeout(function () { pulse.classList.remove("go"); }, 1000);
      }, 2950);
      /* 3 — the slideshow opens over the page; the pointer's job is done */
      t(function () { player.classList.add("in"); cur.hide(); }, 3600);
      /* 4 — the show nudges through the thumbnails by itself */
      [1, 2, 3].forEach(function (n, k) {
        t(function () { showN(n); }, 5400 + k * 1500);
      });
      /* 5 — …then gradually morphs into full screen, playing on in strip
         order: the blue it stopped on, then the two to its right */
      t(function () { player.classList.add("fsmode"); ctr.textContent = ""; }, 11400);
      t(function () { fsShow(4); }, 13400);
      t(function () { fsShow(5); }, 15400);
      /* 6 — back to the page: the next cycle (and its bar) starts here */
      t(function () { play(); }, 17600);
    }
    watch(vig, function (v) {
      running = v;
      clearAll();
      if (v) play(); else restState();
    });
  })();

  /* ============================================================
     COLLECT — as shipped: the Collect button in the player's top
     bar opens its dropdown; "Collect the current image" is picked
     and the toast confirms; on the next image it happens again by
     keyboard — the collection just grows.
     ============================================================ */
  (function collect() {
    if (mobileStill) return;
    var vig = $("#collectVig");
    if (!vig) return;
    var imgA = $("#colImgA"), imgB = $("#colImgB");
    var btn = $("#colBtn"), menu = $("#colMenu"), toast = $("#colToast");
    var item1 = $("#colItem1"), item2 = $("#colItem2"), pos = $("#colPos");
    var cur = vigCursor(vig, false);
    var running = false, timers = [];
    function t(fn, ms) { timers.push(setTimeout(function () { if (running && pageVisible) fn(); }, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }
    function restState() {
      imgA.classList.add("lit"); imgB.classList.remove("lit");
      menu.hidden = true;
      item1.classList.remove("hov"); item2.classList.remove("hov");
      toast.classList.remove("show");
      toast.textContent = "Added to your collection";
      btn.classList.remove("press");
      pos.textContent = "12 / 165";
      cur.hide();
    }
    function play() {
      restState();
      t(function () { cur.showAt(vig.clientWidth / 2, vig.clientHeight - 50); }, 500);
      /* open the Collect menu */
      t(function () { cur.moveTo(btn, 1100); }, 900);
      t(function () { cur.press(); btn.classList.add("press"); menu.hidden = false; }, 2150);
      t(function () { btn.classList.remove("press"); }, 2450);
      /* pick "Collect the current image" */
      t(function () { cur.moveTo(item1, 800); item1.classList.add("hov"); }, 3100);
      t(function () { item1.classList.remove("hov"); item2.classList.add("hov"); cur.moveTo(item2, 500); }, 4300);
      t(function () { item2.classList.remove("hov"); item1.classList.add("hov"); cur.moveTo(item1, 500); }, 5100);
      t(function () {
        cur.press();
        item1.classList.remove("hov");
        menu.hidden = true;
        toast.classList.add("show");
      }, 5900);
      t(function () { toast.classList.remove("show"); }, 8100);
      /* the show moves on… */
      t(function () { imgB.classList.add("lit"); imgA.classList.remove("lit"); pos.textContent = "13 / 165"; }, 8600);
      /* …and the next one is collected with the C key */
      t(function () {
        toast.textContent = "Added to your collection — press C as you watch";
        toast.classList.add("show");
      }, 9600);
      t(function () { toast.classList.remove("show"); }, 12100);
      t(function () { cur.hide(); }, 12400);
      t(function () { play(); }, 14800);
    }
    watch(vig, function (v) {
      running = v;
      clearAll();
      if (v) play(); else restState();
    });
  })();

  /* ============================================================
     LIBRARY — the shelf fills once; then, in the shared vignette
     style, the cursor clicks the search, types "kotor", the shelf
     filters, and the matching card is opened — looping.
     ============================================================ */
  (function library() {
    if (mobileStill) return;
    var shell = $(".s-library-shell");
    if (!shell) return;
    var cards = $all(".gp-lh-card", shell);
    // Entrance tweens TO the composed state, fired once on enter — the cards
    // can never be left hidden (start state is only applied when the tween runs).
    if (window.gsap && window.ScrollTrigger) {
      ScrollTrigger.create({
        trigger: "#library .s-library-shell", start: "top 85%", once: true,
        onEnter: function () {
          gsap.fromTo(cards, { opacity: 0, x: 60 },
            { opacity: 1, x: 0, duration: 0.5, stagger: 0.12, ease: "power2.out",
              immediateRender: false, clearProps: "opacity,transform" });
        }
      });
    }
    var q = $("#libQuery"), typed = $("#libQuery .q");
    var search = $(".gp-lh-search", shell);
    var placeholder = q.childNodes[0];
    var target = null, targetBtn = null;
    cards.forEach(function (c) { if (c.dataset.lib.indexOf("kotor") === 0) { target = c; targetBtn = c.querySelector(".gp-lh-act-play"); } });
    var cur = vigCursor(shell, false);
    var running = false, timers = [];
    function t(fn, ms) { timers.push(setTimeout(function () { if (running && pageVisible) fn(); }, ms)); }
    function clearAll() { timers.forEach(clearTimeout); timers = []; }
    function restState() {
      typed.textContent = "";
      placeholder.textContent = "Search your library";
      search.classList.remove("focus");
      targetBtn.classList.remove("press");
      cards.forEach(function (c) { c.classList.remove("s-lib-dim"); });
      cur.hide();
    }
    function play() {
      restState();
      t(function () { cur.showAt(shell.clientWidth / 2, shell.clientHeight - 60); }, 500);
      t(function () { cur.moveTo(search, 1000); }, 900);
      t(function () { cur.press(); search.classList.add("focus"); placeholder.textContent = ""; typed.style.color = "#e6e8f2"; }, 2050);
      var word = "kotor";
      word.split("").forEach(function (ch, i) {
        t(function () {
          typed.textContent = word.slice(0, i + 1);
          cards.forEach(function (c) { c.classList.toggle("s-lib-dim", c.dataset.lib.indexOf(word.slice(0, i + 1)) === -1); });
        }, 2600 + i * 170);
      });
      t(function () { cur.moveTo(targetBtn, 1100); }, 4400);
      t(function () { cur.press(); targetBtn.classList.add("press"); }, 5700);
      t(function () { targetBtn.classList.remove("press"); }, 6050);
      t(function () { cur.hide(); }, 7000);
      t(function () { restState(); }, 8200);
      t(function () { play(); }, 10400);
    }
    watch(shell, function (v) {
      running = v;
      clearAll();
      if (v) play(); else restState();
    });
  })();

  /* (export scene animation removed — the start screen stands as a still) */
})();
