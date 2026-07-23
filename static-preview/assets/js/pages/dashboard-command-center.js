(() => {
  const icon = (name) => `<i class="ph-fill ${name}" aria-hidden="true"></i>`;
  const status = (label, tone) => `<span class="status-chip status-chip--${tone}">${label}</span>`;
  const storageKey = "hims-dashboard-support-tab";

  const header = (eyebrow, title, subtitle = "", trailing = "", id = "") => `
    <div class="card-header"><div><p class="widget-eyebrow">${eyebrow}</p><h2${id ? ` id="${id}"` : ""}>${title}</h2>${subtitle ? `<p class="card-subtitle">${subtitle}</p>` : ""}</div>${trailing}</div>`;

  const snapshot = (ops) => `
    <article class="card command-card">
      ${header("Daily throughput", "Today's Hospital Snapshot", "Consolidated frontend sample activity.", `<span class="widget-count">${ops.snapshot.length}</span>`)}
      <div class="snapshot-grid">${ops.snapshot.map((item) => `<div class="snapshot-item"><span>${icon(item.icon)}</span><div><strong>${item.value}</strong><small>${item.label}</small></div></div>`).join("")}</div>
    </article>`;

  const emergency = (ops) => `
    <article class="card command-card">
      ${header("Response readiness", "Emergency Monitor", "Current sample response posture.", '<span class="emergency-state"><i aria-hidden="true"></i>Active response</span>')}
      <div class="emergency-list">${ops.emergencyMonitor.map((item) => `<div class="emergency-row"><span class="emergency-marker ${item.tone}" aria-hidden="true"></span><strong>${item.label}</strong><b>${item.value}</b></div>`).join("")}</div>
    </article>`;

  const alerts = (items) => `
    <aside class="card priority-alerts" aria-labelledby="priority-alerts-title">
      ${header("Needs attention", "Priority Alerts", "Critical notices remain visible outside supporting tabs.", `<span class="widget-count danger-count">${items.length}</span>`, "priority-alerts-title")}
      <div class="priority-alert-grid">${items.map((item) => `<article class="compact-alert"><span class="alert-icon ${item.tone}">${icon(item.icon)}</span><div><div class="alert-row"><strong>${item.title}</strong>${status(item.status, item.tone)}</div><p>${item.detail}</p></div></article>`).join("")}</div>
    </aside>`;

  const departments = (ops) => `
    <article class="support-card">
      ${header("Capacity and availability", "Department Status", "Sample workload across core hospital departments.", `<span class="widget-count">${ops.departments.length}</span>`)}
      <div class="department-grid">${ops.departments.map((item) => `<article class="department-card"><div class="department-head"><span class="department-icon ${item.tone}">${icon(item.icon)}</span><div><h3>${item.name}</h3><p>${item.status}</p></div><span>${item.capacity}%</span></div><progress max="100" value="${item.capacity}" aria-label="${item.name} sample capacity ${item.capacity} percent"></progress><div class="department-meta"><span>Workload <strong>${item.workload}</strong></span><span>Available <strong>${item.availability}</strong></span></div></article>`).join("")}</div>
    </article>`;

  const shifts = (ops) => `
    <article class="support-card">
      ${header("Workforce coverage", "Shift Overview", "Sample staffing availability by shift.")}
      <div class="shift-table-wrap"><table class="shift-table"><thead><tr><th scope="col">Shift</th><th scope="col">Doctors</th><th scope="col">Nurses</th><th scope="col">Support</th><th scope="col">Availability</th></tr></thead><tbody>${ops.shifts.map((item) => `<tr><th scope="row">${item.name}</th><td>${item.doctors}</td><td>${item.nurses}</td><td>${item.support}</td><td><span>${item.availability}</span></td></tr>`).join("")}</tbody></table></div>
    </article>`;

  const health = (items) => `
    <article class="support-card">
      ${header("Service readiness", "System Health", "Accurate status for this frontend build.")}
      <div class="health-grid">${items.map((item) => `<div class="health-row"><span class="health-icon ${item.tone}">${icon(item.icon)}</span><div><strong>${item.name}</strong><small>${item.detail}</small></div>${status(item.status, item.tone)}</div>`).join("")}</div>
    </article>`;

  const activity = (items) => `
    <article class="support-card">
      ${header("Recent events", "Recent Activity", "Latest sample events across hospital operations.", `<span class="widget-count">${items.length}</span>`)}
      <div class="activity-grid">${items.map((item) => `<div class="activity-item"><span class="activity-icon ${item.tone}">${icon(item.icon)}</span><div><div class="activity-title"><strong>${item.title}</strong><span>${item.module || "System"}</span></div><p>${item.detail}</p><small>${item.time}</small></div></div>`).join("")}</div>
    </article>`;

  const calendar = (data) => {
    const days = Array.from({ length: 31 }, (_, index) => index + 1);
    return `<article class="support-card bordered-support">
      ${header("Schedule", data.month, "Compact sample hospital calendar.", '<span class="calendar-today">Today · 21</span>')}
      <div class="calendar-layout"><div class="mini-calendar"><div class="calendar-weekdays" aria-hidden="true">${["S", "M", "T", "W", "T", "F", "S"].map((day) => `<span>${day}</span>`).join("")}</div><div class="calendar-days">${Array.from({ length: 3 }, () => '<span aria-hidden="true"></span>').join("")}${days.map((day) => `<span class="calendar-day${day === data.selectedDay ? " is-selected" : ""}${data.eventDays.includes(day) ? " has-event" : ""}" ${day === data.selectedDay ? 'aria-current="date"' : ""} aria-label="July ${day}, 2026${data.eventDays.includes(day) ? ", sample event" : ""}">${day}</span>`).join("")}</div></div><div class="upcoming-events"><strong>Upcoming</strong>${data.eventDays.map((day) => `<div><span>Jul ${day}</span><p>Sample hospital event</p></div>`).join("")}</div></div>
    </article>`;
  };

  const announcements = (items) => `
    <article class="support-card bordered-support">
      ${header("Hospital updates", "Announcements", "Most recent frontend notices.", '<button type="button" class="widget-link" disabled aria-disabled="true">View all</button>')}
      <div class="announcement-list">${items.slice(0, 3).map((item) => `<article><span>${item.priority}</span><h3>${item.title}</h3><p>${item.summary}</p><time>${item.date}</time></article>`).join("")}</div>
    </article>`;

  const modules = (items) => `
    <section class="dashboard-section modules-section" aria-labelledby="modules-title">
      <div class="dashboard-section-header"><div><p class="dashboard-kicker">Major module readiness</p><h2 id="modules-title" class="dashboard-section-title">Management Modules</h2><p class="dashboard-section-desc">Compact application readiness overview; all module statuses are unchanged.</p></div><button type="button" class="btn-outline module-toggle" aria-expanded="false" aria-controls="module-list">View all modules</button></div>
      <div class="module-list" id="module-list">${items.map((item, index) => `<article class="module-tile${index > 3 ? " module-extra" : ""}"><span class="module-icon ${item.tone}">${icon(item.icon)}</span><div><h3>${item.name}</h3><p><i class="connection-dot ${item.tone}" aria-hidden="true"></i>${item.state}</p></div><div class="module-actions">${status(item.status, item.tone)}<button type="button" ${item.canNavigate ? 'data-module-link="fleet"' : 'disabled aria-disabled="true"'} aria-label="${item.integrationPending ? `${item.name}: Integration Pending` : (item.canNavigate ? `Open ${item.name}` : `${item.name} is ${item.status}`)}"><i class="ph ph-arrow-up-right" aria-hidden="true"></i></button></div></article>`).join("")}</div>
    </section>`;

  const supportTabs = (data) => {
    const ops = data.operations;
    const tabs = [
      { id: "operations", label: "Operations", body: `${departments(ops)}<details class="dashboard-details"><summary>Operational intelligence and future integrations</summary><div class="details-grid"><article><h3>AI Operational Insights</h3>${ops.aiInsights.map((item) => `<p><span class="detail-icon ${item.tone}">${icon(item.icon)}</span>${item.text}</p>`).join("")}</article><article><h3>Hospital Floor Overview</h3><p>Interactive mapping is not connected in this frontend build.</p><div class="integration-chips">${ops.mapIntegrations.map((item) => `<span>${item}</span>`).join("")}</div></article></div></details>` },
      { id: "workforce", label: "Workforce", body: shifts(ops) },
      { id: "system", label: "System", body: `${health(data.health)}<div class="summary-grid"><article class="summary-card"><span class="weather-icon">${icon(ops.weather.icon)}</span><div><p class="widget-eyebrow">Local conditions</p><strong>${ops.weather.temperature} · ${ops.weather.condition}</strong><small>${ops.weather.location} · ${ops.weather.detail}</small></div></article><article class="summary-card"><span class="health-icon primary">${icon("ph-lightning")}</span><div><p class="widget-eyebrow">Shortcuts</p><strong>4 integration-ready placeholders</strong><small>Fleet, reports, users, and settings remain unavailable.</small></div></article></div>` },
      { id: "updates", label: "Updates", body: `<div class="updates-grid">${announcements(data.announcements)}${calendar(data.calendar)}</div>${activity(data.activity)}<details class="dashboard-details"><summary>Hospital news</summary><div class="news-grid">${ops.news.map((item) => `<article><span>${item.type}</span><h3>${item.title}</h3><time>${item.date}</time></article>`).join("")}</div></details>` },
    ];
    return `<section class="dashboard-section supporting-section" aria-labelledby="supporting-title">
      <div class="dashboard-section-header"><div><p class="dashboard-kicker">Supporting intelligence</p><h2 id="supporting-title" class="dashboard-section-title">Operational Workspace</h2><p class="dashboard-section-desc">Choose one workspace to review supporting information without a long stacked page.</p></div></div>
      <div class="dashboard-tabs"><div class="tab-list" role="tablist" aria-label="Dashboard supporting information">${tabs.map((tab, index) => `<button type="button" role="tab" id="tab-${tab.id}" aria-controls="panel-${tab.id}" aria-selected="${index === 0}" tabindex="${index === 0 ? 0 : -1}">${tab.label}</button>`).join("")}</div>${tabs.map((tab, index) => `<div class="tab-panel" role="tabpanel" id="panel-${tab.id}" aria-labelledby="tab-${tab.id}"${index ? " hidden" : ""}>${tab.body}</div>`).join("")}</div>
    </section>`;
  };

  const activateTab = (host, id, focus = false) => {
    const selected = host.querySelector(`#tab-${id}`);
    if (!selected) return;
    host.querySelectorAll('[role="tab"]').forEach((tab) => {
      const active = tab === selected;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus();
    });
    host.querySelectorAll('[role="tabpanel"]').forEach((panel) => { panel.hidden = panel.id !== `panel-${id}`; });
    try { sessionStorage.setItem(storageKey, id); } catch (_) { /* Optional persistence. */ }
  };

  const wireTabs = (host) => {
    const list = host.querySelector('[role="tablist"]');
    if (!list) return;
    try { activateTab(host, sessionStorage.getItem(storageKey)); } catch (_) { /* Optional persistence. */ }
    list.addEventListener("click", (event) => {
      const tab = event.target.closest('[role="tab"]');
      if (tab) activateTab(host, tab.id.slice(4));
    });
    list.addEventListener("keydown", (event) => {
      const tabs = [...list.querySelectorAll('[role="tab"]')];
      const current = tabs.indexOf(event.target);
      let next = current;
      if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      activateTab(host, tabs[next].id.slice(4), true);
    });
  };

  const render = () => {
    const host = document.getElementById("command-center");
    const data = window.HimsDashboardData;
    if (!host || !data) return;
    const user = window.HimsSession?.getUser() || data.user;
    const fleet = window.HimsModuleRegistry?.getModule("fleet");
    const moduleData = data.modules.map((item) => item.registryId === "fleet" && fleet ? { ...item, name: fleet.name, description: fleet.description, status: fleet.statusLabel, state: fleet.state, integrationPending: !fleet.enabled, canNavigate: fleet.enabled } : item);

    host.innerHTML = `<div class="dashboard-page"><section class="command-center-top" aria-labelledby="hospital-overview-title">
      <header class="dashboard-header"><div class="dashboard-header-main"><p class="dashboard-kicker">Executive command center</p><h1 id="hospital-overview-title">Hospital Overview</h1><p class="dashboard-lead">Hospital status, urgent attention, capacity, staffing, and system readiness at a glance.</p></div><div class="dashboard-header-actions"><div class="dashboard-session"><strong>Good day, ${user.name}</strong><span>${user.role} · <time id="dashboard-time"></time></span></div><button type="button" class="btn-outline" id="refresh-dashboard">${icon("ph-arrows-clockwise")}<span>Refresh</span></button></div></header>
      <div class="operational-strip" aria-label="Current operational context"><span><i class="status-dot" aria-hidden="true"></i><small>Hospital</small><strong>Operational</strong></span><span><small>Facility</small><strong>${data.user.hospital}</strong></span><span><small>Data mode</small><strong>Frontend sample data</strong></span><span><small>Last update</small><strong>${data.operations.updatedLabel}</strong></span></div>
      <div class="live-status-ribbon" role="region" tabindex="0" aria-label="Hospital service status; scroll horizontally to view all statuses">${data.operations.liveStatus.map((item) => `<span class="live-status-pill status-${item.tone}"><i aria-hidden="true"></i><strong>${item.label}</strong><small>${item.state}</small></span>`).join("")}</div>
      <div class="command-kpi-grid">${data.operations.liveMetrics.map((item) => `<article class="stat-card compact-kpi"><span class="stat-icon ${item.tone}">${icon(item.icon)}</span><div class="stat-content"><span class="kpi-label">${item.label}</span><strong class="kpi-value">${item.value}</strong><span class="kpi-support">${item.details.map((detail) => `${detail.label}: ${detail.value}`).join(" · ")}</span></div></article>`).join("")}</div>
      ${alerts(data.alerts)}
      <div class="command-primary-grid">${snapshot(data.operations)}${emergency(data.operations)}</div>
    </section>${modules(moduleData)}${supportTabs(data)}</div>`;

    const updateTime = () => {
      const output = host.querySelector("#dashboard-time");
      if (output) output.textContent = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date());
    };
    updateTime();
    window.setInterval(updateTime, 60_000);
    host.querySelector("#refresh-dashboard")?.addEventListener("click", (event) => {
      const button = event.currentTarget;
      button.disabled = true;
      button.classList.add("is-refreshing");
      updateTime();
      setTimeout(() => { button.disabled = false; button.classList.remove("is-refreshing"); }, 650);
    });
    host.querySelector(".module-toggle")?.addEventListener("click", (event) => {
      const button = event.currentTarget;
      const expanded = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!expanded));
      host.querySelector(".module-list")?.classList.toggle("show-all", !expanded);
      button.textContent = expanded ? "View all modules" : "Show fewer modules";
    });
    wireTabs(host);
    window.HimsModuleRegistry?.wireLinks(host);
  };

  document.addEventListener("DOMContentLoaded", render);
})();
