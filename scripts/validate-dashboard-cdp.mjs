const endpoint = process.env.HIMS_CDP_ENDPOINT || "http://127.0.0.1:9223/json";
const pages = await (await fetch(endpoint)).json();
const page = pages.find((item) => item.type === "page" && item.url.startsWith("http://127.0.0.1:8765"));
if (!page) throw new Error("Dashboard validation browser page was not found.");

const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => {
  socket.addEventListener("open", resolve, { once: true });
  socket.addEventListener("error", reject, { once: true });
});

let sequence = 0;
const pending = new Map();
const browserErrors = [];
socket.addEventListener("message", (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(message.error.message));
    else resolve(message.result);
  }
  if (message.method === "Runtime.exceptionThrown") browserErrors.push(message.params.exceptionDetails.text);
  if (message.method === "Log.entryAdded" && message.params.entry.level === "error") browserErrors.push(`${message.params.entry.url || "browser"}: ${message.params.entry.text}`);
  if (message.method === "Network.responseReceived" && message.params.response.status >= 400) browserErrors.push(`${message.params.response.status} ${message.params.response.url}`);
  if (message.method === "Network.loadingFailed") browserErrors.push(`Request failed: ${message.params.errorText}`);
});

const call = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});
const evaluate = async (expression) => {
  const result = await call("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
  return result.result.value;
};
const waitFor = async (expression) => {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (await evaluate(expression)) return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for: ${expression}`);
};

await call("Runtime.enable");
await call("Log.enable");
await call("Network.enable");
await call("Network.setCacheDisabled", { cacheDisabled: true });
await call("Page.enable");
await call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });
await evaluate(`sessionStorage.removeItem("himsMainSession")`);
await call("Page.navigate", { url: "http://127.0.0.1:8765/login/" });
await waitFor(`document.readyState === "complete" && location.pathname === "/login/"`);
await evaluate(`sessionStorage.setItem("himsMainSession", JSON.stringify({authenticated:true,user:{name:"Validation User",email:"validator@example.test",role:"System Administrator"}}))`);
await evaluate(`sessionStorage.removeItem("hims-dashboard-support-tab")`);
await evaluate(`sessionStorage.removeItem("hims-dashboard-modules-expanded")`);
await call("Page.navigate", { url: "http://127.0.0.1:8765/dashboard/" });
await waitFor(`document.readyState === "complete" && Boolean(document.querySelector(".dashboard-page"))`);

const measure = () => evaluate(`(() => {
  const modules = document.querySelector(".modules-section");
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panels = [...document.querySelectorAll('[role="tabpanel"]')];
  const moduleTiles = [...document.querySelectorAll(".module-tile")];
  const motionTargets = [...document.querySelectorAll(".module-tile,.operations-status-row,.smart-alert-group,.timeline-item,.announcement-feed article")];
  const touchTargets = [...document.querySelectorAll(".module-toggle,.tab-list button,.module-actions button,.smart-alert-item button,.feed-action")];
  const ids = [...document.querySelectorAll("[id]")].map((node) => node.id);
  return {
    viewport: [innerWidth, innerHeight],
    documentHeight: document.documentElement.scrollHeight,
    modulesTop: Math.round(modules.getBoundingClientRect().top + scrollY),
    moduleSectionHeight: Math.round(modules.getBoundingClientRect().height),
    modulesViewports: Number(((modules.getBoundingClientRect().top + scrollY) / innerHeight).toFixed(2)),
    totalViewports: Number((document.documentElement.scrollHeight / innerHeight).toFixed(2)),
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    statusStripScrollable: document.querySelector(".live-status-ribbon").scrollWidth > document.querySelector(".live-status-ribbon").clientWidth,
    quickActionsScrollable: document.querySelector(".executive-actions").scrollWidth > document.querySelector(".executive-actions").clientWidth,
    overflowingElements: [...document.querySelectorAll("body *")].filter((node) => {
      const rect = node.getBoundingClientRect();
      return rect.right > document.documentElement.clientWidth + 1 || rect.left < -1;
    }).slice(0, 10).map((node) => ({tag: node.tagName, className: node.className, id: node.id, right: Math.round(node.getBoundingClientRect().right)})),
    duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
    tabs: tabs.map((tab) => ({label: tab.textContent.trim(), selected: tab.getAttribute("aria-selected"), tabIndex: tab.tabIndex})),
    visiblePanels: panels.filter((panel) => !panel.hidden).map((panel) => panel.id),
    criticalAlertsVisible: Boolean(document.querySelector(".priority-alerts")) && getComputedStyle(document.querySelector(".priority-alerts")).display !== "none"
    ,sprint42: {
      operationsRows: document.querySelectorAll(".operations-status-row").length,
      alertGroups: document.querySelectorAll(".smart-alert-group").length,
      timelineItems: document.querySelectorAll(".timeline-item").length,
      announcements: document.querySelectorAll(".announcement-feed article").length,
      freshness: document.querySelector("#dashboard-freshness")?.textContent.trim(),
      emptyStateTemplates: document.querySelectorAll(".enterprise-empty").length,
      placeholderAlertButtons: [...document.querySelectorAll(".smart-alert-item button")].every((button) => button.disabled)
    }
    ,launcher: {
      cards: moduleTiles.length,
      visibleCards: moduleTiles.filter((tile) => getComputedStyle(tile).display !== "none").length,
      visibleCardHeights: moduleTiles.filter((tile) => getComputedStyle(tile).display !== "none").map((tile) => Math.round(tile.getBoundingClientRect().height)),
      visibleCardHeights: moduleTiles.filter((tile) => getComputedStyle(tile).display !== "none").map((tile) => Math.round(tile.getBoundingClientRect().height)),
      names: moduleTiles.map((tile) => tile.querySelector("h3")?.textContent.trim()),
      statuses: moduleTiles.map((tile) => tile.querySelector(".status-chip")?.textContent.trim()),
      unavailableActions: moduleTiles.filter((tile) => tile.querySelector(".module-actions button")?.disabled).length,
      fakeLinks: moduleTiles.filter((tile) => tile.querySelector("a[href]")).length,
      titleLines: moduleTiles.map((tile) => {
        const title = tile.querySelector("h3");
        return Number((title.getBoundingClientRect().height / parseFloat(getComputedStyle(title).lineHeight)).toFixed(2));
      }),
      titlesUseNormalWrapping: moduleTiles.every((tile) => {
        const style = getComputedStyle(tile.querySelector("h3"));
        return style.wordBreak === "normal" && style.overflowWrap === "normal";
      }),
      badgesContained: moduleTiles.every((tile) => {
        const badge = tile.querySelector(".status-chip").getBoundingClientRect();
        const card = tile.getBoundingClientRect();
        return badge.left >= card.left - 1 && badge.right <= card.right + 1;
      }),
      equalGridRows: Object.values(moduleTiles.filter((tile) => getComputedStyle(tile).display !== "none").reduce((rows, tile) => {
        const rect = tile.getBoundingClientRect();
        const top = Math.round(rect.top);
        (rows[top] ||= []).push(Math.round(rect.height));
        return rows;
      }, {})).every((row) => new Set(row).size === 1)
    }
    ,polish: {
      dashboardGap: getComputedStyle(document.querySelector(".dashboard-page")).gap,
      primaryCardRadii: [...new Set([...document.querySelectorAll(".command-card,.priority-alerts")].map((card) => getComputedStyle(card).borderRadius))],
      primaryCardShadows: [...new Set([...document.querySelectorAll(".command-card,.priority-alerts")].map((card) => getComputedStyle(card).boxShadow))],
      compactIconSizes: [...new Set([...document.querySelectorAll(".snapshot-item > span,.department-icon,.health-icon,.executive-action > span:first-child,.compact-alert .alert-icon")].filter((item) => item.getBoundingClientRect().width > 0).map((item) => Math.round(item.getBoundingClientRect().width) + "x" + Math.round(item.getBoundingClientRect().height)))],
      motionDurations: [...new Set(motionTargets.map((item) => getComputedStyle(item).transitionDuration))],
      touchTargetsPass: touchTargets.every((item) => {
        const rect = item.getBoundingClientRect();
        return item.disabled || (rect.width >= 40 && rect.height >= 40);
      })
    }
    ,regionHeights: Object.fromEntries([
      ["header", ".executive-header"],
      ["status", ".live-status-ribbon"],
      ["kpis", ".command-kpi-grid"],
      ["quickActions", ".quick-actions-section"],
      ["primary", ".command-primary-grid"]
    ].map(([name, selector]) => [name, Math.round(document.querySelector(selector).getBoundingClientRect().height)]))
  };
})()`);

const results = { viewports: {}, zoom: {}, themes: {}, interactions: {} };
for (const width of [1440, 1280, 1024, 768, 600, 430, 390, 360]) {
  const height = width >= 1024 ? 900 : width >= 768 ? 1024 : 844;
  await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
  await new Promise((resolve) => setTimeout(resolve, 450));
  results.viewports[width] = await measure();
}

for (const zoom of [1, 1.25, 1.5]) {
  await call("Emulation.setDeviceMetricsOverride", {
    width: Math.round(1440 / zoom),
    height: Math.round(900 / zoom),
    deviceScaleFactor: zoom,
    mobile: false,
  });
  await new Promise((resolve) => setTimeout(resolve, 450));
  results.zoom[`${Math.round(zoom * 100)}%`] = await measure();
}

await call("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
for (const theme of ["light", "dark"]) {
  results.themes[theme] = await evaluate(`(async () => {
    document.documentElement.dataset.theme = "${theme}";
    await new Promise((resolve) => setTimeout(resolve, 350));
    const root = getComputedStyle(document.documentElement);
    const card = getComputedStyle(document.querySelector(".card"));
    return { applied: document.documentElement.dataset.theme, pageBackground: root.getPropertyValue("--color-bg").trim(), surfaceToken: root.getPropertyValue("--color-surface").trim(), cardSurfaceToken: card.getPropertyValue("--color-surface").trim(), cardBackground: card.backgroundColor, textColor: card.color };
  })()`);
}

results.interactions.tabClick = await evaluate(`(() => {
  document.querySelector("#tab-system").click();
  return { selected: document.querySelector("#tab-system").getAttribute("aria-selected"), visible: !document.querySelector("#panel-system").hidden, persisted: sessionStorage.getItem("hims-dashboard-support-tab") };
})()`);
results.interactions.tabKeyboard = await evaluate(`(() => {
  const tab = document.querySelector("#tab-system");
  tab.focus();
  tab.dispatchEvent(new KeyboardEvent("keydown", {key:"ArrowRight", bubbles:true}));
  return { active: document.activeElement.id, updatesSelected: document.querySelector("#tab-updates").getAttribute("aria-selected"), visible: !document.querySelector("#panel-updates").hidden };
})()`);
results.interactions.modules = await evaluate(`(() => {
  const button = document.querySelector(".module-toggle");
  button.click();
  const persisted = sessionStorage.getItem("hims-dashboard-modules-expanded");
  document.querySelector("#command-center").innerHTML = "";
  document.dispatchEvent(new Event("DOMContentLoaded"));
  const restoredButton = document.querySelector(".module-toggle");
  return {
    expanded: button.getAttribute("aria-expanded"),
    visibleModules: [...document.querySelectorAll(".module-tile")].filter((item) => getComputedStyle(item).display !== "none").length,
    persisted,
    restoredExpanded: restoredButton.getAttribute("aria-expanded"),
    restoredVisibleModules: [...document.querySelectorAll(".module-tile")].filter((item) => getComputedStyle(item).display !== "none").length
  };
})()`);
results.interactions.search = await evaluate(`(() => {
  const input = document.querySelector("#global-search");
  const beforePath = location.pathname;
  input.value = "Human Resource";
  input.dispatchEvent(new Event("input", {bubbles:true}));
  const humanResult = document.querySelector("#search-results .search-result");
  const human = {
    label: humanResult?.querySelector("strong")?.textContent.trim(),
    status: humanResult?.querySelector("small")?.textContent.trim(),
    unavailable: humanResult?.getAttribute("aria-disabled")
  };
  humanResult?.click();
  const located = document.querySelector('[data-module-discovery-id="module-2"]') === document.activeElement;
  input.value = "Fleet";
  input.dispatchEvent(new Event("input", {bubbles:true}));
  const fleetResult = document.querySelector("#search-results .search-result");
  const fleet = {
    label: fleetResult?.querySelector("strong")?.textContent.trim(),
    status: fleetResult?.querySelector("small")?.textContent.trim(),
    unavailable: fleetResult?.getAttribute("aria-disabled")
  };
  fleetResult?.click();
  return { human, fleet, located, pathUnchanged: location.pathname === beforePath };
})()`);
results.interactions.refresh = await evaluate(`(async () => {
  const button = document.querySelector("#refresh-dashboard");
  button.click();
  const during = {
    disabled: button.disabled,
    busy: button.getAttribute("aria-busy"),
    label: button.querySelector("span")?.textContent.trim(),
    loadingClass: button.classList.contains("is-loading")
  };
  await new Promise((resolve) => setTimeout(resolve, 500));
  return {
    during,
    after: {
      disabled: button.disabled,
      busy: button.hasAttribute("aria-busy"),
      label: button.querySelector("span")?.textContent.trim(),
      loadingClass: button.classList.contains("is-loading")
    }
  };
})()`);

results.emptyStates = await evaluate(`(async () => {
  const data = window.HimsDashboardData;
  const saved = {
    activity: data.activity,
    alerts: data.alerts,
    announcements: data.announcements,
    departments: data.operations.departments,
    eventDays: data.calendar.eventDays
  };
  data.activity = [];
  data.alerts = [];
  data.announcements = [];
  data.operations.departments = [];
  data.calendar.eventDays = [];
  document.querySelector("#command-center").innerHTML = "";
  document.dispatchEvent(new Event("DOMContentLoaded"));
  await new Promise((resolve) => setTimeout(resolve, 50));
  const result = {
    total: document.querySelectorAll(".enterprise-empty").length,
    operations: document.querySelector(".primary-operations-card .enterprise-empty")?.textContent.trim(),
    alerts: document.querySelector(".priority-alerts .enterprise-empty")?.textContent.trim(),
    activity: document.querySelector(".activity-timeline-card .enterprise-empty")?.textContent.trim(),
    announcements: document.querySelector(".announcement-feed-card .enterprise-empty")?.textContent.trim(),
    schedule: document.querySelector(".upcoming-events .enterprise-empty")?.textContent.trim()
  };
  Object.assign(data, { activity: saved.activity, alerts: saved.alerts, announcements: saved.announcements });
  data.operations.departments = saved.departments;
  data.calendar.eventDays = saved.eventDays;
  document.querySelector("#command-center").innerHTML = "";
  document.dispatchEvent(new Event("DOMContentLoaded"));
  await new Promise((resolve) => setTimeout(resolve, 50));
  return result;
})()`);

await call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
results.reducedMotion = await evaluate(`(() => {
  const tile = getComputedStyle(document.querySelector(".module-tile"));
  const timeline = getComputedStyle(document.querySelector(".timeline-item"));
  return { moduleTransition: tile.transitionDuration, timelineTransition: timeline.transitionDuration };
})()`);
await call("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "no-preference" }] });

await call("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
results.beforeBaseline = await evaluate(`(async () => {
  const stylesheet = document.querySelector('link[href*="dashboard-command-center.css"]');
  if (stylesheet) stylesheet.href = "/assets/css/pages/dashboard.css";
  const source = await fetch("/assets/js/pages/dashboard.js").then((response) => response.text());
  (0, eval)(source);
  document.dispatchEvent(new Event("DOMContentLoaded"));
  await new Promise((resolve) => setTimeout(resolve, 400));
  const modules = document.querySelector(".modules-widget");
  return {
    documentHeight: document.documentElement.scrollHeight,
    modulesTop: Math.round(modules.getBoundingClientRect().top + scrollY),
    modulesViewports: Number(((modules.getBoundingClientRect().top + scrollY) / innerHeight).toFixed(2)),
    totalViewports: Number((document.documentElement.scrollHeight / innerHeight).toFixed(2)),
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth
  };
})()`);

results.browserErrors = browserErrors;
const sprint42Baseline = {
  1440: { documentHeight: 2811, moduleSectionHeight: 283 },
  1280: { moduleSectionHeight: 327 },
  1024: { moduleSectionHeight: 436 },
  768: { moduleSectionHeight: 588 },
  430: { moduleSectionHeight: 745 },
  390: { moduleSectionHeight: 766 },
  360: { moduleSectionHeight: 791 },
};
results.sprint43Comparison = Object.fromEntries(Object.entries(sprint42Baseline).map(([width, before]) => {
  const after = results.viewports[width];
  return [width, {
    before,
    after: { documentHeight: after.documentHeight, moduleSectionHeight: after.moduleSectionHeight },
    dashboardDelta: before.documentHeight === undefined ? null : after.documentHeight - before.documentHeight,
    moduleDelta: after.moduleSectionHeight - before.moduleSectionHeight,
  }];
}));
const expectedNames = ["Fleet & Transportation Management", "Human Resource", "Financial Management", "Supply Chain", "Patient Care", "Diagnostics", "Administration"];
const expectedStatuses = ["Ready for Integration", "Ready", "Pending", "Ready", "Pending", "Pending", "Pending"];
const failures = [];
Object.entries(results.viewports).forEach(([width, result]) => {
  if (result.horizontalOverflow) failures.push(`${width}px has horizontal page overflow`);
  if (result.duplicateIds.length) failures.push(`${width}px has duplicate IDs`);
  if (result.launcher.cards !== 7 || result.launcher.visibleCards !== 4) failures.push(`${width}px does not render 7 launcher cards with 4 initially visible`);
  if (JSON.stringify(result.launcher.names) !== JSON.stringify(expectedNames)) failures.push(`${width}px changed module names or order`);
  if (JSON.stringify(result.launcher.statuses) !== JSON.stringify(expectedStatuses)) failures.push(`${width}px changed module status labels`);
  if (!result.launcher.titlesUseNormalWrapping || !result.launcher.badgesContained || !result.launcher.equalGridRows) failures.push(`${width}px has launcher wrapping, containment, or row-alignment defects`);
  if (result.launcher.fakeLinks !== 0 || result.launcher.unavailableActions !== 7) failures.push(`${width}px exposes a misleading launcher action`);
  if (!result.polish.touchTargetsPass) failures.push(`${width}px has a dashboard control below the approved touch target`);
  if (result.polish.motionDurations.some((duration) => duration.split(",").some((value) => value.trim() !== "0.18s"))) failures.push(`${width}px has inconsistent dashboard interaction timing`);
  if (result.polish.primaryCardRadii.length !== 1 || result.polish.primaryCardShadows.length !== 1) failures.push(`${width}px has inconsistent primary card treatment`);
});
Object.entries(results.sprint43Comparison).forEach(([width, comparison]) => {
  if (comparison.moduleDelta > 0) failures.push(`${width}px module section is taller than the Sprint 4.2 baseline`);
  if (comparison.dashboardDelta !== null && comparison.dashboardDelta > 0) failures.push(`${width}px dashboard is taller than the Sprint 4.2 baseline`);
});
if (results.interactions.modules.persisted !== "true" || results.interactions.modules.restoredVisibleModules !== 7) failures.push("Module disclosure state did not persist");
if (!results.interactions.search.located || !results.interactions.search.pathUnchanged) failures.push("Unavailable module search did not reveal the card safely");
if (results.interactions.search.fleet.status !== "Ready for Integration · Integration pending") failures.push("Fleet search status changed");
if (results.interactions.refresh.during.busy !== "true" || results.interactions.refresh.during.label !== "Refreshing" || results.interactions.refresh.after.busy || results.interactions.refresh.after.label !== "Refresh") failures.push("Refresh loading feedback is incomplete");
if (results.reducedMotion.moduleTransition !== "1e-05s" || results.reducedMotion.timelineTransition !== "1e-05s") failures.push("Reduced-motion overrides are not effective");
if (JSON.stringify(results.emptyStates).includes("No Data")) failures.push("A generic empty-state label remains");
if (browserErrors.length) failures.push("Browser console or network errors were recorded");
results.validation = { passed: failures.length === 0, failures };
console.log(JSON.stringify(results, null, 2));
socket.close();
if (failures.length) throw new Error(`Dashboard validation failed:\n- ${failures.join("\n- ")}`);
