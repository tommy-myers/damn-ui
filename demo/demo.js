(function () {
      const ui = window.DamnUI;
      const params = new URLSearchParams(window.location.search);
      const storedTheme = (() => { try { return localStorage.getItem("dui-demo-theme"); } catch { return null; } })();
      const initialTheme = params.get("theme") === "caller" || (params.get("theme") !== "outage" && storedTheme === "caller") ? "caller" : "outage";

      function applyTheme(theme) {
        ui.setTheme(theme);
        try { localStorage.setItem("dui-demo-theme", theme); } catch {}

        document.querySelectorAll("[data-set-theme]").forEach((btn) => {
          btn.setAttribute("aria-pressed", String(btn.dataset.setTheme === theme));
        });
        const title = document.getElementById("verdict-title");
        const summary = document.getElementById("verdict-summary");
        if (title && summary && theme === "caller") {
          title.textContent = "High-Risk Caller Wave Active";
          summary.textContent = "Pattern telemetry across 3,308 unique identifiers shows a 4.2x surge in spoofed toll-free reports over the last 14 days.";
        } else if (title && summary) {
          title.textContent = "Elevated Failure Rate Detected";
          summary.textContent = "Automated checks across 4 regional clusters report elevated error responses over the last 15 minutes, corroborated by a 4.2x spike in user submissions.";
        }
      }

      applyTheme(initialTheme);
      ui.init();
      if (window.DamnUIExtras) window.DamnUIExtras.initExtras();

      document.querySelectorAll("[data-dui-code]").forEach((box) => {
        const copy = box.querySelector(".dui-code-copy");
        const sources = {
          html: box.querySelector('.dui-code-block[data-lang="html"] code'),
          js: box.querySelector('.dui-code-block[data-lang="js"] code'),
        };
        const syncCopy = () => {
          const lang = box.dataset.lang === "js" && sources.js ? "js" : "html";
          if (copy && sources[lang]) copy.setAttribute("data-dui-copy", sources[lang].textContent || "");
        };
        box.querySelectorAll("[data-dui-code-view]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const view = btn.dataset.duiCodeView;
            box.classList.toggle("is-code", view === "code");
            box.querySelectorAll("[data-dui-code-view]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            box.querySelectorAll(".dui-segmented").forEach((seg) => seg.dispatchEvent(new Event("dui:measure")));
          });
        });
        box.querySelectorAll("[data-dui-code-lang]").forEach((btn) => {
          btn.addEventListener("click", () => {
            box.dataset.lang = btn.dataset.duiCodeLang;
            box.querySelectorAll("[data-dui-code-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
            syncCopy();
          });
        });
        syncCopy();
      });


      const flows = {
        reports: document.getElementById("nf-reports") ? ui.createNumberFlow(document.getElementById("nf-reports"), 12840) : null,
        latency: document.getElementById("nf-latency") ? ui.createNumberFlow(document.getElementById("nf-latency"), 42.6, { decimals: 1, suffix: " ms" }) : null,
        uptime: document.getElementById("nf-uptime") ? ui.createNumberFlow(document.getElementById("nf-uptime"), 99.94, { decimals: 2, suffix: "%" }) : null,
        waves: document.getElementById("nf-waves") ? ui.createNumberFlow(document.getElementById("nf-waves"), 17) : null,
        hud: document.getElementById("hud-health") ? ui.createNumberFlow(document.getElementById("hud-health"), 99.94, { decimals: 2, suffix: "%" }) : null
      };

      document.getElementById("tick-numbers")?.addEventListener("click", () => {
        if (!flows.reports) return;
        const nextReports = flows.reports.value + Math.floor(40 + Math.random() * 260);
        const nextLatency = Number((28 + Math.random() * 45).toFixed(1));
        const nextUptime = Number((99.82 + Math.random() * 0.17).toFixed(2));
        const nextWaves = Math.max(4, flows.waves.value + (Math.random() > 0.5 ? 2 : -1));
        flows.reports.update(nextReports);
        flows.latency.update(nextLatency);
        flows.uptime.update(nextUptime);
        flows.waves.update(nextWaves);
        flows.hud.update(nextUptime);
      });

      document.querySelectorAll("[data-set-theme]").forEach((btn) => {
        btn.addEventListener("click", () => applyTheme(btn.dataset.setTheme));
      });
      document.querySelectorAll("[data-set-density]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const density = btn.dataset.setDensity === "comfort" ? "comfort" : "default";
          ui.setDensity(density);
          document.querySelectorAll("[data-set-density]").forEach((b) => {
            b.setAttribute("aria-pressed", String(b.dataset.setDensity === density));
          });
        });
      });

      const grid = document.getElementById("sortable-grid");
      document.getElementById("btn-flip-shuffle")?.addEventListener("click", () => {
        const items = Array.from(grid.children);
        ui.flipLayout(items, () => {
          for (let i = items.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            grid.appendChild(items[j]);
          }
        }, ui.SPRING_PRESETS.bouncy);
      });
      document.getElementById("btn-flip-sort")?.addEventListener("click", () => {
        const items = Array.from(grid.children);
        ui.flipLayout(items, () => {
          items.sort((a, b) => Number(a.dataset.rank) - Number(b.dataset.rank));
          items.forEach((el) => grid.appendChild(el));
        }, ui.SPRING_PRESETS.snappy);
      });

      function wireMorph(id, endState, endLabel) {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.addEventListener("click", () => {
          ui.setButtonState(btn, "loading", "Probing...");
          window.setTimeout(() => {
            ui.setButtonState(btn, endState, endLabel);
            window.setTimeout(() => ui.setButtonState(btn, "idle"), 2000);
          }, 950);
        });
      }
      wireMorph("btn-morph-ok", "success", "All Healthy");
      wireMorph("btn-morph-err", "error", "Timeout 502");

      const prog = document.getElementById("demo-progress");
      const progLabel = document.getElementById("progress-label");
      if (!prog) {
        // progress demo is not on this page
      }
      document.querySelectorAll("[data-set-progress]").forEach((btn) => {
        if (!prog) return;
        btn.addEventListener("click", () => {
          const v = Number(btn.dataset.setProgress);
          ui.setProgress(prog, v);
          prog.dataset.status = v === 100 ? "up" : "";
          if (progLabel) progLabel.textContent = v + "%";
        });
      });

      document.getElementById("sw-radar")?.addEventListener("dui:change", (e) => {
        const sweep = document.querySelector(".dui-radar-sweep");
        if (sweep) sweep.style.display = e.detail.checked ? "" : "none";
      });
      document.getElementById("sw-glass")?.addEventListener("dui:change", (e) => {
        document.querySelectorAll(".dui-glass").forEach((g) => {
          g.dataset.duiLiquid = String(e.detail.checked);
        });
      });

      document.getElementById("demo-search")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = document.getElementById("hero-q").value.trim() || "edge-gateway";
        ui.showToast("Inspecting " + q.toUpperCase(), { tone: "info" });
      });
      document.getElementById("btn-toast-good")?.addEventListener("click", () => {
        ui.showToast("All regional probes recovered", { tone: "good" });
      });
      document.getElementById("btn-toast-bad")?.addEventListener("click", () => {
        ui.showToast("Spike detected on US-West cluster", { tone: "bad" });
      });
      document.getElementById("btn-replay-split")?.addEventListener("click", () => {
        ui.splitText(document.getElementById("hero-heading"), { mode: "chars" });
      });
    })();
