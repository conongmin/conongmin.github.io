(function () {
  var D = window.PORTFOLIO;
  var W = D.works;
  var app = document.getElementById("app");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var cur = 0, part = 0, playingFull = false;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  var ICON = {
    play: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z"/></svg>',
    prev: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M9.5 1.5 3.5 7l6 5.5V1.5z"/></svg>',
    next: '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M4.5 1.5 10.5 7l-6 5.5V1.5z"/></svg>'
  };

  function sticks(cls) {
    return '<div class="sticks" aria-hidden="true"><div class="stick hi ' + (cls || "") + '"><span class="hinge"></span></div><div class="stick lo"></div></div>';
  }

  function field(label, value, cls, html) {
    return '<div class="field ' + (cls || "") + '"><dt>' + label + '</dt><dd>' + (html ? value : esc(value)) + '</dd></div>';
  }

  function slateFields(w, i) {
    var won = /상$/.test(w.result);
    return '<dl class="fields">' +
      field("작품", w.title, "full title") +
      field("형식", w.kind + " · " + w.ratio, "half") + field("길이", w.length, "half") +
      field("역할", w.role, "full") +
      (w.tools ? field("툴", w.tools, "full small") : "") +
      field("결과", '<span class="' + (won ? "won" : "") + '">' + esc(w.result) + '</span>', "half", true) +
      field("테이크", pad(i + 1) + " / " + pad(W.length), "half") +
      field("어디에 냈나", w.context, "full small") +
      '</dl>';
  }

  function screenHTML(w, full) {
    var v = w.videos[part] || w.videos[0];
    var tall = w.ratio === "9:16";
    var inner;
    if (full && v.youtube) {
      inner = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(v.youtube) + '?autoplay=1" title="' + esc(w.title) + '" allow="autoplay; fullscreen" allowfullscreen></iframe>';
    } else if (full) {
      inner = '<video controls autoplay playsinline preload="auto" poster="media/' + v.file + '.jpg" src="media/' + v.file + '.mp4"></video>';
    } else {
      inner = '<video muted autoplay loop playsinline preload="metadata" poster="media/' + v.file + '.jpg" src="media/' + v.file + '-preview.mp4" aria-label="' + esc(w.title) + ' 미리보기 (소리 없음)"></video>';
    }
    return '<div class="screen ' + (tall ? "tall" : "wide") + '">' + inner + '</div>';
  }

  function deckBar(w, i) {
    var parts = w.videos.length > 1 ? w.videos.map(function (v, k) {
      return '<button class="btn part" data-part="' + k + '" aria-pressed="' + (k === part) + '">' + esc(v.label || (k + 1) + '편') + '</button>';
    }).join("") : "";
    return '<div class="deck-bar"><span class="count">테이크 <b>' + pad(i + 1) + '</b> / ' + pad(W.length) + (playingFull ? "" : " · 소리 없이 미리보기") + '</span>' +
      '<div class="ctl">' + parts +
      (playingFull ? "" : '<button class="btn go" data-act="full">' + ICON.play + '소리 켜고 처음부터</button>') +
      '<button class="btn" data-act="prev" aria-label="이전 작품">' + ICON.prev + '</button>' +
      '<button class="btn" data-act="next" aria-label="다음 작품">' + ICON.next + '</button></div></div>';
  }

  function notes(w) {
    return '<section class="notes" aria-label="작업 메모"><h2>작업 메모</h2><ul>' +
      w.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join("") + '</ul>' +
      (w.yt ? '<a class="yt" href="https://www.youtube.com/' + esc(w.yt) + '" target="_blank" rel="noopener">유튜브에서 보기</a>' : "") + '</section>';
  }

  function takeCard(w, i) {
    var f = w.videos[0].file;
    return '<li><button class="take" data-i="' + i + '" aria-current="' + (i === cur) + '">' +
      '<span class="mini" aria-hidden="true"><b></b><i></i></span>' +
      '<span class="pic"><img src="media/' + f + '.jpg" alt="" loading="lazy"><video muted loop playsinline preload="none" data-src="media/' + f + '-preview.mp4"></video></span>' +
      '<span class="meta"><span class="no" aria-label="테이크 ' + (i + 1) + '">' + pad(i + 1) + '</span><span><h3>' + esc(w.title) + '</h3><p>' + esc(w.kind) + ' · ' + esc(w.length) + '</p></span></span>' +
      '</button></li>';
  }

  function render() {
    var w = W[cur];
    app.innerHTML =
      '<section class="stage" id="top" aria-label="지금 보는 작품">' +
        '<div class="monitor">' + screenHTML(w, false) + deckBar(w, cur) + '</div>' +
        '<div class="side"><div class="slate cur">' + sticks() + slateFields(w, cur) + '</div>' + notes(w) + '</div>' +
      '</section>' +
      '<section class="takes" id="takes" aria-labelledby="takes-h"><div class="head"><h2 id="takes-h">작품 ' + W.length + '편</h2><p>누르면 위 모니터에서 바로 재생됩니다</p></div>' +
        '<ul class="grid">' + W.map(takeCard).join("") + '</ul></section>' +
      '<section class="sheet" id="sheet" aria-labelledby="sheet-h"><div class="head"><h2 id="sheet-h">기획</h2><p>영상보다 먼저 정한 것들</p></div>' +
        '<table class="call"><thead><tr><th scope="col">기획</th><th scope="col">어디서</th><th scope="col">한 일</th></tr></thead><tbody>' +
        D.plans.map(function (p) {
          return '<tr><th scope="row">' + esc(p.title) + '</th><td class="from">' + esc(p.from) + '</td><td><ul>' +
            p.items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join("") + '</ul></td></tr>';
        }).join("") + '</tbody></table>' +
        '<ul class="record" aria-label="기록">' + D.results.map(function (r) { return '<li><b>' + esc(r.big) + '</b><span>' + esc(r.text) + '</span></li>'; }).join("") + '</ul>' +
        '<div class="about"><div>' + D.about.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join("") + '</div>' +
        '<dl class="tools"><dt>쓰는 툴</dt><dd>' + D.skills.map(esc).join(" · ") + '</dd></dl></div>' +
      '</section>' +
      '<section class="end" id="end" aria-labelledby="end-h"><h2 id="end-h" class="sr">연락</h2><div class="slate">' + sticks() +
        '<dl class="fields">' +
          field("연락", '<a href="mailto:' + esc(D.email) + '">' + esc(D.email) + '</a>', "full title", true) +
          field("이름", D.name, "half") + field("유튜브", '<a href="' + esc(D.channel) + '" target="_blank" rel="noopener">@conongmin</a>', "half", true) +
          (D.sideChannel ? field("운영 채널", esc(D.sideChannel.name) + ' · <a href="' + esc(D.sideChannel.url) + '" target="_blank" rel="noopener">' + esc(D.sideChannel.handle) + '</a>', "full", true) : "") +
        '</dl></div></section>';
    bind();
  }

  // 모니터와 슬레이트만 다시 그림
  function swapStage() {
    var w = W[cur];
    var mon = app.querySelector(".monitor");
    mon.innerHTML = screenHTML(w, playingFull) + deckBar(w, cur);
    var side = app.querySelector(".side");
    side.innerHTML = '<div class="slate cur">' + sticks() + slateFields(w, cur) + '</div>' + notes(w);
    app.querySelectorAll(".take").forEach(function (b) { b.setAttribute("aria-current", String(+b.dataset.i === cur)); });
    bindStage();
  }

  // 클래퍼: 위 막대가 들렸다가 '딱' 닫히는 순간 화면이 바뀜
  function clap(then) {
    var hi = app.querySelector(".side .stick.hi");
    if (calm || !hi || !hi.animate || document.hidden) { then(); return; }
    var done = false;
    var once = function () { if (!done) { done = true; then(); } };
    setTimeout(once, 450); // 애니메이션이 멈춰도 화면은 반드시 바뀜
    var a = hi.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(-24deg)" }], { duration: 170, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
    a.onfinish = function () {
      var b = hi.animate([{ transform: "rotate(-24deg)" }, { transform: "rotate(0deg)" }], { duration: 110, easing: "cubic-bezier(.7,0,1,.6)", fill: "forwards" });
      b.onfinish = once;
    };
  }

  function select(i, scroll) {
    if (i === cur && !scroll) return;
    var go = function () {
      cur = (i + W.length) % W.length; part = 0; playingFull = false;
      swapStage();
      history.replaceState(null, "", "#/works/" + W[cur].id);
      document.title = W[cur].title + " · 노호민 포트폴리오";
    };
    if (scroll) {
      document.getElementById("top").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
      setTimeout(function () { clap(go); }, calm ? 0 : 280);
    } else { clap(go); }
  }

  function bindStage() {
    app.querySelectorAll(".monitor [data-act]").forEach(function (b) {
      b.addEventListener("click", function () {
        var act = b.dataset.act;
        if (act === "full") { playingFull = true; swapStage(); }
        else select(cur + (act === "next" ? 1 : -1));
      });
    });
    app.querySelectorAll(".monitor .part").forEach(function (b) {
      b.addEventListener("click", function () { part = +b.dataset.part; swapStage(); });
    });
  }

  function bind() {
    bindStage();
    app.querySelectorAll(".take").forEach(function (b) {
      b.addEventListener("click", function () { select(+b.dataset.i, true); });
      if (!finePointer || calm) return;
      var v = b.querySelector("video");
      b.addEventListener("mouseenter", function () {
        if (!v.src) v.src = v.dataset.src;
        var p = v.play(); if (p && p.catch) p.catch(function () {});
        b.classList.add("live");
      });
      b.addEventListener("mouseleave", function () { v.pause(); b.classList.remove("live"); });
    });
  }

  function fromHash() {
    var m = location.hash.match(/^#\/works\/([\w-]+)/);
    if (!m) return;
    var i = W.findIndex(function (w) { return w.id === m[1]; });
    if (i >= 0 && i !== cur) { cur = i; part = 0; playingFull = false; swapStage(); document.title = W[cur].title + " · 노호민 포트폴리오"; }
  }

  document.querySelectorAll("[data-scroll]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var t = document.getElementById(a.dataset.scroll);
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
    });
  });
  var who = document.querySelector(".who");
  if (who) who.addEventListener("click", function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" }); });

  var start = location.hash.match(/^#\/works\/([\w-]+)/);
  if (start) { var k = W.findIndex(function (w) { return w.id === start[1]; }); if (k >= 0) cur = k; }
  render();
  window.addEventListener("hashchange", fromHash);
})();
