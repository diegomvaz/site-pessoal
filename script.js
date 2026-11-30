// ===== Utilidades =====
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fmt = (n, d = 2) => n.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });

$("#year").textContent = new Date().getFullYear();

// ===== Tema claro / escuro =====
const themeBtn = $("#themeToggle");
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
function applyThemeLabel() {
    const dark = document.documentElement.dataset.theme !== "light";
    themeBtn.setAttribute("aria-label", dark ? "Ativar modo claro" : "Ativar modo escuro");
    themeBtn.title = dark ? "Modo claro" : "Modo escuro";
}
themeBtn.addEventListener("click", () => {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("theme", next); } catch (e) {}
    applyThemeLabel();
    window.dispatchEvent(new Event("themechange"));
});
applyThemeLabel();

// ===== Nav: scroll, progresso, seção ativa, menu mobile =====
const nav = $("#nav");
const progress = $("#progress");
const links = $$(".nav-links a[href^='#']");

window.addEventListener("scroll", () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 30);
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (y / max) * 100 + "%";
}, { passive: true });

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        if (e.isIntersecting) {
            links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
        }
    });
}, { rootMargin: "-45% 0px -50% 0px" });
$$("section[id]").forEach((s) => sectionObserver.observe(s));

const menuBtn = $("#menuBtn");
const navLinks = $("#navLinks");
const navOverlay = $("#navOverlay");
function setMenu(open) {
    menuBtn.classList.toggle("open", open);
    navLinks.classList.toggle("open", open);
    navOverlay.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", open);
    menuBtn.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
}
menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navOverlay.addEventListener("click", () => setMenu(false));
links.forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
window.addEventListener("resize", () => innerWidth > 720 && setMenu(false));

// ===== Efeito de digitação =====
const roles = [
    "Coordenador de Dados",
    "Economista (UERJ)",
    "Desenvolvedor Full Stack",
    "Python · Azure · IA",
    "Analista de Mercado Financeiro",
];
const typed = $("#typed");
let ri = 0, ci = 0, deleting = false;
function typeLoop() {
    const word = roles[ri];
    typed.textContent = word.slice(0, ci);
    if (!deleting && ci === word.length) {
        deleting = true;
        return setTimeout(typeLoop, 1600);
    }
    if (deleting && ci === 0) {
        deleting = false;
        ri = (ri + 1) % roles.length;
    }
    ci += deleting ? -1 : 1;
    setTimeout(typeLoop, deleting ? 35 : 70);
}
if (reduceMotion) typed.textContent = roles[0]; else typeLoop();

// ===== Ticker de competências (estilo cotação) =====
const tickerItems = [
    ["PYTHON", "fastapi"], ["AZURE", "cloud"], ["IA", "automação"], ["DOCKER", "containers"],
    ["CI/CD", "deploy"], ["SQL", "dados"], ["LINUX", "infra"], ["RENDA FIXA", "precificação"],
    ["RISCO", "VaR"], ["REACT", "front-end"],
];
const tickerHTML = tickerItems.map(([k, v]) => `<span class="ticker-item"><b>${k}</b><span class="up">▲ ${v}</span></span>`).join("");
$("#tickerTrack").innerHTML = tickerHTML + tickerHTML;

// ===== Reveal ao rolar =====
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        if (e.isIntersecting) {
            e.target.classList.add("visible");
            revealObserver.unobserve(e.target);
        }
    });
}, { threshold: 0.12 });
$$(".reveal").forEach((el, i) => {
    el.style.transitionDelay = (i % 3) * 80 + "ms";
    revealObserver.observe(el);
});

// ===== Contadores animados =====
const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const target = +el.dataset.count;
        const start = performance.now();
        const dur = 1400;
        (function tick(now) {
            const p = Math.min((now - start) / dur, 1);
            el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(tick);
        })(start);
        counterObserver.unobserve(el);
    });
}, { threshold: 0.6 });
$$("[data-count]").forEach((el) => counterObserver.observe(el));

