/* مراجعة ليلة الامتحان — تانية إعدادي — تطبيق */
(function () {
  "use strict";
  var D = window.EN;
  var KEY = "p2en.v1";
  var app = document.getElementById("app");
  var ST = { mcq: {}, gap: {}, open: {}, rw: {}, dlg: {} };

  try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); ST.mcq = o.mcq || {}; ST.gap = o.gap || {}; ST.open = o.open || {}; ST.rw = o.rw || {}; ST.dlg = o.dlg || {}; } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function mix(s) { return esc(s).replace(/[A-Za-z][A-Za-z0-9'’\-]*(?: [A-Za-z][A-Za-z0-9'’\-]*)*/g, function (m) { return '<span class="en">' + m + '</span>'; }); }
  function norm(s) { return String(s).toLowerCase().replace(/[\u2019\u2018]/g, "'").replace(/[.,!?;:"'()]/g, "").replace(/\s+/g, " ").trim(); }
/* مقارنة عادلة: علامات الترقيم والمسافات وحالة الحروف مش بتأثر على الدرجة */
function sqz(s){return String(s==null?"":s).toLowerCase().replace(/[\u2019\u2018\u201c\u201d`\u00b4]/g,"").replace(/[^0-9a-z\u0600-\u06FF]+/g,"")}
function sqzEq(a,b){var x=sqz(a);return !!x&&x===sqz(b)}
  function accHit(acc, v){ if(acc.map(norm).indexOf(norm(v))>-1) return true; return acc.some(function(a){return sqzEq(a,v)}); }
  function L(i) { return String.fromCharCode(97 + i); }

  var total = 0, right = 0;

  function topbar() {
    return '<div class="topbar"><div class="topbar-row">' +
      '<div><div class="brand">Mr. Mohammed Gamal <small>· ' + esc(D.grade) + '</small></div>' +
      '<div class="sub">مراجعة ليلة الامتحان</div></div>' +
      '<a class="backlink" href="index.html">← البراجرافات</a>' +
      '</div></div>';
  }

  function nav() {
    var items = [["listen", "الاستماع"], ["mcq", "الاختيار من متعدد"], ["boxes", "أكمل النص"], ["reading", "القراءة"], ["story", "القصة"], ["rewrite", "إعادة الصياغة"], ["dialogue", "الحوار"], ["paras", "البراجرافات"], ["text", "نص محمود مختار"]];
    return '<div class="navchips">' + items.map(function (it) { return '<a href="#' + it[0] + '">' + it[1] + '</a>'; }).join("") + '</div>';
  }

  /* ---------- اختيار من متعدد ---------- */
  function mcqCard(it, idPrefix) {
    var id = idPrefix + it.n;
    var picked = ST.mcq[id];
    var done = typeof picked === "number";
    var opts = it.o.map(function (t, i) {
      var cls = "opt";
      if (done) { if (i === it.k) cls += " right"; else if (i === picked) cls += " wrong"; }
      return '<button class="' + cls + '" data-mcq="' + id + '" data-i="' + i + '"' + (done ? " disabled" : "") + '>' +
        '<span class="ltr">' + L(i) + '</span><span class="txt"><span class="en">' + esc(t) + '</span></span></button>';
    }).join("");
    return '<div class="q" id="' + id + '"><div class="qt"><span class="num" dir="ltr">' + it.n + '.</span> <span class="en blk">' + esc(it.q) + '</span></div>' +
      '<div class="opts">' + opts + '</div>' +
      (done ? '<div class="why"><b>الإجابة: <span class="en">' + L(it.k) + '</span></b> — ' + mix(it.why) + '</div>' : '') + '</div>';
  }

  /* ---------- أكمل النص ---------- */
  function boxBlock(b, bi) {
    var words = '<div class="boxwords">' + b.words.map(function (w) { return '<span>' + esc(w) + '</span>'; }).join("") + '</div>';
    var parts = b.text.split(/\{(\d+)\}/);
    var html = "";
    parts.forEach(function (p) {
      if (/^\d+$/.test(p)) {
        var n = +p, id = "g" + bi + "_" + n;
        var acc = Array.isArray(b.blanks[n].a) ? b.blanks[n].a : [b.blanks[n].a];
        var v = ST.gap[id] || "";
        var cls = "gap" + (v && accHit(acc, v) ? " right" : "");
        html += '<input class="' + cls + '" data-gap="' + id + '" data-a="' + esc(JSON.stringify(acc)) + '" data-bi="' + bi + '" data-n="' + n + '" value="' + esc(v) + '" placeholder="…" autocomplete="off" spellcheck="false">';
      } else { html += esc(p); }
    });
    var why = b.blanks.map(function (x, i) { var t = Array.isArray(x.a) ? x.a[0] : x.a; return '<div><b>' + (i + 1) + ')</b> <span class="en">' + esc(t) + '</span> — ' + mix(x.why) + '</div>'; }).join("");
    return '<div class="q"><div class="passage eng">' + words + '<div class="pline">' + html + '</div></div>' +
      '<div class="reveal"><button class="btn ghost" data-showwhy="' + bi + '">شوف الإجابات</button></div>' +
      '<div class="ans" data-why="' + bi + '" hidden><span class="lbl">الإجابات</span>' + why + '</div></div>';
  }

  /* ---------- سؤال مفتوح ---------- */
  function openQ(n, q, a, id, label) {
    var v = ST.open[id] || "";
    return '<div class="q" id="' + id + '"><div class="qt"><span class="num" dir="ltr">' + (n ? n + '.' : '') + '</span> <span class="en blk">' + esc(q) + '</span></div>' +
      '<div class="reveal"><textarea data-open="' + id + '" placeholder="اكتب إجابتك…">' + esc(v) + '</textarea>' +
      '<button class="btn" data-show="' + id + '">شوف الإجابة</button></div>' +
      '<div class="ans" data-ans="' + id + '" hidden><span class="lbl">' + (label || "الإجابة النموذجية") + '</span><span class="en">' + esc(a) + '</span></div></div>';
  }

  /* ---------- إعادة الصياغة ---------- */
  function rwQ(it) {
    var id = "r" + it.n, v = ST.rw[id] || "";
    return '<div class="q" id="' + id + '"><div class="qt"><span class="num" dir="ltr">' + it.n + '.</span> <span class="en blk">' + esc(it.q) + '</span> <b style="color:#c2740b">(<span class="en">' + esc(it.kw) + '</span>)</b></div>' +
      '<div class="reveal"><input data-rw="' + id + '" value="' + esc(v) + '" placeholder="Rewrite…" autocomplete="off" spellcheck="false">' +
      '<button class="btn" data-show="' + id + '">شوف الإجابة</button></div>' +
      '<div class="ans" data-ans="' + id + '" hidden><span class="lbl">الإجابة</span><span class="en">' + esc(it.a) + '</span>' + (it.why ? '<div style="margin-top:5px;font-size:12px;color:#0c6b4f">' + mix(it.why) + '</div>' : '') + '</div></div>';
  }

  /* ---------- الحوار ---------- */
  function dlgBlock(d, di) {
    var lines = d.lines.map(function (ln, i) {
      if (ln.b === undefined) return '<div class="dline"><span class="who">' + esc(ln.w) + '</span><span class="en">' + esc(ln.t) + '</span></div>';
      var id = "d" + di + "_" + ln.b, v = ST.dlg[id] || "";
      return '<div class="dline"><span class="who">' + esc(ln.w) + '</span><b>' + ln.b + ')</b> ' +
        '<input class="gap" style="min-width:60%" data-dlg="' + id + '" value="' + esc(v) + '" placeholder="…" autocomplete="off" spellcheck="false"> ' +
        '<button class="btn ghost" style="padding:5px 9px;font-size:11.5px" data-showd="' + id + '">الإجابة</button>' +
        '<div class="ans" data-dans="' + id + '" hidden style="margin-top:6px"><span class="lbl">الإجابة</span><span class="en">' + esc(ln.a) + '</span>' + (ln.why ? '<div style="margin-top:4px;font-size:12px;color:#0c6b4f">' + mix(ln.why) + '</div>' : '') + '</div></div>';
    }).join("");
    return '<div class="q"><div class="dlgtitle">' + esc(d.title) + '</div>' + lines + '</div>';
  }

  function render() {
    total = 0; right = 0;
    var h = topbar() + nav() + '<div class="score" id="scorebar"></div>';

    /* 1- الاستماع */
    h += '<div class="sec" id="listen"><h2>١) الاستماع</h2><p class="hint">اسمع النص (أو اقرأه) وبعدين جاوب. النص اللي بتسمعه موجود في آخر الصفحة عند «نص محمود مختار».</p>';
    h += '<div class="reveal" style="margin:0 0 8px"><button class="btn ghost" data-script="1">اعرض النص اللي بتسمعه</button></div>' +
      '<div class="passage eng" data-scriptbox="1" hidden>' + esc(D.text.body) + '</div>';
    D.listening.forEach(function (q) { h += openQ(q.n, q.q, q.a, "l" + q.n); });
    h += '</div>';

    /* 2- الاختيار من متعدد */
    h += '<div class="sec" id="mcq"><h2>٢) اختيار من متعدد <span style="font-size:12px;color:#6c7f7d">(٩٩ سؤال)</span></h2><p class="hint">اختار الإجابة، وهتعرف على طول ليه دي صح وليه الباقي غلط.</p>';
    D.mcq.forEach(function (it) { h += mcqCard(it, "m"); });
    h += '</div>';

    /* 3- أكمل النص */
    h += '<div class="sec" id="boxes"><h2>٣) أكمل النص بالكلمات اللي في الصندوق</h2><p class="hint">اكتب الكلمة في الفراغ. لو صح هيتعلم أخضر، ولو غلط هتشوف الإجابة.</p>';
    D.boxes.forEach(function (b, i) { h += boxBlock(b, i); });
    h += '</div>';

    /* 4- القراءة */
    h += '<div class="sec" id="reading"><h2>٤) القراءة</h2><p class="hint">اقرأ النص وجاوب. الأسئلة المقالية ليها إجابة نموذجية تشوفها بعد ما تكتب.</p>';
    D.reading.forEach(function (r, ri) {
      h += '<div class="q"><div class="dlgtitle">' + esc(r.title) + '</div><div class="passage eng">' + esc(r.text) + '</div>';
      (r.mcq || []).forEach(function (m) { h += mcqCard(m, "c" + ri + "_"); });
      (r.open || []).forEach(function (o, oi) { h += openQ(o.n || (oi + 1), o.q, o.a, "c" + ri + "_o" + oi); });
      h += '</div>';
    });
    h += '</div>';

    /* 5- القصة */
    h += '<div class="sec" id="story"><h2>٥) القصة</h2><p class="hint">أسئلة القصتين: <span class="en">The Little Inventor</span> و <span class="en">The Adventure of the Hidden Island</span>. اكتب إجابتك وبعدين قارنها بالنموذج.</p>';
    D.story.forEach(function (s) { h += openQ(s.n, s.q, s.a, "s" + s.n); });
    h += '</div>';

    /* 6- إعادة الصياغة */
    h += '<div class="sec" id="rewrite"><h2>٦) إعادة صياغة الجمل</h2><p class="hint">أعد كتابة الجملة بالكلمة اللي بين القوسين، وبعدين شوف الإجابة والسبب.</p>';
    D.rewrite.forEach(function (it) { h += rwQ(it); });
    h += '</div>';

    /* 7- الحوار */
    h += '<div class="sec" id="dialogue"><h2>٧) أكمل الحوار</h2><p class="hint">اكتب السؤال أو الرد الناقص، وبعدين شوف الإجابة.</p>';
    D.dialogues.forEach(function (d, i) { h += dlgBlock(d, i); });
    h += '</div>';

    /* 8- البراجرافات */
    h += '<div class="sec" id="paras"><h2>٨) البراجرافات النموذجية</h2><p class="hint">اقرأ البراجراف كامل زي ما هو مكتوب في الورقة.</p>';
    D.paragraphs.forEach(function (p) { h += '<div class="para"><h4>' + esc(p.topics) + '</h4><p>' + esc(p.text) + '</p></div>'; });
    h += '</div>';

    /* 9- نص محمود مختار */
    h += '<div class="sec" id="text"><h2>٩) نص محمود مختار (الاستماع)</h2><p class="hint">ده النص اللي بيتقرأ في سؤال الاستماع.</p><div class="passage eng">' + esc(D.text.body) + '</div></div>';

    h += '<div class="footnote">مراجعة ليلة الامتحان — الصف الثاني الإعدادي · Mr. Mohammed Gamal</div>';
    app.innerHTML = h;
    paintScore();
  }

  function paintScore() {
    var att = 0, ok = 0;
    D.mcq.forEach(function (it) { var v = ST.mcq["m" + it.n]; if (typeof v === "number") { att++; if (v === it.k) ok++; } });
    D.reading.forEach(function (r, ri) { (r.mcq || []).forEach(function (m) { var v = ST.mcq["c" + ri + "_" + m.n]; if (typeof v === "number") { att++; if (v === m.k) ok++; } }); });
    var el = document.getElementById("scorebar");
    if (el) el.innerHTML = '<span>الاختيار من متعدد</span><span><b>' + ok + '</b> صح من <b>' + att + '</b> جواب</span>';
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest("[data-mcq]");
    if (t) {
      var id = t.getAttribute("data-mcq"), i = +t.getAttribute("data-i");
      var sec = id.charAt(0) === "m" ? D.mcq : null;
      var key = null;
      if (sec) { key = D.mcq.filter(function (x) { return "m" + x.n === id; })[0].k; }
      else { var parts = id.split("_"); var r = D.reading[+parts[0].slice(1)]; var m = r.mcq.filter(function (x) { return "c" + parts[0].slice(1) + "_" + x.n === id; })[0]; key = m.k; }
      ST.mcq[id] = i; save(); render(); return;
    }
    var s = ev.target.closest("[data-show]");
    if (s) { var box = document.querySelector('[data-ans="' + s.getAttribute("data-show") + '"]'); if (box) box.hidden = !box.hidden; return; }
    var sd = ev.target.closest("[data-showd]");
    if (sd) { var b2 = document.querySelector('[data-dans="' + sd.getAttribute("data-showd") + '"]'); if (b2) b2.hidden = !b2.hidden; return; }
    var sw = ev.target.closest("[data-showwhy]");
    if (sw) { var b3 = document.querySelector('[data-why="' + sw.getAttribute("data-showwhy") + '"]'); if (b3) b3.hidden = !b3.hidden; return; }
    var sc = ev.target.closest("[data-script]");
    if (sc) { var b4 = document.querySelector('[data-scriptbox]'); if (b4) b4.hidden = !b4.hidden; return; }
  });

  document.addEventListener("input", function (ev) {
    var t = ev.target;
    if (t.hasAttribute && t.hasAttribute("data-gap")) {
      var id = t.getAttribute("data-gap");
      var acc = [];
      try { acc = JSON.parse(t.getAttribute("data-a")); } catch (e) { acc = [t.getAttribute("data-a")]; }
      ST.gap[id] = t.value; save();
      if (accHit(acc, t.value)) { t.classList.add("right"); t.classList.remove("wrong"); }
      else { t.classList.remove("right"); if (t.value.trim()) t.classList.add("wrong"); else t.classList.remove("wrong"); }
    } else if (t.hasAttribute && t.hasAttribute("data-open")) { ST.open[t.getAttribute("data-open")] = t.value; save(); }
    else if (t.hasAttribute && t.hasAttribute("data-rw")) { ST.rw[t.getAttribute("data-rw")] = t.value; save(); }
    else if (t.hasAttribute && t.hasAttribute("data-dlg")) { ST.dlg[t.getAttribute("data-dlg")] = t.value; save(); }
  });

  document.addEventListener("blur", function (ev) {
    var t = ev.target;
    if (t.hasAttribute && t.hasAttribute("data-gap")) {
      var acc2 = [];
      try { acc2 = JSON.parse(t.getAttribute("data-a")); } catch (e) { acc2 = [t.getAttribute("data-a")]; }
      if (t.value.trim() && !accHit(acc2, t.value)) { t.classList.add("wrong"); t.classList.remove("right"); }
    }
  }, true);

  render();
})();
