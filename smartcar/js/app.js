window.SmartcarUI = (() => {
  function esc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function badgeStatus(status) {
    const map = { ACTIVE: "badge-active", IN_REPAIR: "badge-repair", DISABLED: "badge-disabled" };
    return `<span class="badge ${map[status] || ""}">${esc(status)}</span>`;
  }

  function badgeSeverity(sev) {
    const map = { CRITICAL: "badge-critical", MAJOR: "badge-major", MINOR: "badge-minor" };
    return `<span class="badge ${map[sev] || ""}">${esc(sev)}</span>`;
  }

  function badgeResult(r) {
    return `<span class="badge ${r === "PASS" ? "badge-pass" : "badge-fail"}">${esc(r)}</span>`;
  }

  function badgeAudit(s) {
    return `<span class="badge ${s === "BLOCKED" ? "badge-blocked" : "badge-success"}">${esc(s)}</span>`;
  }

  function toast(msg) {
    let el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("show"), 2800);
  }

  function renderBars(container, rows) {
    if (!container) return;
    const max = Math.max(...rows.map((r) => r.n), 1);
    container.innerHTML = rows
      .map(
        (r) => `<div class="bar-row">
        <div class="name" title="${esc(r.name)}">${esc(r.name)}</div>
        <div class="bar-track"><div class="bar-fill" data-w="${(r.n / max) * 100}"></div></div>
        <div class="n">${esc(r.n)}</div>
      </div>`
      )
      .join("");
    requestAnimationFrame(() => {
      container.querySelectorAll(".bar-fill").forEach((el) => {
        el.style.width = `${el.dataset.w}%`;
      });
    });
  }

  function tableFromRows(rows) {
    if (!rows.length) return `<p class="muted">No rows.</p>`;
    const cols = Object.keys(rows[0]);
    return `<div class="table-wrap"><table class="data"><thead><tr>${cols
      .map((c) => `<th>${esc(c)}</th>`)
      .join("")}</tr></thead><tbody>${rows
      .map((r) => `<tr>${cols.map((c) => `<td>${esc(r[c])}</td>`).join("")}</tr>`)
      .join("")}</tbody></table></div>`;
  }

  function markNav() {
    const path = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-links a").forEach((a) => {
      const href = a.getAttribute("href");
      if (href === path || (path === "" && href === "index.html")) {
        a.setAttribute("aria-current", "page");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", markNav);

  return { esc, badgeStatus, badgeSeverity, badgeResult, badgeAudit, toast, renderBars, tableFromRows };
})();