// ===== Brilho que segue o mouse nos cards =====
document.addEventListener("pointermove", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", e.clientX - r.left + "px");
    card.style.setProperty("--my", e.clientY - r.top + "px");
});

// ===== Gráfico animado do hero (passeio aleatório estilo cotação) =====
(function heroChart() {
    const canvas = $("#heroChart");
    const ctx = canvas.getContext("2d");
    let w, h, dpr, points = [];
    const STEP = 6;

    function resize() {
        dpr = window.devicePixelRatio || 1;
        w = canvas.clientWidth; h = canvas.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = Math.ceil(w / STEP) + 2;
        points = [];
        let v = h * 0.6;
        for (let i = 0; i < n; i++) { v = nextValue(v); points.push(v); }
    }
    function nextValue(v) {
        // leve tendência de alta, com reversão à média para ficar na tela
        const drift = -0.15;
        const pull = (h * 0.55 - v) * 0.01;
        return v + drift + pull + (Math.random() - 0.5) * 14;
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);

        // linha
        ctx.beginPath();
        points.forEach((y, i) => (i ? ctx.lineTo(i * STEP, y) : ctx.moveTo(0, y)));
        const lineGrad = ctx.createLinearGradient(0, 0, w, 0);
        lineGrad.addColorStop(0, "rgba(59,130,246,0)");
        lineGrad.addColorStop(0.4, "rgba(59,130,246,.8)");
        lineGrad.addColorStop(1, "rgba(34,211,166,1)");
        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = 2;
        ctx.stroke();

        // área
        ctx.lineTo((points.length - 1) * STEP, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        const areaGrad = ctx.createLinearGradient(0, h * 0.3, 0, h);
        areaGrad.addColorStop(0, "rgba(34,211,166,.18)");
        areaGrad.addColorStop(1, "rgba(34,211,166,0)");
        ctx.fillStyle = areaGrad;
        ctx.fill();

        // ponto final pulsante
        const lx = (points.length - 1) * STEP, ly = points[points.length - 1];
        const pr = 4 + Math.sin(performance.now() / 300) * 2;
        ctx.beginPath(); ctx.arc(Math.min(lx, w - 8), ly, pr + 6, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(34,211,166,.15)"; ctx.fill();
        ctx.beginPath(); ctx.arc(Math.min(lx, w - 8), ly, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#22d3a6"; ctx.fill();
    }

    let last = 0;
    function loop(t) {
        if (t - last > 70) {
            points.shift();
            points.push(nextValue(points[points.length - 1]));
            last = t;
        }
        draw();
        requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener("resize", resize);
    if (reduceMotion) draw(); else requestAnimationFrame(loop);
})();

// ===== RendaFixa Lab: precificação de título prefixado com cupom =====
(function bondLab() {
    const iYield = $("#iYield"), iCoupon = $("#iCoupon"), iYears = $("#iYears");
    const canvas = $("#bondChart");
    const ctx = canvas.getContext("2d");
    const FACE = 1000;

    function price(y, c, n) {
        let pv = 0;
        for (let t = 1; t <= n; t++) pv += (c * FACE) / Math.pow(1 + y, t);
        return pv + FACE / Math.pow(1 + y, n);
    }
    function macaulay(y, c, n) {
        let w = 0;
        for (let t = 1; t <= n; t++) {
            const cf = c * FACE + (t === n ? FACE : 0);
            w += (t * cf) / Math.pow(1 + y, t);
        }
        return w / price(y, c, n);
    }

    // animação suave do PU exibido
    let shownPU = null;

    function update() {
        const y = +iYield.value / 100, c = +iCoupon.value / 100, n = +iYears.value;
        $("#oYield").textContent = fmt(y * 100) + "%";
        $("#oCoupon").textContent = fmt(c * 100) + "%";
        $("#oYears").textContent = n + (n === 1 ? " ano" : " anos");

        const pu = price(y, c, n);
        const mac = macaulay(y, c, n);
        animatePU(pu);
        $("#rMac").textContent = fmt(mac) + " a";
        $("#rMod").textContent = fmt(mac / (1 + y));
        drawChart(y, c, n);
    }

    function animatePU(target) {
        const from = shownPU ?? target;
        const start = performance.now();
        (function step(now) {
            const p = Math.min((now - start) / 300, 1);
            shownPU = from + (target - from) * p;
            $("#rPU").textContent = fmt(shownPU);
            if (p < 1) requestAnimationFrame(step);
        })(start);
    }

    function drawChart(y, c, n) {
        const dpr = window.devicePixelRatio || 1;
        const W = canvas.clientWidth, H = canvas.clientHeight;
        canvas.width = W * dpr; canvas.height = H * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);

        const pad = { l: 44, r: 12, t: 12, b: 26 };
        const yMin = 0.01, yMax = 0.25;
        const pts = [];
        for (let r = yMin; r <= yMax + 1e-9; r += 0.0025) pts.push([r, price(r, c, n)]);
        const pMax = Math.max(...pts.map((p) => p[1]));
        const pMin = Math.min(...pts.map((p) => p[1]));
        const X = (r) => pad.l + ((r - yMin) / (yMax - yMin)) * (W - pad.l - pad.r);
        const Y = (p) => pad.t + (1 - (p - pMin) / (pMax - pMin || 1)) * (H - pad.t - pad.b);

        // grade e eixos
        ctx.font = "10px JetBrains Mono, monospace";
        const cMuted = cssVar("--muted"), cBorder = cssVar("--border"), cAccent = cssVar("--accent"), cText = cssVar("--text");
        ctx.fillStyle = cMuted;
        ctx.strokeStyle = cBorder;
        ctx.lineWidth = 1;
        for (let i = 0; i <= 4; i++) {
            const p = pMin + ((pMax - pMin) * i) / 4;
            const yy = Y(p);
            ctx.beginPath(); ctx.moveTo(pad.l, yy); ctx.lineTo(W - pad.r, yy); ctx.stroke();
            ctx.textAlign = "right";
            ctx.fillText(Math.round(p), pad.l - 6, yy + 3);
        }
        ctx.textAlign = "center";
        [0.05, 0.10, 0.15, 0.20, 0.25].forEach((r) => ctx.fillText(Math.round(r * 100) + "%", X(r), H - 8));

        // linha do par (PU = 1000)
        if (FACE > pMin && FACE < pMax) {
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = "rgba(59,130,246,.5)";
            ctx.beginPath(); ctx.moveTo(pad.l, Y(FACE)); ctx.lineTo(W - pad.r, Y(FACE)); ctx.stroke();
            ctx.setLineDash([]);
        }

        // curva
        ctx.beginPath();
        pts.forEach(([r, p], i) => (i ? ctx.lineTo(X(r), Y(p)) : ctx.moveTo(X(r), Y(p))));
        ctx.strokeStyle = cAccent;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.lineTo(X(yMax), H - pad.b); ctx.lineTo(X(yMin), H - pad.b); ctx.closePath();
        const g = ctx.createLinearGradient(0, pad.t, 0, H - pad.b);
        g.addColorStop(0, "rgba(34,211,166,.18)"); g.addColorStop(1, "rgba(34,211,166,0)");
        ctx.fillStyle = g; ctx.fill();

        // ponto atual
        const cx = X(y), cy = Y(price(y, c, n));
        ctx.strokeStyle = cMuted;
        ctx.setLineDash([2, 3]);
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, H - pad.b); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fillStyle = "rgba(34,211,166,.2)"; ctx.fill();
        ctx.beginPath(); ctx.arc(cx, cy, 4.5, 0, Math.PI * 2); ctx.fillStyle = cText; ctx.fill();
    }

    [iYield, iCoupon, iYears].forEach((el) => el.addEventListener("input", update));
    window.addEventListener("resize", update);
    window.addEventListener("themechange", update);
    update();
})();
