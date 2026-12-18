// ===== Utilidades =====
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

$("#year").textContent = new Date().getFullYear();

// ===== Tema claro / escuro =====
const themeBtn = $("#themeToggle");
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

// ===== Mini painel do projeto Finanças (valores fictícios) =====
(function finPanel() {
    const chart = $("#finChart");
    const cats = $("#finCats");
    if (!chart || !cats) return;
    const brl = (v) => "R$ " + v.toLocaleString("pt-BR");

    const months = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
    const expenses = [6820, 7150, 6480, 7930, 7210, 6890, 8640, 7020, 6750, 7380, 7090, 9120];
    const scale = 10000;
    const avg = Math.round(expenses.reduce((a, b) => a + b, 0) / expenses.length);

    chart.setAttribute("aria-label", `Despesas mensais fictícias de jan a dez, média de ${brl(avg)}, dezembro em ${brl(expenses[11])}`);
    chart.innerHTML =
        expenses.map((v, i) => `<div class="fin-bar${i === 11 ? " last" : ""}" data-tip="${months[i]} · ${brl(v)}">` +
            `<i style="--h:${(v / scale) * 100}%;--d:${i * 40}ms"></i>` +
            `${i % 2 ? `<small>${months[i]}</small>` : ""}</div>`).join("") +
        `<div class="fin-avg" style="bottom:calc(18px + (100% - 18px) * ${avg / scale})"><span>média ${brl(avg)}</span></div>` +
        `<div class="fin-tip"></div>`;

    const tip = $(".fin-tip", chart);
    $$(".fin-bar", chart).forEach((bar) => {
        bar.addEventListener("pointerenter", () => {
            tip.textContent = bar.dataset.tip;
            tip.style.left = bar.offsetLeft + bar.offsetWidth / 2 + "px";
            tip.classList.add("show");
        });
        bar.addEventListener("pointerleave", () => tip.classList.remove("show"));
    });

    const categories = [["Moradia", 2850], ["Mercado", 1640], ["Presentes", 1380], ["Restaurantes", 1120], ["Transporte", 860], ["Outros", 1270]];
    const top = Math.max(...categories.map((c) => c[1]));
    cats.innerHTML = categories.map(([name, v], i) =>
        `<div class="fin-cat"><span>${name}</span><div class="track"><div class="fill" style="--w:${(v / top) * 100}%;--d:${300 + i * 60}ms"></div></div><b>${brl(v)}</b></div>`
    ).join("");
})();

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
