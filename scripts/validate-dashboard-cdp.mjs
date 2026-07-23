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
  if (message.method === "Log.entryAdded" && message.params.entry.level === "error") browserErrors.push(message.params.entry.text);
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
await evaluate(`sessionStorage.removeItem("himsMainSession")`);
await call("Page.navigate", { url: "http://127.0.0.1:8765/login/" });
await waitFor(`document.readyState === "complete" && location.pathname === "/login/"`);
await evaluate(`sessionStorage.setItem("himsMainSession", JSON.stringify({authenticated:true,user:{name:"Validation User",email:"validator@example.test",role:"System Administrator"}}))`);
await evaluate(`sessionStorage.removeItem("hims-dashboard-support-tab")`);
await call("Page.navigate", { url: "http://127.0.0.1:8765/dashboard/" });
await waitFor(`document.readyState === "complete" && Boolean(document.querySelector(".dashboard-page"))`);

const measure = () => evaluate(`(() => {
  const modules = document.querySelector(".modules-section");
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const panels = [...document.querySelectorAll('[role="tabpanel"]')];
  const ids = [...document.querySelectorAll("[id]")].map((node) => node.id);
  return {
    viewport: [innerWidth, innerHeight],
    documentHeight: document.documentElement.scrollHeight,
    modulesTop: Math.round(modules.getBoundingClientRect().top + scrollY),
    modulesViewports: Number(((modules.getBoundingClientRect().top + scrollY) / innerHeight).toFixed(2)),
    totalViewports: Number((document.documentElement.scrollHeight / innerHeight).toFixed(2)),
    horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth,
    overflowingElements: [...document.querySelectorAll("body *")].filter((node) => {
      const rect = node.getBoundingClientRect();
      return rect.right > document.documentElement.clientWidth + 1 || rect.left < -1;
    }).slice(0, 10).map((node) => ({tag: node.tagName, className: node.className, id: node.id, right: Math.round(node.getBoundingClientRect().right)})),
    overflowingElements: [...document.querySelectorAll("body *")].filter((node) => {
      const rect = node.getBoundingClientRect();
      return rect.right > document.documentElement.clientWidth + 1 || rect.left < -1;
    }).slice(0, 10).map((node) => ({tag: node.tagName, className: node.className, id: node.id, right: Math.round(node.getBoundingClientRect().right)})),
    duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
    tabs: tabs.map((tab) => ({label: tab.textContent.trim(), selected: tab.getAttribute("aria-selected"), tabIndex: tab.tabIndex})),
    visiblePanels: panels.filter((panel) => !panel.hidden).map((panel) => panel.id),
    criticalAlertsVisible: Boolean(document.querySelector(".priority-alerts")) && getComputedStyle(document.querySelector(".priority-alerts")).display !== "none"
  };
})()`);

const results = { viewports: {}, zoom: {}, themes: {}, interactions: {} };
for (const width of [1440, 1280, 1024, 768, 430, 390, 360]) {
  const height = width >= 1024 ? 900 : width >= 768 ? 1024 : 844;
  await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
  results.viewports[width] = await measure();
}

for (const zoom of [1, 1.25, 1.5]) {
  await call("Emulation.setDeviceMetricsOverride", {
    width: Math.round(1440 / zoom),
    height: Math.round(900 / zoom),
    deviceScaleFactor: zoom,
    mobile: false,
  });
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
  return { expanded: button.getAttribute("aria-expanded"), visibleModules: [...document.querySelectorAll(".module-tile")].filter((item) => getComputedStyle(item).display !== "none").length };
})()`);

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
console.log(JSON.stringify(results, null, 2));
socket.close();
