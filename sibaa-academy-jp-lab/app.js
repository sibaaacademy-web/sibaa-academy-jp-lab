// Sibaa Academy | 日本語ラボ — Logic & State (100% LocalStorage, No Audio)
(function () {
  const STORAGE_KEY = "sibaa_jp_lab_v1";

  const todayStr = () => new Date().toISOString().slice(0, 10);

  const defaultState = {
    theme: "light",
    dailyTarget: 20,
    dailyDate: todayStr(),
    dailyDone: 0,
    masteredKana: [],
    masteredN5Kanji: [],
    masteredN5Kotoba: [],
    masteredN5Bunpou: [],
    masteredN4Kanji: [],
    masteredN4Kotoba: [],
    masteredN4Bunpou: [],
    quizHistory: []
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      const parsed = JSON.parse(raw);
      if (parsed.dailyDate !== todayStr()) {
        parsed.dailyDate = todayStr();
        parsed.dailyDone = 0;
      }
      return { ...defaultState, ...parsed };
    } catch {
      return { ...defaultState };
    }
  }

  let state = loadState();
  let view = "home"; // home | huruf | n5 | n4 | search | quiz | progress
  let subTab = "seion"; // varies per view
  let levelMode = "kanji"; // kanji | kotoba | bunpou | flashcard
  let flashIdx = 0;
  let flashFlipped = false;
  let flashPool = "kotoba";
  let quizState = null;

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function bumpDaily(n = 1) {
    if (state.dailyDate !== todayStr()) {
      state.dailyDate = todayStr();
      state.dailyDone = 0;
    }
    state.dailyDone += n;
    saveState();
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.innerHTML = state.theme === "dark"
        ? `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>`
        : `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    }
  }

  function calcLevelProgress(lvl) {
    const data = lvl === "n5" ? window.N5_DATA : window.N4_DATA;
    const total = data.kanji.length + data.kotoba.length + data.bunpou.length;
    const done = lvl === "n5"
      ? state.masteredN5Kanji.length + state.masteredN5Kotoba.length + state.masteredN5Bunpou.length
      : state.masteredN4Kanji.length + state.masteredN4Kotoba.length + state.masteredN4Bunpou.length;
    return total ? Math.round((done / total) * 100) : 0;
  }

  function calcKanaProgress() {
    const total = window.KANA_DATA.hiragana.seion.length + window.KANA_DATA.katakana.seion.length;
    const done = state.masteredKana.length;
    return total ? Math.min(100, Math.round((done / total) * 100)) : 0;
  }

  function setNavActive() {
    const map = { home: "home", huruf: "home", n5: "home", n4: "home", search: "search", quiz: "quiz", progress: "progress" };
    document.querySelectorAll(".nav-item").forEach(el => {
      el.classList.toggle("active", el.dataset.nav === map[view]);
    });
  }

  function render() {
    applyTheme();
    setNavActive();
    const root = document.getElementById("appMain");
    if (view === "home") root.innerHTML = renderHome();
    else if (view === "huruf") root.innerHTML = renderHuruf();
    else if (view === "n5" || view === "n4") root.innerHTML = renderLevel(view);
    else if (view === "search") root.innerHTML = renderSearch();
    else if (view === "quiz") root.innerHTML = renderQuiz();
    else if (view === "progress") root.innerHTML = renderProgress();
    bindViewEvents();
  }

  function renderHome() {
    const n5 = window.N5_DATA;
    const n4 = window.N4_DATA;
    const n5Pct = calcLevelProgress("n5");
    const n4Pct = calcLevelProgress("n4");
    const dailyPct = Math.min(100, Math.round((state.dailyDone / state.dailyTarget) * 100));

    return `
      <section class="hero">
        <div>
          <h1>Mau belajar apa hari ini?</h1>
          <p>Bunpou, kanji, dan kotoba bahasa Jepang dengan arti bahasa Indonesia. Pilih level untuk mulai.</p>
        </div>
        <div class="hero-badge jp">学</div>
      </section>

      <section class="card target-card">
        <div class="target-head">
          <span class="target-title">Target hari ini</span>
          <span class="target-count">${state.dailyDone} dari ${state.dailyTarget}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${dailyPct}%"></div>
        </div>
        <div class="target-foot">
          <span>Kartu dan soal yang dikerjakan</span>
          <button class="link-btn" id="btnEditTarget">Ubah target</button>
        </div>
      </section>

      <section class="card card-interactive huruf-card" data-go="huruf">
        <div>
          <span class="pill">Baru mulai</span>
          <h2>Huruf</h2>
          <p>Hiragana, katakana, dakuon, &amp; latihan menulis</p>
        </div>
        <div class="huruf-glyph jp">あア</div>
      </section>

      <section class="level-grid">
        <div class="card card-interactive level-card level-card-n5" data-go="n5">
          <span class="pill">Dasar</span>
          <h2>N5</h2>
          <ul class="level-stats">
            <li><span>📖</span> ${n5.bunpou.length} bunpou</li>
            <li><span>漢</span> ${n5.kanji.length} kanji</li>
            <li><span>💬</span> ${n5.kotoba.length} kotoba</li>
          </ul>
          <div class="progress-track"><div class="progress-fill" style="width:${n5Pct}%"></div></div>
          <div class="level-mastery">Penguasaan ${n5Pct}%</div>
        </div>

        <div class="card card-interactive level-card level-card-n4" data-go="n4">
          <span class="pill">Dasar lanjutan</span>
          <h2>N4</h2>
          <ul class="level-stats">
            <li><span>📖</span> ${n4.bunpou.length} bunpou</li>
            <li><span>漢</span> ${n4.kanji.length} kanji</li>
            <li><span>💬</span> ${n4.kotoba.length} kotoba</li>
          </ul>
          <div class="progress-track"><div class="progress-fill" style="width:${n4Pct}%"></div></div>
          <div class="level-mastery">Penguasaan ${n4Pct}%</div>
        </div>
      </section>

      <div class="info-strip">
        <span><strong>Sibaa Academy</strong> • Akses gratis, progres tersimpan otomatis di browser kamu.</span>
      </div>
    `;
  }

  function renderHuruf() {
    const tabs = [
      { id: "h_seion", label: "Hiragana" },
      { id: "h_dakuon", label: "H. Dakuon" },
      { id: "h_handakuon", label: "H. Handakuon" },
      { id: "h_youon", label: "H. Youon" },
      { id: "k_seion", label: "Katakana" },
      { id: "k_dakuon", label: "K. Dakuon" },
      { id: "k_handakuon", label: "K. Handakuon" },
      { id: "k_youon", label: "K. Youon" },
      { id: "special", label: "Aturan Khusus" }
    ];
    if (!tabs.some(t => t.id === subTab)) subTab = "h_seion";

    let body = "";
    if (subTab === "special") {
      body = `<div class="list-stack">` + window.KANA_DATA.special.map(s => `
        <div class="card">
          <div class="jp" style="font-size:22px;font-weight:700;color:var(--sage-dark);margin-bottom:4px;">${s.ch}</div>
          <div style="font-weight:700;margin-bottom:4px;">${s.title}</div>
          <div style="font-size:13.5px;color:var(--text-muted);margin-bottom:6px;">${s.desc}</div>
          <div class="jp" style="font-size:13px;background:var(--sage-soft);padding:8px 12px;border-radius:10px;">${s.ex}</div>
        </div>
      `).join("") + `</div>`;
    } else {
      const [sys, grp] = subTab.split("_");
      const list = window.KANA_DATA[sys === "h" ? "hiragana" : "katakana"][grp];
      body = `
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Ketuk huruf untuk membuka <strong>kanvas latihan menulis &amp; urutan coretan</strong>.</p>
        <div class="kana-grid">
          ${list.map(item => `
            <div class="kana-tile ${state.masteredKana.includes(item.ch) ? "mastered" : ""}"
                 data-write="${item.ch}" data-ro="${item.ro}" data-strokes="${item.strokes || ""}" data-hint="${item.hint || "Tulis huruf gabungan secara berurutan"}">
              <div class="ch jp">${item.ch}</div>
              <div class="ro">${item.ro}</div>
            </div>
          `).join("")}
        </div>
      `;
    }

    return `
      <div class="sub-header">
        <button class="icon-btn" data-go="home" title="Kembali">←</button>
        <div>
          <h2>Huruf Jepang</h2>
          <div style="font-size:12.5px;color:var(--text-muted);">Hiragana, Katakana, Dakuon &amp; Urutan Tulis</div>
        </div>
      </div>
      <div class="tabs">
        ${tabs.map(t => `<button class="tab-btn ${subTab === t.id ? "active" : ""}" data-subtab="${t.id}">${t.label}</button>`).join("")}
      </div>
      ${body}
    `;
  }

  function renderLevel(lvl) {
    const data = lvl === "n5" ? window.N5_DATA : window.N4_DATA;
    const isN5 = lvl === "n5";
    const mKanji = isN5 ? state.masteredN5Kanji : state.masteredN4Kanji;
    const mKotoba = isN5 ? state.masteredN5Kotoba : state.masteredN4Kotoba;
    const mBunpou = isN5 ? state.masteredN5Bunpou : state.masteredN4Bunpou;

    let body = "";
    if (levelMode === "kanji") {
      body = `
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Ketuk kanji untuk melihat Onyomi, Kunyomi, contoh kata, &amp; latihan menulis.</p>
        <div class="kanji-grid">
          ${data.kanji.map(k => `
            <div class="kanji-tile ${mKanji.includes(k.ch) ? "mastered" : ""}"
                 data-kanji-idx="${data.kanji.indexOf(k)}" data-lvl="${lvl}">
              <div class="ch jp">${k.ch}</div>
              <div class="mean">${k.mean}</div>
              <div class="sub">${k.strokes} coretan</div>
            </div>
          `).join("")}
        </div>
      `;
    } else if (levelMode === "kotoba") {
      body = `
        <div class="list-stack">
          ${data.kotoba.map((w, i) => {
            const done = mKotoba.includes(w.k);
            return `
              <div class="item-row ${done ? "mastered" : ""}">
                <div class="item-main">
                  <div class="item-jp jp">${w.k} ${w.kj !== "-" ? `<span style="font-size:14px;color:var(--text-muted);font-weight:500;">(${w.kj})</span>` : ""}</div>
                  <div class="item-meta">${w.ro} • ${w.cat}</div>
                  <div class="item-meaning">${w.m}</div>
                </div>
                <button class="check-btn ${done ? "done" : ""}" data-toggle-kotoba="${w.k}" data-lvl="${lvl}">
                  ${done ? "Hapal ✓" : "Tandai"}
                </button>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (levelMode === "bunpou") {
      body = `
        <div class="list-stack">
          ${data.bunpou.map(b => {
            const done = mBunpou.includes(b.p);
            return `
              <div class="item-row ${done ? "mastered" : ""}" style="flex-direction:column;align-items:stretch;">
                <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
                  <div>
                    <div class="item-jp jp" style="color:var(--sage-dark);">${b.p}</div>
                    <div class="item-meaning" style="margin-top:2px;">${b.m}</div>
                  </div>
                  <button class="check-btn ${done ? "done" : ""}" data-toggle-bunpou="${b.p}" data-lvl="${lvl}">
                    ${done ? "Paham ✓" : "Tandai"}
                  </button>
                </div>
                <div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:var(--surface-soft);border:1px solid var(--border);font-size:13.5px;">
                  <div class="jp" style="font-weight:600;">${b.ex}</div>
                  <div style="color:var(--text-muted);font-size:12.5px;margin-top:2px;">${b.tr}</div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else if (levelMode === "flashcard") {
      const pool = flashPool === "kanji" ? data.kanji : data.kotoba;
      const item = pool[flashIdx % pool.length];
      const front = flashPool === "kanji" ? item.ch : item.k;
      const frontSub = flashPool === "kanji" ? `${item.strokes} coretan` : item.kj !== "-" ? item.kj : item.cat;
      const backMain = flashPool === "kanji" ? item.mean : item.m;
      const backSub = flashPool === "kanji" ? `On: ${item.on} • Kun: ${item.kun}<br>${item.ex}` : `${item.ro} (${item.cat})`;

      body = `
        <div class="tabs" style="margin-bottom:8px;">
          <button class="tab-btn ${flashPool === "kotoba" ? "active" : ""}" data-fpool="kotoba">Kotoba (${data.kotoba.length})</button>
          <button class="tab-btn ${flashPool === "kanji" ? "active" : ""}" data-fpool="kanji">Kanji (${data.kanji.length})</button>
        </div>
        <div style="text-align:center;font-size:12.5px;color:var(--text-muted);margin-bottom:4px;">
          Kartu ${(flashIdx % pool.length) + 1} dari ${pool.length}
        </div>
        <div class="flashcard-wrap">
          <div class="flashcard ${flashFlipped ? "flipped" : ""}" id="flashCard">
            <div class="fc-face">
              <div class="fc-big jp">${front}</div>
              <div style="font-size:14px;color:var(--text-muted);margin-top:6px;">${frontSub}</div>
              <div class="fc-hint">Ketuk kartu untuk membalik</div>
            </div>
            <div class="fc-face fc-back">
              <div style="font-size:24px;font-weight:800;margin-bottom:8px;">${backMain}</div>
              <div style="font-size:14px;color:var(--text-muted);">${backSub}</div>
              <div class="fc-hint">Ketuk lagi untuk kembali</div>
            </div>
          </div>
        </div>
        <div class="btn-row" style="justify-content:center;">
          <button class="btn btn-outline" id="fcPrev">← Sebelumnya</button>
          <button class="btn btn-primary" id="fcMaster" data-lvl="${lvl}" data-key="${front}">Hapal ✓</button>
          <button class="btn btn-outline" id="fcNext">Berikutnya →</button>
        </div>
      `;
    }

    return `
      <div class="sub-header">
        <button class="icon-btn" data-go="home" title="Kembali">←</button>
        <div>
          <h2>JLPT ${lvl.toUpperCase()}</h2>
          <div style="font-size:12.5px;color:var(--text-muted);">Penguasaan saat ini: ${calcLevelProgress(lvl)}%</div>
        </div>
      </div>
      <div class="tabs">
        <button class="tab-btn ${levelMode === "kanji" ? "active" : ""}" data-lmode="kanji">Kanji (${data.kanji.length})</button>
        <button class="tab-btn ${levelMode === "kotoba" ? "active" : ""}" data-lmode="kotoba">Kotoba (${data.kotoba.length})</button>
        <button class="tab-btn ${levelMode === "bunpou" ? "active" : ""}" data-lmode="bunpou">Bunpou (${data.bunpou.length})</button>
        <button class="tab-btn ${levelMode === "flashcard" ? "active" : ""}" data-lmode="flashcard">Flashcard</button>
      </div>
      ${body}
    `;
  }

  function renderSearch() {
    return `
      <div class="sub-header">
        <h2>Cari Materi</h2>
      </div>
      <input type="text" id="searchInput" class="search-input" placeholder="Cari kanji, kotoba, arti Indonesia, atau bunpou..." autofocus />
      <div id="searchResults" class="list-stack">
        <div class="card" style="text-align:center;color:var(--text-muted);font-size:14px;">
          Ketik kata kunci seperti <strong>makan</strong>, <strong>学校</strong>, <strong>tabemasu</strong>, atau <strong>N4</strong>.
        </div>
      </div>
    `;
  }

  function renderQuiz() {
    if (!quizState) {
      return `
        <div class="sub-header">
          <h2>Simulasi Ujian</h2>
        </div>
        <div class="card">
          <h3 style="font-size:18px;font-weight:800;margin-bottom:6px;">Latihan Soal Dinamis JLPT</h3>
          <p style="font-size:13.5px;color:var(--text-muted);margin-bottom:16px;">
            Soal diacak otomatis dari bank data Kana, Kanji, Kotoba, dan Bunpou dengan ribuan kombinasi pertanyaan unik.
          </p>
          <div style="margin-bottom:14px;">
            <label style="font-size:12.5px;font-weight:700;display:block;margin-bottom:6px;">Pilih Level</label>
            <div class="btn-row">
              <button class="btn btn-outline quiz-lvl" data-qlvl="n5">N5 Dasar</button>
              <button class="btn btn-outline quiz-lvl" data-qlvl="n4">N4 Lanjutan</button>
              <button class="btn btn-primary quiz-lvl" data-qlvl="all">Campuran N5 &amp; N4</button>
            </div>
          </div>
          <div>
            <label style="font-size:12.5px;font-weight:700;display:block;margin-bottom:6px;">Jumlah Soal</label>
            <div class="btn-row">
              <button class="btn btn-outline quiz-start" data-count="10">10 Soal</button>
              <button class="btn btn-outline quiz-start" data-count="20">20 Soal</button>
              <button class="btn btn-outline quiz-start" data-count="30">30 Soal</button>
            </div>
          </div>
        </div>
      `;
    }

    if (quizState.finished) {
      const pct = Math.round((quizState.score / quizState.total) * 100);
      return `
        <div class="sub-header"><h2>Hasil Simulasi</h2></div>
        <div class="card" style="text-align:center;">
          <div style="font-size:48px;font-weight:800;color:var(--sage-dark);">${pct}%</div>
          <div style="font-size:16px;font-weight:700;margin-bottom:6px;">Skor kamu: ${quizState.score} / ${quizState.total} benar</div>
          <p style="font-size:13.5px;color:var(--text-muted);margin-bottom:20px;">
            ${pct >= 80 ? "Mantap! Pemahamanmu sudah sangat solid." : pct >= 60 ? "Bagus! Sedikit latihan lagi supaya makin lancar." : "Jangan menyerah! Ulangi flashcard dan coba lagi."}
          </p>
          <div class="btn-row" style="justify-content:center;">
            <button class="btn btn-primary" id="quizRestart">Ujian Lagi</button>
            <button class="btn btn-outline" data-go="home">Ke Beranda</button>
          </div>
        </div>
      `;
    }

    const q = quizState.questions[quizState.idx];
    return `
      <div class="sub-header" style="justify-content:space-between;">
        <span style="font-weight:700;font-size:14px;">Soal ${quizState.idx + 1} / ${quizState.total}</span>
        <button class="link-btn" id="quizQuit">Akhiri</button>
      </div>
      <div class="progress-track" style="margin-bottom:16px;">
        <div class="progress-fill" style="width:${Math.round((quizState.idx / quizState.total) * 100)}%"></div>
      </div>
      <div class="card">
        <span class="pill">${q.tag}</span>
        <div class="quiz-q jp">${q.prompt}</div>
        <div class="quiz-sub">${q.sub}</div>
        <div class="quiz-options">
          ${q.options.map((opt, idx) => {
            let cls = "";
            if (quizState.answered !== null) {
              if (opt === q.answer) cls = "correct";
              else if (idx === quizState.answered) cls = "wrong";
            }
            return `<button class="quiz-opt ${cls}" data-qopt="${idx}" ${quizState.answered !== null ? "disabled" : ""}>${opt}</button>`;
          }).join("")}
        </div>
        ${quizState.answered !== null ? `
          <div style="margin-top:16px;text-align:right;">
            <button class="btn btn-primary" id="quizNext">${quizState.idx + 1 === quizState.total ? "Lihat Hasil" : "Soal Berikutnya →"}</button>
          </div>
        ` : ""}
      </div>
    `;
  }

  function renderProgress() {
    const n5Pct = calcLevelProgress("n5");
    const n4Pct = calcLevelProgress("n4");
    const kanaPct = calcKanaProgress();
    const totalHistory = state.quizHistory.slice(-8).reverse();

    return `
      <div class="sub-header">
        <h2>Progres Belajar</h2>
      </div>
      <div class="stat-grid">
        <div class="stat-box"><div class="num">${kanaPct}%</div><div class="lbl">Huruf</div></div>
        <div class="stat-box"><div class="num">${n5Pct}%</div><div class="lbl">JLPT N5</div></div>
        <div class="stat-box"><div class="num">${n4Pct}%</div><div class="lbl">JLPT N4</div></div>
      </div>
      <div class="card" style="margin-bottom:14px;">
        <div class="target-head">
          <span class="target-title">Target Harian</span>
          <span class="target-count">${state.dailyDone} / ${state.dailyTarget}</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${Math.min(100, Math.round((state.dailyDone / state.dailyTarget) * 100))}%"></div>
        </div>
      </div>
      <div class="card" style="margin-bottom:16px;">
        <h3 style="font-size:15px;font-weight:700;margin-bottom:10px;">Riwayat Simulasi Ujian</h3>
        ${totalHistory.length ? totalHistory.map(h => `
          <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid var(--border);font-size:13.5px;">
            <span><strong>${h.level.toUpperCase()}</strong> • ${h.date}</span>
            <span style="font-weight:700;color:var(--sage-dark);">${h.score}/${h.total} (${Math.round(h.score/h.total*100)}%)</span>
          </div>
        `).join("") : `<div style="font-size:13px;color:var(--text-muted);">Belum ada riwayat ujian. Yuk coba menu Kuis!</div>`}
      </div>
      <button class="btn btn-danger" id="btnResetProgress" style="width:100%;">Reset Semua Progres Lokal</button>
    `;
  }

  // Generate Dynamic Questions
  let selectedQuizLevel = "all";
  function generateQuiz(level, count) {
    const pool = [];
    const addFrom = (lvl, data) => {
      data.kanji.forEach(k => pool.push({ tag: `Kanji ${lvl}`, prompt: k.ch, sub: "Apa arti dari kanji ini?", answer: k.mean, type: "mean", all: data.kanji.map(x => x.mean) }));
      data.kotoba.forEach(w => pool.push({ tag: `Kotoba ${lvl}`, prompt: w.k, sub: `(${w.ro}) — Apa artinya?`, answer: w.m, type: "mean", all: data.kotoba.map(x => x.m) }));
      data.bunpou.forEach(b => pool.push({ tag: `Bunpou ${lvl}`, prompt: b.p, sub: "Apa makna pola tata bahasa ini?", answer: b.m, type: "mean", all: data.bunpou.map(x => x.m) }));
    };
    if (level === "n5" || level === "all") addFrom("N5", window.N5_DATA);
    if (level === "n4" || level === "all") addFrom("N4", window.N4_DATA);

    const shuffled = pool.sort(() => Math.random() - 0.5).slice(0, count);
    const questions = shuffled.map(item => {
      const distractors = [...new Set(item.all.filter(x => x !== item.answer))].sort(() => Math.random() - 0.5).slice(0, 3);
      const options = [item.answer, ...distractors].sort(() => Math.random() - 0.5);
      return { tag: item.tag, prompt: item.prompt, sub: item.sub, answer: item.answer, options };
    });

    quizState = { level, total: questions.length, idx: 0, score: 0, answered: null, finished: false, questions };
    render();
  }

  // Writing Canvas Modal
  function openWriteModal({ char, title, sub, hint, onMark }) {
    const wrap = document.createElement("div");
    wrap.className = "modal-backdrop";
    wrap.innerHTML = `
      <div class="modal-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <h3 style="font-size:18px;font-weight:800;">Latihan Tulis: <span class="jp">${char}</span></h3>
          <button class="icon-btn" id="mClose" style="width:32px;height:32px;">✕</button>
        </div>
        <div style="font-size:13.5px;color:var(--text-muted);">${title}</div>
        ${sub ? `<div style="font-size:12.5px;color:var(--sage-dark);font-weight:600;margin-top:2px;">${sub}</div>` : ""}
        <div class="canvas-box">
          <div class="canvas-ghost jp">${char.split(" ")[0]}</div>
          <canvas id="writeCanvas" width="240" height="240"></canvas>
        </div>
        <div style="font-size:12.5px;background:var(--sage-soft);padding:10px 12px;border-radius:12px;margin-bottom:14px;color:var(--text);">
          <strong>Urutan / Tips:</strong> ${hint}
        </div>
        <div class="btn-row" style="justify-content:space-between;">
          <button class="btn btn-outline" id="mClear">Hapus Kanvas</button>
          <button class="btn btn-primary" id="mMaster">Tandai Hapal ✓</button>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    const canvas = wrap.querySelector("#writeCanvas");
    const ctx = canvas.getContext("2d");
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--text").trim() || "#1E2920";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    let drawing = false;
    const getPos = e => {
      const rect = canvas.getBoundingClientRect();
      const t = e.touches ? e.touches[0] : e;
      return { x: (t.clientX - rect.left) * (canvas.width / rect.width), y: (t.clientY - rect.top) * (canvas.height / rect.height) };
    };
    const start = e => { e.preventDefault(); drawing = true; const p = getPos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
    const move = e => { if (!drawing) return; e.preventDefault(); const p = getPos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
    const stop = () => { drawing = false; };

    canvas.addEventListener("mousedown", start);
    canvas.addEventListener("mousemove", move);
    window.addEventListener("mouseup", stop);
    canvas.addEventListener("touchstart", start, { passive: false });
    canvas.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", stop);

    wrap.querySelector("#mClear").onclick = () => ctx.clearRect(0, 0, canvas.width, canvas.height);
    wrap.querySelector("#mClose").onclick = () => wrap.remove();
    wrap.querySelector("#mMaster").onclick = () => {
      onMark();
      bumpDaily(1);
      wrap.remove();
      render();
    };
    wrap.addEventListener("click", e => { if (e.target === wrap) wrap.remove(); });
  }

  function bindViewEvents() {
    document.querySelectorAll("[data-go]").forEach(el => {
      el.onclick = () => {
        view = el.dataset.go;
        if (view === "n5" || view === "n4") { levelMode = "kanji"; flashIdx = 0; flashFlipped = false; }
        window.scrollTo({ top: 0, behavior: "smooth" });
        render();
      };
    });

    const editTarget = document.getElementById("btnEditTarget");
    if (editTarget) {
      editTarget.onclick = () => {
        const val = prompt("Masukkan target harian baru (contoh: 10, 20, 30, 50):", state.dailyTarget);
        const num = parseInt(val, 10);
        if (!isNaN(num) && num > 0 && num <= 500) {
          state.dailyTarget = num;
          saveState();
          render();
        }
      };
    }

    document.querySelectorAll("[data-subtab]").forEach(el => {
      el.onclick = () => { subTab = el.dataset.subtab; render(); };
    });

    document.querySelectorAll("[data-lmode]").forEach(el => {
      el.onclick = () => { levelMode = el.dataset.lmode; flashIdx = 0; flashFlipped = false; render(); };
    });

    document.querySelectorAll("[data-fpool]").forEach(el => {
      el.onclick = () => { flashPool = el.dataset.fpool; flashIdx = 0; flashFlipped = false; render(); };
    });

    document.querySelectorAll("[data-write]").forEach(el => {
      el.onclick = () => {
        const ch = el.dataset.write;
        openWriteModal({
          char: ch,
          title: `Bacaan: ${el.dataset.ro}`,
          sub: el.dataset.strokes ? `Jumlah coretan: ${el.dataset.strokes}` : "",
          hint: el.dataset.hint,
          onMark: () => {
            if (!state.masteredKana.includes(ch)) state.masteredKana.push(ch);
            saveState();
          }
        });
      };
    });

    document.querySelectorAll("[data-kanji-idx]").forEach(el => {
      el.onclick = () => {
        const lvl = el.dataset.lvl;
        const data = lvl === "n5" ? window.N5_DATA : window.N4_DATA;
        const k = data.kanji[parseInt(el.dataset.kanjiIdx, 10)];
        openWriteModal({
          char: k.ch,
          title: `${k.mean} • ${k.strokes} coretan`,
          sub: `On: ${k.on} | Kun: ${k.kun} • Contoh: ${k.ex}`,
          hint: k.hint,
          onMark: () => {
            const arr = lvl === "n5" ? state.masteredN5Kanji : state.masteredN4Kanji;
            if (!arr.includes(k.ch)) arr.push(k.ch);
            saveState();
          }
        });
      };
    });

    document.querySelectorAll("[data-toggle-kotoba]").forEach(el => {
      el.onclick = () => {
        const key = el.dataset.toggleKotoba;
        const arr = el.dataset.lvl === "n5" ? state.masteredN5Kotoba : state.masteredN4Kotoba;
        const idx = arr.indexOf(key);
        if (idx >= 0) arr.splice(idx, 1);
        else { arr.push(key); bumpDaily(1); }
        saveState();
        render();
      };
    });

    document.querySelectorAll("[data-toggle-bunpou]").forEach(el => {
      el.onclick = () => {
        const key = el.dataset.toggleBunpou;
        const arr = el.dataset.lvl === "n5" ? state.masteredN5Bunpou : state.masteredN4Bunpou;
        const idx = arr.indexOf(key);
        if (idx >= 0) arr.splice(idx, 1);
        else { arr.push(key); bumpDaily(1); }
        saveState();
        render();
      };
    });

    const fc = document.getElementById("flashCard");
    if (fc) fc.onclick = () => { flashFlipped = !flashFlipped; fc.classList.toggle("flipped", flashFlipped); };
    const fcPrev = document.getElementById("fcPrev");
    if (fcPrev) fcPrev.onclick = () => { flashIdx = Math.max(0, flashIdx - 1); flashFlipped = false; render(); };
    const fcNext = document.getElementById("fcNext");
    if (fcNext) fcNext.onclick = () => { flashIdx++; flashFlipped = false; bumpDaily(1); render(); };
    const fcMaster = document.getElementById("fcMaster");
    if (fcMaster) fcMaster.onclick = () => {
      const lvl = fcMaster.dataset.lvl;
      const key = fcMaster.dataset.key;
      const arr = flashPool === "kanji"
        ? (lvl === "n5" ? state.masteredN5Kanji : state.masteredN4Kanji)
        : (lvl === "n5" ? state.masteredN5Kotoba : state.masteredN4Kotoba);
      if (!arr.includes(key)) arr.push(key);
      flashIdx++; flashFlipped = false; bumpDaily(1); saveState(); render();
    };

    // Search
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
      searchInput.oninput = () => {
        const q = searchInput.value.trim().toLowerCase();
        const box = document.getElementById("searchResults");
        if (!q) {
          box.innerHTML = `<div class="card" style="text-align:center;color:var(--text-muted);font-size:14px;">Ketik kata kunci untuk mencari kanji, kotoba, atau bunpou.</div>`;
          return;
        }
        const hits = [];
        ["N5", "N4"].forEach(lvl => {
          const d = lvl === "N5" ? window.N5_DATA : window.N4_DATA;
          d.kanji.forEach(k => {
            if (k.ch.includes(q) || k.mean.toLowerCase().includes(q) || k.on.toLowerCase().includes(q) || k.kun.toLowerCase().includes(q)) {
              hits.push({ tag: `Kanji ${lvl}`, jp: k.ch, meta: `On: ${k.on} • Kun: ${k.kun}`, m: k.mean });
            }
          });
          d.kotoba.forEach(w => {
            if (w.k.includes(q) || w.kj.includes(q) || w.ro.toLowerCase().includes(q) || w.m.toLowerCase().includes(q)) {
              hits.push({ tag: `Kotoba ${lvl}`, jp: `${w.k} ${w.kj !== "-" ? `(${w.kj})` : ""}`, meta: w.ro, m: w.m });
            }
          });
          d.bunpou.forEach(b => {
            if (b.p.includes(q) || b.m.toLowerCase().includes(q) || b.ex.includes(q)) {
              hits.push({ tag: `Bunpou ${lvl}`, jp: b.p, meta: b.ex, m: b.m });
            }
          });
        });
        box.innerHTML = hits.length
          ? hits.slice(0, 40).map(h => `
              <div class="item-row">
                <div class="item-main">
                  <span class="pill" style="margin-bottom:4px;">${h.tag}</span>
                  <div class="item-jp jp">${h.jp}</div>
                  <div class="item-meta">${h.meta}</div>
                  <div class="item-meaning">${h.m}</div>
                </div>
              </div>
            `).join("")
          : `<div class="card" style="text-align:center;color:var(--text-muted);">Tidak ditemukan hasil untuk "<strong>${q}</strong>".</div>`;
      };
    }

    // Quiz
    document.querySelectorAll(".quiz-lvl").forEach(btn => {
      btn.onclick = () => {
        selectedQuizLevel = btn.dataset.qlvl;
        document.querySelectorAll(".quiz-lvl").forEach(b => {
          b.classList.toggle("btn-primary", b === btn);
          b.classList.toggle("btn-outline", b !== btn);
        });
      };
    });
    document.querySelectorAll(".quiz-start").forEach(btn => {
      btn.onclick = () => generateQuiz(selectedQuizLevel, parseInt(btn.dataset.count, 10));
    });
    document.querySelectorAll("[data-qopt]").forEach(btn => {
      btn.onclick = () => {
        if (quizState.answered !== null) return;
        const idx = parseInt(btn.dataset.qopt, 10);
        const q = quizState.questions[quizState.idx];
        quizState.answered = idx;
        if (q.options[idx] === q.answer) quizState.score++;
        bumpDaily(1);
        render();
      };
    });
    const qNext = document.getElementById("quizNext");
    if (qNext) qNext.onclick = () => {
      if (quizState.idx + 1 >= quizState.total) {
        quizState.finished = true;
        state.quizHistory.push({ level: quizState.level, score: quizState.score, total: quizState.total, date: todayStr() });
        saveState();
      } else {
        quizState.idx++;
        quizState.answered = null;
      }
      render();
    };
    const qQuit = document.getElementById("quizQuit");
    if (qQuit) qQuit.onclick = () => { quizState = null; render(); };
    const qRestart = document.getElementById("quizRestart");
    if (qRestart) qRestart.onclick = () => { quizState = null; render(); };

    // Reset
    const btnReset = document.getElementById("btnResetProgress");
    if (btnReset) btnReset.onclick = () => {
      if (confirm("Yakin ingin menghapus semua progres belajar di browser ini?")) {
        state = { ...defaultState, theme: state.theme };
        saveState();
        render();
      }
    };
  }

  // Global bindings
  document.getElementById("themeToggle").onclick = () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    saveState();
    applyTheme();
  };
  document.getElementById("brandHome").onclick = () => {
    view = "home";
    window.scrollTo({ top: 0, behavior: "smooth" });
    render();
  };
  document.querySelectorAll(".nav-item").forEach(el => {
    el.onclick = () => {
      view = el.dataset.nav;
      if (view === "quiz") quizState = null;
      window.scrollTo({ top: 0, behavior: "smooth" });
      render();
    };
  });

  render();
})();
