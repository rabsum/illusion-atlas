(function () {
  "use strict";

  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");
  const deckEl = document.getElementById("deck");
  const btnTruth = document.getElementById("btn-truth");
  const btnFull = document.getElementById("btn-full");
  const slA = document.getElementById("ctrl-a");
  const slB = document.getElementById("ctrl-b");
  const lblA = document.getElementById("ctrl-a-lbl");
  const lblB = document.getElementById("ctrl-b-lbl");
  const valA = document.getElementById("ctrl-a-val");
  const valB = document.getElementById("ctrl-b-val");

  const ILLUSIONS = [
    {
      id: "muller-lyer",
      title: "Müller-Lyer Lines",
      cat: "geometry",
      catLabel: "Geometry",
      a: { lbl: "Fin Angle (°)", min: 15, max: 75, val: 38 },
      b: { lbl: "Fin Length (px)", min: 18, max: 72, val: 48 },
      prompt: "Which horizontal line looks longer — top or bottom?",
      science: "Both shafts are strictly identical in length. Inward/outward arrow fins trigger depth-constancy heuristics (similar to room corners receding or jutting out), biasing perceived length.",
      draw(w, h, a, b, truth, _t) {
        ctx.fillStyle = "#0e131e"; ctx.fillRect(0, 0, w, h);
        const cx = w / 2, len = 290, x1 = cx - len / 2, x2 = cx + len / 2;
        const y1 = 138, y2 = 282, ang = (a * Math.PI) / 180;
        const drawFin = (x, y, dirX) => {
          ctx.beginPath();
          ctx.moveTo(x, y); ctx.lineTo(x + dirX * Math.cos(ang) * b, y - Math.sin(ang) * b);
          ctx.moveTo(x, y); ctx.lineTo(x + dirX * Math.cos(ang) * b, y + Math.sin(ang) * b);
          ctx.stroke();
        };
        ctx.strokeStyle = "#f3f6fb"; ctx.lineWidth = 5; ctx.lineCap = "round";
        // Top shaft: outward fins (<-->)
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y1); ctx.stroke();
        drawFin(x1, y1, -1); drawFin(x2, y1, 1);
        // Bottom shaft: inward fins (>--<)
        ctx.beginPath(); ctx.moveTo(x1, y2); ctx.lineTo(x2, y2); ctx.stroke();
        drawFin(x1, y2, 1); drawFin(x2, y2, -1);
        if (truth) {
          ctx.strokeStyle = "#34d399"; ctx.lineWidth = 3; ctx.setLineDash([7, 5]);
          ctx.beginPath(); ctx.moveTo(x1, 70); ctx.lineTo(x1, 350); ctx.moveTo(x2, 70); ctx.lineTo(x2, 350); ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#34d399"; ctx.font = "bold 16px Consolas, monospace"; ctx.textAlign = "center";
          ctx.fillText(`EXACTLY EQUAL: ${len} px`, cx, 48);
        }
      },
    },
    {
      id: "cafe-wall",
      title: "Café Wall",
      cat: "geometry",
      catLabel: "Geometry",
      a: { lbl: "Row Offset (%)", min: 0, max: 50, val: 25 },
      b: { lbl: "Mortar Shade", min: 0, max: 255, val: 128 },
      prompt: "The horizontal grey mortar lines look tilted — are they?",
      science: "Every row divider is perfectly horizontal and parallel. Alternating dark/light tile corners across mid-grey mortar induce local orientation signals in V1 cortex that add up into perceived wedges.",
      draw(w, h, a, b, truth) {
        ctx.fillStyle = `rgb(${b},${b},${b})`; ctx.fillRect(0, 0, w, h);
        const rows = 9, rh = h / rows, tw = 64, shift = (a / 100) * tw;
        for (let r = 0; r < rows; r++) {
          const offset = (r % 4 === 1 || r % 4 === 3) ? shift : (r % 4 === 2 ? shift * 2 : 0);
          for (let c = -2; c < Math.ceil(w / tw) + 2; c++) {
            const isDark = (c + 100) % 2 === 0;
            ctx.fillStyle = isDark ? "#111318" : "#f8fafc";
            ctx.fillRect(c * tw + offset, r * rh + 2, tw - 1, rh - 4);
          }
          if (truth) {
            ctx.strokeStyle = "#34d399"; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(0, r * rh); ctx.lineTo(w, r * rh); ctx.stroke();
          }
        }
      },
    },
    {
      id: "checker-shadow",
      title: "Checker Shadow",
      cat: "light",
      catLabel: "Light & Color",
      a: { lbl: "Shadow Strength (%)", min: 0, max: 100, val: 72 },
      b: { lbl: "Tile Contrast", min: 20, max: 90, val: 60 },
      prompt: "Compare labeled squares A and B — which is darker?",
      science: "Squares A and B share the exact same RGB luminance! Your visual system compensates for the cylinder's cast shadow, boosting B into looking 'white' even though it reflects identical light.",
      draw(w, h, a, b, truth) {
        ctx.fillStyle = "#18202c"; ctx.fillRect(0, 0, w, h);
        const size = 62, ox = (w - size * 6) / 2, oy = (h - size * 5) / 2;
        const target = 120; // identical mid-grey for both A and B
        const light = Math.min(245, target + b * 1.45);
        const dark = Math.max(25, target - b * 1.15);
        const sAlpha = a / 100;
        for (let r = 0; r < 5; r++) {
          for (let c = 0; c < 6; c++) {
            const isA = r === 1 && c === 1;
            const isB = r === 3 && c === 3;
            let shade = (r + c) % 2 === 0 ? light : dark;
            if (isA || isB) shade = target;
            else if (r >= 2 && c >= 2) shade = shade * (1 - sAlpha * 0.45);
            ctx.fillStyle = `rgb(${Math.round(shade)},${Math.round(shade)},${Math.round(shade)})`;
            ctx.fillRect(ox + c * size, oy + r * size, size, size);
            if (isA || isB) {
              ctx.fillStyle = isA ? "#38bdf8" : "#f5c15d";
              ctx.font = "bold 20px Consolas, monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
              ctx.fillText(isA ? "A" : "B", ox + (c + 0.5) * size, oy + (r + 0.5) * size);
            }
          }
        }
        // Soft cylinder shadow silhouette
        const grad = ctx.createRadialGradient(ox + 3.6 * size, oy + 3.2 * size, 25, ox + 3.6 * size, oy + 3.2 * size, 170);
        grad.addColorStop(0, `rgba(0,0,0,${0.28 * sAlpha})`);
        grad.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = grad; ctx.fillRect(ox, oy, size * 6, size * 5);

        if (truth) {
          ctx.fillStyle = `rgb(${target},${target},${target})`;
          ctx.strokeStyle = "#34d399"; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(ox + 1.2 * size, oy + 1.8 * size);
          ctx.lineTo(ox + 1.8 * size, oy + 1.8 * size);
          ctx.lineTo(ox + 3.8 * size, oy + 3.2 * size);
          ctx.lineTo(ox + 3.2 * size, oy + 3.2 * size);
          ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "#34d399"; ctx.font = "bold 15px Consolas, monospace"; ctx.textAlign = "center";
          ctx.fillText(`IDENTICAL SHADE: rgb(${target},${target},${target})`, w / 2, 30);
        }
      },
    },
    {
      id: "stepping-feet",
      title: "Stepping Feet",
      cat: "motion",
      catLabel: "Motion",
      a: { lbl: "Speed", min: 20, max: 140, val: 68 },
      b: { lbl: "Stripe Width (px)", min: 12, max: 40, val: 22 },
      prompt: "Watch the yellow and blue blocks — are they marching in turns?",
      science: "Both rectangles slide at the exact same constant horizontal speed. When a block matches the brightness of the stripe behind it, its edge contrast drops and perceived speed momentarily stalls.",
      animate: true,
      draw(w, h, a, b, truth, t) {
        ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
        if (!truth) {
          for (let x = 0; x < w; x += b * 2) {
            ctx.fillStyle = "#0b0f17"; ctx.fillRect(x, 0, b, h);
          }
        } else {
          ctx.fillStyle = "#182230"; ctx.fillRect(0, 0, w, h);
        }
        const bx = ((t * a) % (w + 90)) - 90;
        ctx.fillStyle = "#facc15"; ctx.fillRect(bx, 118, 76, 46);
        ctx.fillStyle = "#1d4ed8"; ctx.fillRect(bx, 256, 76, 46);
        if (truth) {
          ctx.strokeStyle = "#34d399"; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
          ctx.beginPath(); ctx.moveTo(bx + 38, 70); ctx.lineTo(bx + 38, 350); ctx.stroke(); ctx.setLineDash([]);
        }
      },
    },
    {
      id: "rotating-snakes",
      title: "Peripheral Drift Rings",
      cat: "motion",
      catLabel: "Motion",
      a: { lbl: "Ring Density", min: 4, max: 12, val: 8 },
      b: { lbl: "Phase Offset", min: 0, max: 100, val: 50 },
      prompt: "Scan your eyes slowly across the canvas — the static rings seem to turn!",
      science: "Nothing is moving in this image. Asymmetric luminance steps (black → dark blue → white → amber) trigger directional motion detectors in peripheral vision during tiny involuntary eye movements.",
      draw(w, h, a, b, truth) {
        ctx.fillStyle = "#2b303a"; ctx.fillRect(0, 0, w, h);
        const cols = 3, rows = 2;
        const stepX = w / cols, stepY = h / rows;
        const maxR = Math.min(stepX, stepY) * 0.42;
        const segs = 16;
        const colors = truth ? ["#64748b", "#64748b", "#94a3b8", "#94a3b8"] : ["#0a0d12", "#3b82f6", "#f8fafc", "#eab308"];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const cx = (c + 0.5) * stepX, cy = (r + 0.5) * stepY;
            const dir = (r + c) % 2 === 0 ? 1 : -1;
            for (let k = a; k >= 1; k--) {
              const rad = (k / a) * maxR;
              const phase = (k * (b / 100) * 0.55) * dir;
              for (let s = 0; s < segs; s++) {
                const a0 = phase + (s / segs) * Math.PI * 2;
                const a1 = a0 + (Math.PI * 2) / segs;
                ctx.fillStyle = colors[s % 4];
                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, rad, a0, a1); ctx.closePath(); ctx.fill();
              }
            }
          }
        }
        if (truth) {
          ctx.fillStyle = "#34d399"; ctx.font = "bold 16px Consolas, monospace"; ctx.textAlign = "center";
          ctx.fillText("100% STATIC IMAGE — ZERO ANIMATION", w / 2, 26);
        }
      },
    },
    {
      id: "lilac-chaser",
      title: "Lilac Chaser",
      cat: "light",
      catLabel: "Light & Color",
      a: { lbl: "Orbit Speed", min: 2, max: 14, val: 7 },
      b: { lbl: "Dot Count", min: 8, max: 16, val: 12 },
      prompt: "Stare steadily at the center + for 15 seconds. Spot the green ghost dot!",
      science: "A single lilac disc vanishes sequentially. Retinal cone fatigue produces a complementary green negative afterimage (Troxler fading + phi phenomenon) that appears to chase around the ring.",
      animate: true,
      draw(w, h, a, b, truth, t) {
        ctx.fillStyle = "#8a8f98"; ctx.fillRect(0, 0, w, h);
        const cx = w / 2, cy = h / 2, r = 138;
        const missing = Math.floor(t * a) % b;
        for (let i = 0; i < b; i++) {
          if (i === missing) continue;
          const ang = (i / b) * Math.PI * 2;
          const dx = cx + Math.cos(ang) * r, dy = cy + Math.sin(ang) * r;
          const g = ctx.createRadialGradient(dx, dy, 4, dx, dy, 26);
          g.addColorStop(0, truth ? "rgba(217,70,239,1)" : "rgba(217,70,239,0.92)");
          g.addColorStop(1, "rgba(217,70,239,0)");
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(dx, dy, 26, 0, Math.PI * 2); ctx.fill();
        }
        if (truth) {
          const ang = (missing / b) * Math.PI * 2;
          ctx.strokeStyle = "#111827"; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 22, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.strokeStyle = "#0b0f17"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx - 11, cy); ctx.lineTo(cx + 11, cy); ctx.moveTo(cx, cy - 11); ctx.lineTo(cx, cy + 11); ctx.stroke();
      },
    },
    {
      id: "hermann-grid",
      title: "Hermann Grid",
      cat: "light",
      catLabel: "Light & Color",
      a: { lbl: "Grid Cells", min: 4, max: 9, val: 6 },
      b: { lbl: "Gap Width (px)", min: 6, max: 22, val: 12 },
      prompt: "Notice ghostly dark smudges appearing at the white intersections — then vanish when you stare straight at one!",
      science: "Center-surround retinal ganglion cells receive stronger lateral inhibition at intersections (surrounded by more white light than edges), suppressing perceived brightness in peripheral vision.",
      draw(w, h, a, b, truth) {
        ctx.fillStyle = truth ? "#34d399" : "#f8fafc"; ctx.fillRect(0, 0, w, h);
        const pad = 24;
        const cellW = (w - pad * 2 - b * (a - 1)) / a;
        const cellH = (h - pad * 2 - b * (a - 1)) / a;
        ctx.fillStyle = "#0b0f17";
        for (let r = 0; r < a; r++) {
          for (let c = 0; c < a; c++) {
            ctx.fillRect(pad + c * (cellW + b), pad + r * (cellH + b), cellW, cellH);
          }
        }
      },
    },
    {
      id: "ebbinghaus",
      title: "Ebbinghaus Circles",
      cat: "depth",
      catLabel: "Size & Depth",
      a: { lbl: "Left Ring Size", min: 18, max: 62, val: 48 },
      b: { lbl: "Right Ring Size", min: 8, max: 32, val: 14 },
      prompt: "Which orange center circle appears larger?",
      science: "Both orange circles are identical (radius 30 px). Our brain judges object size relative to neighboring context — huge flankers shrink the target, while tiny flankers expand it.",
      draw(w, h, a, b, truth) {
        ctx.fillStyle = "#0f1520"; ctx.fillRect(0, 0, w, h);
        const cy = h / 2, coreR = 30;
        const lcx = w * 0.3, rcx = w * 0.7;
        const drawCluster = (cx, ringR, count) => {
          const dist = coreR + ringR + 18;
          ctx.fillStyle = "#64748b";
          for (let i = 0; i < count; i++) {
            const ang = (i / count) * Math.PI * 2;
            ctx.beginPath(); ctx.arc(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, ringR, 0, Math.PI * 2); ctx.fill();
          }
          ctx.fillStyle = "#fb923c";
          ctx.beginPath(); ctx.arc(cx, cy, coreR, 0, Math.PI * 2); ctx.fill();
        };
        drawCluster(lcx, a, 6);
        drawCluster(rcx, b, 8);
        if (truth) {
          ctx.strokeStyle = "#34d399"; ctx.lineWidth = 3; ctx.setLineDash([7, 5]);
          ctx.beginPath();
          ctx.moveTo(lcx, cy - coreR); ctx.lineTo(rcx, cy - coreR);
          ctx.moveTo(lcx, cy + coreR); ctx.lineTo(rcx, cy + coreR);
          ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = "#34d399"; ctx.font = "bold 16px Consolas, monospace"; ctx.textAlign = "center";
          ctx.fillText(`IDENTICAL DIAMETER: ${coreR * 2} px`, w / 2, 40);
        }
      },
    },
  ];

  let activeCat = "all";
  let activeId = ILLUSIONS[0].id;
  let revealTruth = false;
  let rafId = null;
  let startTs = performance.now();

  function filtered() {
    return activeCat === "all" ? ILLUSIONS : ILLUSIONS.filter((x) => x.cat === activeCat);
  }
  function current() {
    return ILLUSIONS.find((x) => x.id === activeId) || ILLUSIONS[0];
  }

  function renderDeck() {
    const list = filtered();
    if (!list.some((x) => x.id === activeId)) activeId = list[0].id;
    deckEl.innerHTML = "";
    list.forEach((item) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tab-btn" + (item.id === activeId ? " active" : "");
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(item.id === activeId));
      b.textContent = item.title;
      b.addEventListener("click", () => selectIllusion(item.id));
      deckEl.appendChild(b);
    });
  }

  function selectIllusion(id) {
    activeId = id;
    revealTruth = false;
    btnTruth.setAttribute("aria-pressed", "false");
    btnTruth.textContent = "Reveal Truth";
    const it = current();
    document.getElementById("ex-cat").textContent = it.catLabel;
    document.getElementById("ex-title").textContent = it.title;
    document.getElementById("ex-prompt").textContent = it.prompt;
    document.getElementById("ex-science").textContent = it.science;

    lblA.textContent = it.a.lbl;
    slA.min = String(it.a.min); slA.max = String(it.a.max); slA.value = String(it.a.val);
    valA.textContent = String(it.a.val);
    lblB.textContent = it.b.lbl;
    slB.min = String(it.b.min); slB.max = String(it.b.max); slB.value = String(it.b.val);
    valB.textContent = String(it.b.val);

    renderDeck();
    scheduleFrame(true);
  }

  function scheduleFrame(resetLoop = false) {
    if (resetLoop && rafId) { cancelAnimationFrame(rafId); rafId = null; }
    const it = current();
    const drawNow = (now) => {
      rafId = null;
      const t = (now - startTs) / 1000;
      it.draw(canvas.width, canvas.height, Number(slA.value), Number(slB.value), revealTruth, t);
      if (it.animate) rafId = requestAnimationFrame(drawNow);
    };
    drawNow(performance.now());
  }

  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      activeCat = chip.dataset.cat;
      document.querySelectorAll(".chip").forEach((c) => {
        const on = c === chip;
        c.classList.toggle("active", on);
        c.setAttribute("aria-pressed", String(on));
      });
      renderDeck();
      selectIllusion(activeId);
    });
  });

  [slA, slB].forEach((sl, idx) => {
    sl.addEventListener("input", () => {
      if (idx === 0) valA.textContent = sl.value;
      else valB.textContent = sl.value;
      if (!current().animate) scheduleFrame(false);
    });
  });

  btnTruth.addEventListener("click", () => {
    revealTruth = !revealTruth;
    btnTruth.setAttribute("aria-pressed", String(revealTruth));
    btnTruth.textContent = revealTruth ? "Hide Truth" : "Reveal Truth";
    if (!current().animate) scheduleFrame(false);
  });

  btnFull.addEventListener("click", () => {
    const target = document.getElementById("exhibit");
    if (!document.fullscreenElement) target.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  });

  const stepBy = (delta) => {
    const list = filtered();
    const idx = Math.max(0, list.findIndex((x) => x.id === activeId));
    selectIllusion(list[(idx + delta + list.length) % list.length].id);
  };
  document.getElementById("btn-prev").addEventListener("click", () => stepBy(-1));
  document.getElementById("btn-next").addEventListener("click", () => stepBy(1));
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT") return;
    if (e.key === "ArrowLeft") stepBy(-1);
    else if (e.key === "ArrowRight") stepBy(1);
    else if (e.key === " ") { e.preventDefault(); btnTruth.click(); }
  });

  selectIllusion(activeId);
})();
