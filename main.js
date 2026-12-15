/* Portfolio interactions. Vanilla JS, no dependencies. */
(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  $("#year").textContent = new Date().getFullYear();

  /* ---------- 1. Particle network background ---------- */
  const canvas = $("#network");
  const ctx = canvas.getContext("2d");
  let W, H, points = [];
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    W = canvas.width = window.innerWidth * devicePixelRatio;
    H = canvas.height = window.innerHeight * devicePixelRatio;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    const count = Math.min(90, Math.floor((window.innerWidth * window.innerHeight) / 16000));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.35 * devicePixelRatio, vy: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
    }));
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const max = 140 * devicePixelRatio;
    for (const p of points) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
      if (dm < 160 * devicePixelRatio) { p.x += (p.x - mouse.x) * 0.01; p.y += (p.y - mouse.y) * 0.01; }
    }
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const a = points[i], b = points[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < max) {
          const t = 1 - d / max;
          ctx.strokeStyle = `rgba(${Math.round(0 + 124 * t)}, ${Math.round(229 - 137 * t)}, 255, ${t * 0.35})`;
          ctx.lineWidth = devicePixelRatio * 0.8;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }
    ctx.fillStyle = "rgba(180, 200, 255, 0.7)";
    for (const p of points) { ctx.beginPath(); ctx.arc(p.x, p.y, 1.4 * devicePixelRatio, 0, Math.PI * 2); ctx.fill(); }
    if (!reduceMotion) requestAnimationFrame(draw);
  }
  resize(); draw();
  window.addEventListener("resize", resize);

  const glow = $(".cursor-glow");
  window.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX * devicePixelRatio; mouse.y = e.clientY * devicePixelRatio;
    glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px";
  });

  /* ---------- 2. Terminal intro ---------- */
  const term = $("#terminal");
  const script = [
    ["cmd", "whoami"],
    ["out", '<span class="v">puneet anurag pidaparthy</span> <span class="m">· software engineer</span>'],
    ["cmd", "cat focus.txt"],
    ["out", 'backend · full-stack · <span class="k">fintech</span> · compliance tooling'],
    ["cmd", "ls ./experience"],
    ["out", '<span class="c">jpmorganchase/</span>  <span class="c">dell/</span>  <span class="c">cognizant/</span>'],
    ["cmd", "stack --top"],
    ["out", "python  java  typescript  fastapi  spring-boot\nreact  postgresql  kafka  redis  aws  k8s"],
    ["cmd", "git log --oneline -3 caseflow"],
    ["out", '<span class="v">72c46aa</span> docs: architecture + screenshots\n<span class="v">0de8699</span> ci: tests on real postgres + docker\n<span class="v">eb0f861</span> feat: audited workflow state machine'],
    ["cmd", "status"],
    ["out", '<span class="p">●</span> open to SDE / backend / full-stack roles · US'],
  ];
  const promptHtml = '<span class="p">➜</span> <span class="c">~</span> ';

  async function typeTerminal() {
    let html = "";
    for (const [kind, text] of script) {
      if (kind === "cmd") {
        html += promptHtml;
        for (const ch of text) {
          html += ch;
          term.innerHTML = html + '<span class="caret"></span>';
          await sleep(reduceMotion ? 0 : 38 + Math.random() * 40);
        }
        html += "\n";
        await sleep(reduceMotion ? 0 : 220);
      } else {
        html += text + "\n\n";
        term.innerHTML = html + '<span class="caret"></span>';
        await sleep(reduceMotion ? 0 : 380);
      }
    }
    term.innerHTML = html + promptHtml + '<span class="caret"></span>';
  }
  typeTerminal();

  /* ---------- 3. Rotating headline ---------- */
  const phrases = [
    "that move money safely.",
    "analysts trust every day.",
    "that pass the audit.",
    "that scale past 100K tx/day.",
  ];
  const rot = $("#rotator");
  (async function rotate() {
    if (reduceMotion) return;
    let i = 0;
    await sleep(3500);
    while (true) {
      const cur = phrases[i % phrases.length], next = phrases[(i + 1) % phrases.length];
      for (let k = cur.length; k >= 0; k--) { rot.textContent = cur.slice(0, k); await sleep(22); }
      await sleep(200);
      for (let k = 0; k <= next.length; k++) { rot.textContent = next.slice(0, k); await sleep(45); }
      await sleep(2600);
      i++;
    }
  })();

  /* ---------- 4. Scroll reveal, counters, timeline progress, active nav ---------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      $$(".num", e.target).forEach(countUp);
      io.unobserve(e.target);
    }),
    { threshold: 0.15 }
  );
  $$(".reveal").forEach((el) => io.observe(el));

  function countUp(el) {
    const target = parseFloat(el.dataset.count), dec = parseInt(el.dataset.decimals || "0", 10);
    const suffix = el.dataset.suffix || "", start = performance.now(), dur = 1400;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur), eased = 1 - Math.pow(1 - t, 3);
      el.textContent = (target * eased).toFixed(dec) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const timeline = $(".timeline"), progress = $("#timelineProgress");
  const sections = $$("main section[id]");
  const navLinks = $$(".nav nav a");
  function onScroll() {
    const r = timeline.getBoundingClientRect();
    const pct = Math.min(1, Math.max(0, (window.innerHeight * 0.6 - r.top) / r.height));
    progress.style.height = pct * 100 + "%";
    let current = "";
    for (const s of sections) if (s.getBoundingClientRect().top < window.innerHeight * 0.4) current = s.id;
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- 5. Tilt + spotlight + magnetic buttons ---------- */
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    $$(".tilt").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
        el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
        el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
    $$(".magnetic").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.25}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* ---------- 6. Live CaseFlow demo: workflow + audit feed ---------- */
  const nodes = $$(".flow-node"), audit = $("#auditList");
  const events = [
    ["created", "analyst", "CF-000214"],
    ["status_changed", "analyst", "open → in_review"],
    ["note_added", "analyst", "called customer"],
    ["status_changed", "analyst", "in_review → escalated · “amount over limit”"],
    ["assigned", "reviewer", "→ riley.reviewer"],
    ["status_changed", "reviewer", "escalated → closed · “verified”"],
  ];
  const stepFor = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 2, 5: 3 };
  let ei = 0;
  function pushEvent() {
    const [action, actor, detail] = events[ei % events.length];
    if (ei % events.length === 0) audit.innerHTML = "";
    const li = document.createElement("li");
    const rid = Math.random().toString(16).slice(2, 10);
    li.innerHTML = `<b>${action}</b> ${detail} <i>· ${actor} · req ${rid}</i>`;
    audit.appendChild(li);
    while (audit.children.length > 5) audit.removeChild(audit.firstChild);
    nodes.forEach((n) => n.classList.toggle("on", Number(n.dataset.step) === stepFor[ei % events.length]));
    ei++;
  }
  pushEvent();
  setInterval(pushEvent, reduceMotion ? 4000 : 1700);

  /* ---------- 7. Stack groups ---------- */
  const stack = [
    ["Languages", ["Python*", "Java*", "TypeScript*", "JavaScript", "SQL*", "HTML/CSS"]],
    ["Backend & APIs", ["FastAPI*", "Spring Boot*", "Pydantic", "Celery", "REST", "OpenAPI", "OAuth 2.0", "RBAC"]],
    ["Frontend", ["React*", "TypeScript*", "MUI", "React Hook Form", "Recharts", "Next.js"]],
    ["Data & Messaging", ["PostgreSQL*", "Redis*", "Kafka*", "OpenSearch", "Flyway", "Amazon S3"]],
    ["Cloud & Delivery", ["AWS*", "Docker*", "Kubernetes", "Cloud Foundry", "GitLab CI", "Jenkins", "GitHub Actions"]],
    ["Quality & Ops", ["PyTest*", "JUnit", "Jest*", "SonarQube", "Checkmarx", "Splunk", "Prometheus"]],
  ];
  $("#stackGroups").innerHTML = stack
    .map(([name, items]) => `
      <div class="group">
        <h4>${name}<span>${String(items.length).padStart(2, "0")}</span></h4>
        <div class="items">${items
          .map((i) => `<span class="item ${i.endsWith("*") ? "core" : ""}">${i.replace("*", "")}</span>`)
          .join("")}</div>
      </div>`)
    .join("");

  /* ---------- 8. Toast + copy email ---------- */
  const toast = $("#toast");
  function showToast(msg) {
    toast.textContent = msg; toast.classList.add("show");
    clearTimeout(showToast.t); showToast.t = setTimeout(() => toast.classList.remove("show"), 2200);
  }
  async function copyEmail() {
    try { await navigator.clipboard.writeText("puneet.anurag@gmail.com"); showToast("📋 Email copied"); }
    catch { showToast("puneet.anurag@gmail.com"); }
  }
  $("#copyEmail").addEventListener("click", copyEmail);

  /* ---------- 9. Command palette ---------- */
  const palette = $("#palette"), input = $("#paletteInput"), list = $("#paletteList");
  const go = (hash) => () => document.querySelector(hash).scrollIntoView({ behavior: "smooth" });
  const open = (url) => () => window.open(url, "_blank", "noopener");
  const commands = [
    ["Go to About", "section", go("#about")],
    ["Go to Experience", "section", go("#work")],
    ["Go to Projects", "section", go("#projects")],
    ["Go to Stack", "section", go("#stack")],
    ["Go to Contact", "section", go("#contact")],
    ["Open résumé (PDF)", "file", open("assets/Puneet_Anurag_Pidaparthy_Resume.pdf")],
    ["Open CaseFlow on GitHub", "link", open("https://github.com/pidaparthyanurag/caseflow")],
    ["Open GitHub profile", "link", open("https://github.com/pidaparthyanurag")],
    ["Open LinkedIn", "link", open("https://www.linkedin.com/in/puneetanurag/")],
    ["Copy email address", "action", copyEmail],
    ["Send an email", "action", () => (location.href = "mailto:puneet.anurag@gmail.com")],
  ];
  let filtered = commands, sel = 0;
  function render() {
    list.innerHTML = filtered.map((c, i) => `<li class="${i === sel ? "sel" : ""}" data-i="${i}">${c[0]}<span>${c[1]}</span></li>`).join("")
      || '<li class="muted">No matching command</li>';
  }
  function openPalette() { palette.hidden = false; input.value = ""; filtered = commands; sel = 0; render(); setTimeout(() => input.focus(), 10); }
  function closePalette() { palette.hidden = true; }
  function run(i) { const c = filtered[i]; if (!c) return; closePalette(); c[2](); }

  $("#openPalette").addEventListener("click", openPalette);
  palette.addEventListener("click", (e) => { if (e.target === palette) closePalette(); });
  list.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) run(Number(li.dataset.i)); });
  input.addEventListener("input", () => {
    const q = input.value.toLowerCase().trim();
    filtered = commands.filter((c) => c[0].toLowerCase().includes(q) || c[1].includes(q));
    sel = 0; render();
  });
  document.addEventListener("keydown", (e) => {
    const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName);
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); openPalette(); return; }
    if (palette.hidden) return;
    if (e.key === "Escape") closePalette();
    else if (e.key === "ArrowDown") { sel = Math.min(filtered.length - 1, sel + 1); render(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { sel = Math.max(0, sel - 1); render(); e.preventDefault(); }
    else if (e.key === "Enter") run(sel);
  });

  console.log(
    "%c👋 Hi, fellow developer. This site is hand-written HTML, CSS and vanilla JS: github.com/pidaparthyanurag/Portfolio",
    "color:#00e5ff;font-size:13px"
  );
})();
