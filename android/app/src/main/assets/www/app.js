/* KavachAI app logic. No network, no trackers: everything stays on the phone. */

(function () {
  "use strict";

  /* Small polyfills for older Android WebViews (Android 6/7 devices). */
  if (!Element.prototype.replaceChildren) {
    Element.prototype.replaceChildren = function () {
      while (this.firstChild) this.removeChild(this.firstChild);
      for (var i = 0; i < arguments.length; i++) {
        var node = arguments[i];
        this.appendChild(node && node.nodeType ? node : document.createTextNode(String(node)));
      }
    };
  }
  if (!Element.prototype.append) {
    Element.prototype.append = function () {
      for (var i = 0; i < arguments.length; i++) {
        var node = arguments[i];
        this.appendChild(node && node.nodeType ? node : document.createTextNode(String(node)));
      }
    };
  }

  const $ = (id) => document.getElementById(id);
  const store = {
    get(key, fallback) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    }
  };

  let native = window.KavachNative || null;

  const state = {
    ui: store.get("kavach.ui", "en"),
    warn: store.get("kavach.warn", "en-IN"),
    theme: store.get("kavach.theme", "auto"),
    tab: "check",
    reports: store.get("kavach.reports", []),
    log: store.get("kavach.log", []),
    blocked: store.get("kavach.blocked", false),
    pauseUntil: store.get("kavach.pauseUntil", 0),
    result: null,
    speaking: false,
    sheetOpen: false
  };

  if (!UI[state.ui]) state.ui = "en";
  if (!WARNINGS[state.warn]) state.warn = "en-IN";
  // First launch (or an old install with no saved voice choice): warn in the
  // same language as the interface.
  if (!store.get("kavach.warn", "")) {
    const fromUi = state.ui === "en" ? "en-IN" : state.ui + "-IN";
    if (WARNINGS[fromUi]) state.warn = fromUi;
  }

  const t = (key) => (UI[state.ui] && UI[state.ui][key]) || UI.en[key] || key;
  const fmt = (str, n) => String(str).replace("{n}", n);

  /* Voice-specific strings, kept together so every language reads naturally. */
  const VOICE_UI = {
    en: { missing: "The {lang} voice is not installed on this phone.", setup: "Add {lang} voice", ready: "Voice ready · {lang}", test: "Test this voice" },
    hi: { missing: "इस फ़ोन में {lang} की आवाज़ इंस्टॉल नहीं है।", setup: "{lang} आवाज़ जोड़ें", ready: "आवाज़ तैयार · {lang}", test: "इस आवाज़ को जाँचें" },
    ta: { missing: "இந்த ஃபோனில் {lang} குரல் நிறுவப்படவில்லை.", setup: "{lang} குரலைச் சேர்", ready: "குரல் தயார் · {lang}", test: "இந்தக் குரலைச் சோதி" },
    te: { missing: "ఈ ఫోన్‌లో {lang} వాయిస్ ఇన్‌స్టాల్ కాలేదు.", setup: "{lang} వాయిస్ జోడించండి", ready: "వాయిస్ సిద్ధం · {lang}", test: "ఈ వాయిస్‌ను పరీక్షించండి" },
    kn: { missing: "ಈ ಫೋನ್‌ನಲ್ಲಿ {lang} ಧ್ವನಿ ಸ್ಥಾಪಿಸಿಲ್ಲ.", setup: "{lang} ಧ್ವನಿ ಸೇರಿಸಿ", ready: "ಧ್ವನಿ ಸಿದ್ಧ · {lang}", test: "ಈ ಧ್ವನಿಯನ್ನು ಪರೀಕ್ಷಿಸಿ" },
    ml: { missing: "ഈ ഫോണിൽ {lang} ശബ്ദം ഇൻസ്റ്റാൾ ചെയ്തിട്ടില്ല.", setup: "{lang} ശബ്ദം ചേർക്കുക", ready: "ശബ്ദം തയ്യാർ · {lang}", test: "ഈ ശബ്ദം പരിശോധിക്കുക" }
  };
  const tv = (key) => (VOICE_UI[state.ui] && VOICE_UI[state.ui][key]) || VOICE_UI.en[key];
  const vfmt = (key, name) => String(tv(key)).replace("{lang}", name);

  /* ---------------- theme ---------------- */

  const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => state.theme === "dark" || (state.theme === "auto" && darkQuery.matches);

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const meta = $("themeColor");
    if (meta) meta.setAttribute("content", isDark() ? "#0E1116" : "#F1F2EE");
    document.querySelectorAll(".seg-btn").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.theme === state.theme));
    });
    if (native && native.setTheme) {
      try { native.setTheme(isDark() ? "1" : "0"); } catch (e) {}
    }
  }
  darkQuery.addEventListener("change", () => { if (state.theme === "auto") applyTheme(); });

  /* ---------------- toast ---------------- */

  let toastTimer = 0;
  function toast(message) {
    const el = $("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-on"), 2600);
  }

  function buzz(ms) {
    if (native && native.vibrate) {
      try { native.vibrate(String(ms || 18)); return; } catch (e) {}
    }
    if (navigator.vibrate) navigator.vibrate(ms || 18);
  }

  /* ---------------- i18n rendering ---------------- */

  function setText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }

  function langLabel(code, list) {
    const item = list.find((l) => l.code === code);
    return item ? item.label : code;
  }

  function applyLanguage() {
    document.documentElement.lang = state.ui;
    document.querySelectorAll("[data-i]").forEach((el) => {
      setText(el, t(el.dataset.i));
    });
    document.querySelectorAll("[data-i-ph]").forEach((el) => {
      el.setAttribute("placeholder", t(el.dataset.iPh));
    });
    setText($("langLabel"), langLabel(state.ui, UI_LANGS));
    $("langBtn").setAttribute("aria-label", t("languageTitle"));

    document.querySelectorAll(".screen").forEach((s) => s.setAttribute("lang", state.ui));

    renderChips();
    renderLangSheet();
    renderReports();
    renderLog();
    renderPause();

    if (state.result) {
      const r = state.result;
      setText($("level"), t("level" + r.level.charAt(0).toUpperCase() + r.level.slice(1)));
      setText($("riskNum"), r.score);
      renderFlags(r);
      renderWarningText(r);
      setText($("familyBtnLabel"), t("alertGuardian"));
    }
  }

  function renderChips() {
    const box = $("chips");
    const labels = SCENARIO_LABELS[state.ui] || SCENARIO_LABELS.en;
    box.replaceChildren();
    labels.forEach((label, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = label;
      b.dataset.index = String(i);
      b.addEventListener("click", () => {
        $("msg").value = SCAM_TEXTS[i];
        updateCount();
        run(i);
      });
      box.appendChild(b);
    });
    updateChipState();
  }

  function updateChipState() {
    const active = state.result ? state.result.scenario : -1;
    Array.from($("chips").children).forEach((b, i) => {
      b.setAttribute("aria-pressed", String(i === active));
    });
  }

  function renderLangSheet() {
    const uiBox = $("uiLangs");
    uiBox.replaceChildren();
    UI_LANGS.forEach((l) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lang-opt";
      b.setAttribute("aria-pressed", String(l.code === state.ui));
      const name = document.createElement("span");
      name.textContent = l.label;
      const sub = document.createElement("span");
      sub.className = "native" + (l.native === l.label ? " is-same" : "");
      sub.textContent = l.native;
      b.append(name, sub);
      b.addEventListener("click", () => {
        state.ui = l.code;
        store.set("kavach.ui", l.code);
        // Warn in the same language the user just chose.
        const matchWarn = l.code === "en" ? "en-IN" : l.code + "-IN";
        if (WARNINGS[matchWarn]) {
          state.warn = matchWarn;
          store.set("kavach.warn", matchWarn);
        }
        applyLanguage();
        refreshVoiceUI();
        if (state.result) renderWarningText(state.result);
        buzz(10);
      });
      uiBox.appendChild(b);
    });

    const warnBox = $("warnLangs");
    warnBox.replaceChildren();
    WARN_LANGS.forEach((l) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "lang-opt";
      b.setAttribute("aria-pressed", String(l.code === state.warn));
      const name = document.createElement("span");
      name.textContent = l.label;
      b.appendChild(name);
      b.addEventListener("click", () => {
        state.warn = l.code;
        store.set("kavach.warn", l.code);
        renderLangSheet();
        refreshVoiceUI();
        if (state.result) renderWarningText(state.result);
        // Speak a sample immediately so the user can confirm this voice works.
        speakWarning(true);
        buzz(10);
      });
      warnBox.appendChild(b);
    });

    document.querySelectorAll(".seg-btn").forEach((b) => {
      b.onclick = () => {
        state.theme = b.dataset.theme;
        store.set("kavach.theme", state.theme);
        applyTheme();
      };
    });
  }

  /* ---------------- tabs ---------------- */

  function setTab(tab, announce) {
    state.tab = tab;
    document.querySelectorAll(".screen").forEach((s) => {
      const active = s.id === "screen-" + tab;
      s.classList.toggle("is-active", active);
      s.hidden = !active;
    });
    document.querySelectorAll(".tab").forEach((b) => {
      const active = b.dataset.tab === tab;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    window.scrollTo({ top: 0, behavior: "auto" });
    if (announce) buzz(8);
  }

  document.querySelectorAll(".tab").forEach((b) => {
    b.addEventListener("click", () => setTab(b.dataset.tab, true));
  });

  /* ---------------- analysis ---------------- */

  const RING = 2 * Math.PI * 51;

  function analyse(text) {
    const hits = [];
    let score = 0;
    RULES.forEach((rule) => {
      if (rule.re.test(text)) {
        score += rule.weight;
        hits.push(rule.id);
      }
    });
    score = Math.min(100, score);
    return {
      score: score,
      hits: hits,
      level: score >= 60 ? "high" : score >= 30 ? "mid" : "low",
      text: text
    };
  }

  function updateCount() {
    const value = $("msg").value;
    const el = $("charCount");
    el.textContent = value.length + " / 4000";
    el.classList.toggle("is-warn", value.length > 3500);
  }

  function animateScore(target) {
    const scoreEl = $("score");
    const riskEl = $("riskNum");
    const ring = $("ringFill");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    ring.style.strokeDashoffset = String(RING);
    if (reduce) {
      scoreEl.textContent = String(target);
      riskEl.textContent = String(target);
      ring.style.strokeDashoffset = String(RING * (1 - target / 100));
      return;
    }
    const start = performance.now();
    const duration = 760;
    function frame(now) {
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      const value = Math.round(target * eased);
      scoreEl.textContent = String(value);
      riskEl.textContent = String(value);
      ring.style.strokeDashoffset = String(RING * (1 - (target * eased) / 100));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  function renderFlags(result) {
    const box = $("flags");
    box.replaceChildren();
    const dict = FLAGS[state.ui] || FLAGS.en;
    if (!result.hits.length) {
      const li = document.createElement("li");
      li.className = "none";
      li.textContent = t("noFlags");
      box.appendChild(li);
      return;
    }
    result.hits.forEach((id) => {
      const li = document.createElement("li");
      const dot = document.createElement("span");
      dot.className = "flag-dot";
      dot.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = dict[id] || FLAGS.en[id] || id;
      li.append(dot, label);
      box.appendChild(li);
    });
  }

  function warningFor(level) {
    const pack = WARNINGS[state.warn] || WARNINGS["en-IN"];
    return pack[level];
  }

  function renderWarningText(result) {
    setText($("voiceText"), warningFor(result.level));
  }

  function run(scenario) {
    const text = $("msg").value.trim();
    if (!text) {
      toast(t("toastEmpty"));
      $("msg").focus();
      return;
    }
    const result = analyse(text);
    result.scenario = typeof scenario === "number" ? scenario : -1;
    state.result = result;

    const box = $("result");
    box.hidden = false;
    box.setAttribute("data-level", result.level);

    const levelKey = "level" + result.level.charAt(0).toUpperCase() + result.level.slice(1);
    setText($("level"), t(levelKey));
    setText($("riskNum"), result.score);
    setText($("risk"), t("risk"));
    animateScore(result.score);
    renderWarningText(result);
    renderFlags(result);
    updateChipState();

    $("familyBtn").hidden = result.level !== "high";
    $("familyBtn").setAttribute("aria-label", t("alertGuardian") + " — Ramesh");
    setText($("familyBtnLabel"), t("alertGuardian"));

    buzz(result.level === "high" ? 60 : 12);

    setTimeout(() => {
      box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);

    if (result.level === "high") addLog("logCheckedHigh");
    speakWarning();
  }

  /* ---------------- voice ---------------- */

  let utterance = null;
  let speakWatchdog = 0;

  function setVoiceStatus(message) {
    setText($("voiceStatus"), message);
  }

  let voiceHintedFor = "";

  function nativeVoiceState(code) {
    if (!native || !native.voiceState) return "";
    try { return String(native.voiceState(code)); } catch (e) { return ""; }
  }

  /* Reflects whether the selected warning language has a real device voice. */
  function refreshVoiceUI(announce) {
    const name = langLabel(state.warn, WARN_LANGS);
    const st = nativeVoiceState(state.warn);
    const missing = st === "0";
    const ready = st === "1";

    const note = $("voiceNote");
    const noteText = $("voiceNoteText");
    if (note && noteText) {
      note.hidden = false;
      noteText.textContent = missing
        ? vfmt("missing", name)
        : ready
          ? vfmt("ready", name)
          : "";
      noteText.hidden = !missing && !ready;
    }

    const fixLabel = vfmt("setup", name);
    ["voiceFixBtn", "sheetVoiceFix"].forEach((id) => {
      const b = $(id);
      if (!b) return;
      b.hidden = !missing;
      b.textContent = fixLabel;
    });

    const test = $("voiceTestBtn");
    if (test) {
      test.hidden = missing;
      test.textContent = tv("test");
    }

    if (missing) {
      setVoiceStatus(vfmt("missing", name));
      if (announce && voiceHintedFor !== state.warn) {
        voiceHintedFor = state.warn;
        toast(vfmt("missing", name));
      }
    } else if (ready && state.result && !state.speaking) {
      setVoiceStatus(name);
    }
    return { missing: missing, ready: ready };
  }

  function markSpeaking(on) {
    state.speaking = on;
    setText($("speakLabel"), on ? t("stopWarning") : t("hearWarning"));
    const btn = $("speakBtn");
    btn.classList.toggle("is-on", on);
  }

  function stopSpeech() {
    clearTimeout(speakWatchdog);
    try { if (native && native.stopSpeak) native.stopSpeak(); } catch (e) {}
    try { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); } catch (e) {}
    markSpeaking(false);
  }

  const langName = () => langLabel(state.warn, WARN_LANGS);

  function nativeSpeak(text) {
    if (!native || !native.speak) return false;
    let ok = "0";
    try { ok = String(native.speak(text, state.warn, "0.9")); } catch (e) { return false; }
    return ok === "1";
  }

  function nativePlayWarning(lang, level) {
    if (!native || !native.playWarning) return false;
    try { return String(native.playWarning(lang, level)) === "1"; } catch (e) { return false; }
  }

  function speakWarning(userInitiated) {
    if (!state.result && !userInitiated) return;
    stopSpeech();
    const level = state.result ? state.result.level : "low";
    const text = warningFor(level);
    const check = refreshVoiceUI(userInitiated);
    if (check.missing) return;

    // 1. Bundled recording inside the APK — always available, no downloads.
    if (nativePlayWarning(state.warn, level)) {
      state.speakingStarted = false;
      markSpeaking(true);
      setVoiceStatus(langName());
      clearTimeout(speakWatchdog);
      speakWatchdog = setTimeout(() => {
        if (!state.speakingStarted && state.speaking) {
          markSpeaking(false);
          refreshVoiceUI(true);
        }
      }, 5000);
      return;
    }

    // 2. Device TTS, for any language without a bundled recording.
    if (nativeSpeak(text)) {
      state.speakingStarted = false;
      markSpeaking(true);
      setVoiceStatus(langName());
      clearTimeout(speakWatchdog);
      speakWatchdog = setTimeout(() => {
        if (!state.speakingStarted && state.speaking) {
          markSpeaking(false);
          if (nativeVoiceState(state.warn) === "0") {
            refreshVoiceUI(true);
          } else {
            setVoiceStatus(t("toastInstallTts"));
          }
        }
      }, 3200);
      return;
    }
    webSpeak(text, userInitiated);
  }

  function webSpeak(text, userInitiated) {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      setVoiceStatus(t("toastInstallTts"));
      return;
    }
    const start = () => {
      const voices = window.speechSynthesis.getVoices() || [];
      const code = state.warn;
      const short = code.slice(0, 2);
      const voice =
        voices.find((v) => v.lang.replace("_", "-") === code) ||
        voices.find((v) => v.lang.replace("_", "-").toLowerCase().startsWith(short));

      if (!voice) {
        setVoiceStatus(t("toastVoiceUnavailable") + " " + t("toastInstallTts"));
        return;
      }
      utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = voice;
      utterance.lang = voice.lang;
      utterance.rate = 0.92;
      utterance.onstart = () => { state.speakingStarted = true; markSpeaking(true); };
      utterance.onend = () => { markSpeaking(false); setVoiceStatus(langName()); };
      utterance.onerror = () => {
        markSpeaking(false);
        setVoiceStatus(t("toastInstallTts"));
      };
      try {
        window.speechSynthesis.cancel();
        setTimeout(() => window.speechSynthesis.speak(utterance), 120);
      } catch (e) {
        setVoiceStatus(t("toastInstallTts"));
      }
    };

    if (window.speechSynthesis.getVoices().length) start();
    else {
      let done = false;
      window.speechSynthesis.onvoiceschanged = () => {
        if (done) return;
        done = true;
        start();
      };
      setTimeout(() => {
        if (done) return;
        done = true;
        start();
      }, 900);
    }
  }

  /* ---------------- family ---------------- */

  function addLog(key) {
    state.log.unshift({ k: key, at: Date.now() });
    state.log = state.log.slice(0, 12);
    store.set("kavach.log", state.log);
    renderLog();
  }

  function relTime(at) {
    const mins = Math.floor((Date.now() - at) / 60000);
    if (mins < 1) return t("timeNow");
    if (mins < 60) return fmt(t("timeMin"), mins);
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return fmt(t("timeHr"), hrs);
    return fmt(t("timeDay"), Math.floor(hrs / 24));
  }

  function renderLog() {
    const box = $("log");
    if (!box) return;
    box.replaceChildren();
    if (!state.log.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = t("noActions");
      box.appendChild(li);
      return;
    }
    state.log.forEach((entry) => {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.textContent = t(entry.k);
      const time = document.createElement("time");
      time.textContent = relTime(entry.at);
      li.append(span, time);
      box.appendChild(li);
    });
  }

  function refreshLogTimes() {
    document.querySelectorAll("#log time").forEach((node, i) => {
      if (state.log[i]) node.textContent = relTime(state.log[i].at);
    });
  }

  function callGuardian() {
    const number = "+919876543210";
    if (native && native.call) {
      try { native.call(number); markCalled(); return; } catch (e) {}
    }
    window.location.href = "tel:" + number;
    markCalled();
  }

  function markCalled() {
    addLog("logCalled");
    buzz(20);
  }

  function blockNumber() {
    if (state.blocked) { toast(t("toastBlocked")); return; }
    state.blocked = true;
    store.set("kavach.blocked", true);
    $("blockBtn").disabled = true;
    addLog("logBlocked");
    toast(t("toastBlocked"));
    buzz(24);
  }

  const PAUSE_MS = 30 * 60 * 1000;

  function renderPause() {
    const active = state.pauseUntil > Date.now();
    $("pauseCard").hidden = !active;
    $("pauseBtn").disabled = active;
    if (active) tickPause();
    if (state.blocked) $("blockBtn").disabled = true;
  }

  function pausePayments() {
    state.pauseUntil = Date.now() + PAUSE_MS;
    store.set("kavach.pauseUntil", state.pauseUntil);
    addLog("logPaused");
    renderPause();
    toast(t("toastPaused"));
    buzz(30);
  }

  function resumePayments() {
    state.pauseUntil = 0;
    store.set("kavach.pauseUntil", 0);
    addLog("logResumed");
    renderPause();
    toast(t("toastResumed"));
    buzz(12);
  }

  function tickPause() {
    if (!state.pauseUntil) return;
    const left = state.pauseUntil - Date.now();
    if (left <= 0) {
      state.pauseUntil = 0;
      store.set("kavach.pauseUntil", 0);
      renderPause();
      return;
    }
    const mins = Math.floor(left / 60000);
    const secs = Math.floor((left % 60000) / 1000);
    setText($("pauseTimer"), String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0"));
  }

  /* ---------------- radar ---------------- */

  const BASE_COUNT = 12847;
  const SEED_TIME = Date.now();
  const SEED_REPORTS = [
    { rule: "otp", mins: 4 },
    { rule: "upi", mins: 11 },
    { rule: "parcel", mins: 26 },
    { rule: "authority", mins: 47 }
  ];
  const REPORT_NAMES = {
    otp: 0, identity: 0, link: 0, money: 0, remote: 0, urgent: 0,
    upi: 1, mistake: 1, parcel: 2, authority: 3
  };

  function renderReports() {
    const box = $("reports");
    if (!box) return;
    box.replaceChildren();
    const labels = SCENARIO_LABELS[state.ui] || SCENARIO_LABELS.en;
    const seeds = SEED_REPORTS.map((s) => ({ rule: s.rule, at: SEED_TIME - s.mins * 60000 }));
    const items = state.reports.concat(seeds).slice(0, 6);
    items.forEach((item) => {
      const li = document.createElement("li");
      const badge = document.createElement("span");
      badge.className = "report-badge";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = { otp: "🔑", upi: "₹", parcel: "📦", authority: "🛡️", link: "🔗", money: "🎁" }[item.rule] || "!";

      const body = document.createElement("span");
      body.className = "report-body";
      const name = document.createElement("span");
      name.className = "report-name";
      const idx = REPORT_NAMES[item.rule];
      name.textContent = idx === undefined ? t("reportOther") : labels[idx];
      const meta = document.createElement("span");
      meta.className = "report-meta";
      meta.textContent = relTime(item.at);
      body.append(name, meta);

      li.append(badge, body);
      box.appendChild(li);
    });
  }

  function reportScam() {
    if (!state.result) {
      setTab("check", false);
      toast(t("toastEmpty"));
      setTimeout(() => $("msg").focus(), 120);
      return;
    }
    const rule = state.result.hits[0] || "other";
    state.reports.unshift({ rule: rule, at: Date.now() });
    state.reports = state.reports.slice(0, 10);
    store.set("kavach.reports", state.reports);
    renderReports();
    animateCounter(BASE_COUNT + state.reports.length);
    addLog("logReported");
    toast(t("toastReported"));
    buzz(24);
  }

  function animateCounter(target) {
    const el = $("radarCount");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { el.textContent = target.toLocaleString("en-IN"); return; }
    const from = parseInt(el.textContent.replace(/[^\d]/g, ""), 10) || 0;
    const start = performance.now();
    function frame(now) {
      const p = Math.min(1, Math.max(0, (now - start) / 600));
      const v = Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString("en-IN");
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  /* ---------------- sheet ---------------- */

  let lastFocus = null;

  function openSheet() {
    lastFocus = document.activeElement;
    state.sheetOpen = true;
    renderLangSheet();
    refreshVoiceUI();
    const scrim = $("scrim");
    const sheet = $("langSheet");
    scrim.hidden = false;
    sheet.hidden = false;
    requestAnimationFrame(() => {
      scrim.classList.add("is-open");
      sheet.classList.add("is-open");
    });
    document.body.style.overflow = "hidden";
    setTimeout(() => $("sheetClose").focus(), 80);
    buzz(8);
  }

  function closeSheet() {
    state.sheetOpen = false;
    const scrim = $("scrim");
    const sheet = $("langSheet");
    scrim.classList.remove("is-open");
    sheet.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => {
      if (!state.sheetOpen) {
        scrim.hidden = true;
        sheet.hidden = true;
      }
    }, 320);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------------- wiring ---------------- */

  $("checkBtn").addEventListener("click", () => run());
  $("speakBtn").addEventListener("click", () => {
    if (state.speaking) stopSpeech();
    else speakWarning(true);
  });

  function fixVoice() {
    if (native && native.installVoiceData) {
      try { native.installVoiceData(); return; } catch (e) {}
    }
    if (native && native.openTtsSettings) {
      try { native.openTtsSettings(); return; } catch (e) {}
    }
    toast(t("toastInstallTts"));
  }
  ["voiceFixBtn", "sheetVoiceFix"].forEach((id) => {
    const b = $(id);
    if (b) b.addEventListener("click", fixVoice);
  });
  const voiceTest = $("voiceTestBtn");
  if (voiceTest) voiceTest.addEventListener("click", () => speakWarning(true));
  $("familyBtn").addEventListener("click", () => {
    addLog("logAlerted");
    toast(t("toastAlerted"));
    buzz(26);
    setTab("family", false);
  });

  $("pasteBtn").addEventListener("click", async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (!text) { toast(t("toastEmpty")); return; }
      $("msg").value = text;
      updateCount();
      toast(t("toastPasted"));
      buzz(10);
    } catch (e) {
      toast(t("toastPasteBlocked"));
      $("msg").focus();
    }
  });

  $("clearBtn").addEventListener("click", () => {
    $("msg").value = "";
    updateCount();
    $("result").hidden = true;
    state.result = null;
    renderChips();
    stopSpeech();
    $("msg").focus();
  });

  $("msg").addEventListener("input", updateCount);

  $("callBtn").addEventListener("click", callGuardian);
  $("blockBtn").addEventListener("click", blockNumber);
  $("pauseBtn").addEventListener("click", () => {
    if (state.pauseUntil > Date.now()) return;
    pausePayments();
  });
  $("resumeBtn").addEventListener("click", resumePayments);
  $("reportBtn").addEventListener("click", reportScam);

  $("langBtn").addEventListener("click", openSheet);
  $("sheetClose").addEventListener("click", closeSheet);
  $("scrim").addEventListener("click", closeSheet);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.sheetOpen) closeSheet();
  });

  window.addEventListener("scroll", () => {
    document.body.classList.toggle("is-scrolled", window.scrollY > 4);
  }, { passive: true });

  document.querySelectorAll('a[href^="http"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      if (native && native.open) {
        e.preventDefault();
        try { native.open(a.href); } catch (err) {}
      }
    });
  });

  window.__handleBack = function () {
    if (state.sheetOpen) { closeSheet(); return true; }
    if (state.tab !== "check") { setTab("check", false); return true; }
    return false;
  };

  window.__speechStarted = function () {
    state.speakingStarted = true;
    clearTimeout(speakWatchdog);
    markSpeaking(true);
  };

  window.__speechEnded = function () {
    clearTimeout(speakWatchdog);
    markSpeaking(false);
    if (state.result) setVoiceStatus(langName());
  };

  // The TTS engine finished starting: re-check the selected language and
  // nudge the user once if its voice data is missing.
  window.__ttsReady = function () {
    refreshVoiceUI(true);
  };

  /* ---------------- boot ---------------- */

  function renderAllCounts() {
    animateCounter(BASE_COUNT + state.reports.length);
  }

  applyTheme();
  applyLanguage();
  updateCount();
  renderPause();
  renderAllCounts();
  refreshVoiceUI();
  // The TTS engine can start after the page. Re-check a couple of times so the
  // "voice missing" prompt appears even on slow budget phones.
  setTimeout(() => refreshVoiceUI(true), 1500);
  setTimeout(() => refreshVoiceUI(), 4500);

  /* QA hooks for screenshot builds: ?theme=dark&tab=family&demo=0&sheet=1 */
  try {
    const params = new URLSearchParams(window.location.search);

    // Preview the "voice not installed" path without a phone.
    if (!native && params.has("mockvoice")) {
      const mode = params.get("mockvoice");
      const speakFx = () => {
        window.__mockPlays = (window.__mockPlays || 0) + 1;
        setTimeout(() => {
          if (window.__speechStarted) window.__speechStarted();
          setTimeout(() => { if (window.__speechEnded) window.__speechEnded(); }, 1400);
        }, 220);
        return "1";
      };
      native = {
        voiceState: () => (mode === "ready" ? "1" : "0"),
        playWarning: () => (mode === "ready" ? speakFx() : "0"),
        speak: () => (mode === "ready" ? speakFx() : "0"),
        stopSpeak: () => {},
        installVoiceData: () => {},
        openTtsSettings: () => {},
        vibrate: () => {}
      };
      refreshVoiceUI();
    }
    if (params.has("theme")) {
      const th = params.get("theme");
      if (["auto", "light", "dark"].includes(th)) {
        state.theme = th;
        applyTheme();
      }
    }
    if (params.has("lang")) {
      const l = params.get("lang");
      const w = params.get("warn");
      if (UI[l]) state.ui = l;
      if (w && WARNINGS[w]) state.warn = w;
      else if (WARNINGS[state.ui + "-IN"]) state.warn = state.ui + "-IN";
      applyLanguage();
    }
    if (params.get("sheet") === "1") openSheet();
    if (params.has("tab") && ["check", "family", "radar"].includes(params.get("tab"))) {
      setTab(params.get("tab"), false);
    }
    if (params.has("demo")) {
      const i = Math.max(0, Math.min(SCAM_TEXTS.length - 1, Number(params.get("demo")) || 0));
      $("msg").value = SCAM_TEXTS[i];
      updateCount();
      run(i);
    }
  } catch (e) {}

  setInterval(tickPause, 1000);
  setInterval(refreshLogTimes, 30000);
  setInterval(renderReports, 60000);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state.speaking) stopSpeech();
  });
})();
