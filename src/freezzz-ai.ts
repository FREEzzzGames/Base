import "./freezzz-ai.css";

type ChatRole = "user" | "assistant";
type ChatMessage = { role: ChatRole; content: string };
type PortalContext = { activeModule: string; language: "RU" | "DE" | "EN"; modules: string[]; build: string };
type DevStatus = { ok?: boolean; configured?: boolean; repository?: string; defaultBranch?: string; private?: boolean; permissions?: { pull?: boolean; push?: boolean }; error?: string };
type AgentTask = { id: string; status: string; stage: string; prompt: string; result?: { summary?: string; agents?: Record<string, string>; execution?: { filesChanged?: boolean; testsExecuted?: boolean; commitCreated?: boolean } } | null; error?: string | null; events?: Array<{ agent: string; status: string; content: string; created_at: string }> };
type AgentStatus = { storageConfigured?: boolean; modelConfigured?: boolean; model?: string; auditorModel?: string; mode?: string; writesEnabled?: boolean; roles?: Array<{ key: string; title: string }>; tasks?: AgentTask[] };
declare global {
  interface Window {
    Telegram?: { WebApp?: { initData?: string; ready?: () => void; expand?: () => void } };
  }
}

const API_BASE = (((import.meta as unknown as { env?: { VITE_TELEGRAM_AUTH_URL?: string } }).env?.VITE_TELEGRAM_AUTH_URL) || "https://freezzz-telegram-auth.onrender.com").replace(/\/$/, "");
const STORAGE_KEY = "freezzz:ai:history:v1";
const MAX_HISTORY = 24;
const root = document.querySelector<HTMLDivElement>("#freezzz-ai-root");
if (!root) throw new Error("FREEZZ_AI_ROOT_MISSING");

let messages: ChatMessage[] = loadHistory();
let busy = false;
let statusLabel = "ПРОВЕРКА";
let statusState: "ok" | "warn" | "error" = "warn";
let noticeMessage = "";
let portalContext: PortalContext | null = null;
let portalContextEnabled = false;
let devModeEnabled = false;
let agentPanelOpen = false;
let agentTasks: AgentTask[] = [];
let agentPollTimer: number | null = null;

function loadHistory(): ChatMessage[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is ChatMessage =>
      item && (item.role === "user" || item.role === "assistant") &&
      typeof item.content === "string" && item.content.length <= 12000
    ).slice(-MAX_HISTORY);
  } catch { return []; }
}
function saveHistory() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_HISTORY))); } catch { /* storage is optional */ }
}
function renderMessage(message: ChatMessage): string {
  return '<article class="ai-message '+message.role+'"><span class="ai-message-role">'+(message.role === "user" ? "YOU" : "FREEzzz AI")+'</span><p></p></article>';
}
function render() {
  const transcript = messages.length ? messages.map(renderMessage).join("") :
    '<div class="ai-empty"><div class="ai-orb">✳</div><h2>Твой персональный AI</h2><p>Помогаю исследовать, планировать, писать и разбирать задачи внутри FREEzzz Portal.</p><div class="ai-suggestions"><button type="button" data-prompt="Помоги спланировать мои текущие проекты в FREEzzz Portal.">Разобрать проекты</button><button type="button" data-prompt="Предложи план выпуска новостного подкаста PULSE на сегодня.">Подготовить PULSE</button><button type="button" data-prompt="Объясни сложную технологическую тему простым языком.">Объяснить тему</button></div></div>';
  root!.innerHTML = `
    <section class="ai-shell">
      <header class="ai-header"><div><span class="ai-eyebrow">FREEzzz PERSONAL INTELLIGENCE</span><h1>FREEzzz <i>AI</i></h1><p>Личный интеллектуальный модуль портала</p></div><div class="ai-header-actions"><button type="button" class="ai-dev-toggle" data-dev-toggle>DEV</button><button type="button" class="ai-agent-toggle" data-agent-toggle>AGENTS</button><button type="button" class="ai-context-toggle" data-context-toggle aria-pressed="${portalContextEnabled}">${portalContextEnabled ? "КОНТЕКСТ ВКЛ" : "КОНТЕКСТ ВЫКЛ"}</button><span class="ai-status" data-ai-status data-state="${statusState}">${statusLabel}</span><button type="button" class="ai-new-chat" data-new-chat>＋</button></div></header>
      <section class="ai-agent-panel" data-agent-panel${agentPanelOpen ? "" : " hidden"}><div class="ai-dev-head"><b>FREEzzz AGENT SYSTEM · CLOUD ONLY</b><button type="button" data-agent-close>×</button></div><p data-agent-status>Проверка облачной инфраструктуры…</p><small data-agent-config></small><form class="ai-agent-form" data-agent-form><textarea data-agent-prompt maxlength="6000" rows="2" placeholder="Опиши задачу для команды из пяти агентов…" required></textarea><button type="submit" data-agent-submit>ЗАПУСТИТЬ ЗАДАЧУ</button></form><div class="ai-agent-list-head"><b>ЗАДАЧИ</b><button type="button" data-agent-refresh>ОБНОВИТЬ</button></div><div data-agent-list class="ai-agent-list"><p>Задач пока нет.</p></div><small class="ai-agent-disclaimer">Текст задания и ответы передаются Cloudflare Workers AI и хранятся в KV до 30 дней. Первая версия: анализ и предложения; файлы не изменяются, тесты не запускаются, коммиты не создаются.</small></section>\n      <section class="ai-dev-panel" data-dev-panel hidden><div class="ai-dev-head"><b>DEVELOPER ACCESS</b><button type="button" data-dev-close>×</button></div><p data-dev-status>Не проверено</p><small data-dev-detail></small><button type="button" data-dev-enable>ПОДКЛЮЧИТЬ ЧТЕНИЕ РЕПОЗИТОРИЯ</button></section>
      <div class="ai-notice" data-ai-notice${noticeMessage ? "" : " hidden"}>${noticeMessage}</div>
      <section class="ai-transcript" aria-label="Диалог с AI" data-ai-transcript>${transcript}</section>
      <form class="ai-composer" data-ai-form><textarea data-ai-input rows="1" maxlength="8000" placeholder="Напиши сообщение…" aria-label="Сообщение" required></textarea><button type="submit" data-ai-send aria-label="Отправить">↗</button></form>
      <footer class="ai-footer"><span>OWNER-ONLY · CHAT: OPENAI · AGENTS: CLOUDFLARE</span><span>Диалог локально · задачи в облаке</span></footer>
    </section>`;
  const transcriptEl = root!.querySelector<HTMLElement>("[data-ai-transcript]")!;
  const rendered = transcriptEl.querySelectorAll<HTMLElement>(".ai-message");
  messages.slice(-MAX_HISTORY).forEach((message, index) => {
    const node = rendered[index];
    const paragraph = node?.querySelector("p");
    if (paragraph) paragraph.textContent = message.content;
  });
  if (messages.length) transcriptEl.scrollTop = transcriptEl.scrollHeight;
  root!.querySelector<HTMLFormElement>("[data-ai-form]")!.addEventListener("submit", event => {
    event.preventDefault();
    void sendMessage();
  });
  root!.querySelector<HTMLButtonElement>("[data-dev-toggle]")!.addEventListener("click", () => { void checkDevStatus(); });
  root!.querySelector<HTMLButtonElement>("[data-agent-toggle]")!.addEventListener("click", () => { void toggleAgentPanel(); });
  root!.querySelector<HTMLButtonElement>("[data-agent-close]")!.addEventListener("click", closeAgentPanel);
  root!.querySelector<HTMLButtonElement>("[data-agent-refresh]")!.addEventListener("click", () => { void refreshAgentPanel(true); });
  root!.querySelector<HTMLFormElement>("[data-agent-form]")!.addEventListener("submit", event => { event.preventDefault(); void submitAgentTask(); });
  root!.querySelector<HTMLButtonElement>("[data-dev-enable]")!.addEventListener("click", () => { void enableDevMode(); });
  root!.querySelector<HTMLButtonElement>("[data-dev-close]")!.addEventListener("click", () => { const panel = root!.querySelector<HTMLElement>("[data-dev-panel]"); if (panel) panel.hidden = true; });
  root!.querySelector<HTMLButtonElement>("[data-context-toggle]")!.addEventListener("click", () => {
    if (!portalContext) { setNotice("Контекст портала пока не получен. Перезапусти модуль FREEzzz AI."); return; }
    portalContextEnabled = !portalContextEnabled;
    const toggle = root!.querySelector<HTMLButtonElement>("[data-context-toggle]");
    if (toggle) {
      toggle.textContent = portalContextEnabled ? "КОНТЕКСТ ВКЛ" : "КОНТЕКСТ ВЫКЛ";
      toggle.setAttribute("aria-pressed", String(portalContextEnabled));
    }
    setNotice(portalContextEnabled
      ? "Контекст включён: AI получит активный раздел, язык и список модулей. Личные данные и содержимое чатов не передаются."
      : "Контекст выключен. В запросы отправляется только диалог.");
  });
  root!.querySelector<HTMLButtonElement>("[data-new-chat]")!.addEventListener("click", () => {
    messages = [];
    saveHistory();
    render();
  });
  root!.querySelectorAll<HTMLButtonElement>("[data-prompt]").forEach(button => button.addEventListener("click", () => {
    const input = root!.querySelector<HTMLTextAreaElement>("[data-ai-input]")!;
    input.value = button.dataset.prompt || "";
    input.focus();
  }));
  updateControls();
}
function updateControls() {
  const input = root!.querySelector<HTMLTextAreaElement>("[data-ai-input]");
  const button = root!.querySelector<HTMLButtonElement>("[data-ai-send]");
  if (input) input.disabled = busy;
  if (button) { button.disabled = busy; button.textContent = busy ? "…" : "↗"; }
}
function setStatus(label: string, state: "ok" | "warn" | "error" = "warn") {
  statusLabel = label;
  statusState = state;
  const el = root!.querySelector<HTMLElement>("[data-ai-status]");
  if (el) { el.textContent = statusLabel; el.dataset.state = statusState; }
}
function setNotice(message: string) {
  noticeMessage = message;
  const el = root!.querySelector<HTMLElement>("[data-ai-notice]");
  if (!el) return;
  el.textContent = noticeMessage;
  el.hidden = !noticeMessage;
}
async function checkService() {
  if (!API_BASE) {
    setStatus("API НЕ НАСТРОЕН", "error");
    setNotice("Не задан VITE_TELEGRAM_AUTH_URL. Подключи адрес существующего FREEzzz backend в настройках сборки.");
    return;
  }
  try {
    const response = await fetch(API_BASE + "/health", { cache: "no-store", signal: AbortSignal.timeout(8000) });
    const data = await response.json() as { aiConfigured?: boolean; aiApiKeyConfigured?: boolean; aiUserConfigured?: boolean };
    if (!response.ok) throw new Error("BACKEND_UNAVAILABLE");
    if (data.aiConfigured) {
      if (!busy) { setStatus("AI ONLINE", "ok"); setNotice(""); }
    } else if (!busy) {
      setStatus("НУЖЕН API KEY", "warn");
      setNotice("Backend доступен. Для включения личного AI добавь в Render переменные OPENAI_API_KEY и AI_ALLOWED_TELEGRAM_USER_ID (твой числовой Telegram ID).");
    }
  } catch {
    setStatus("BACKEND OFFLINE", "error");
    setNotice("Не удалось связаться с FREEzzz backend. Проверь адрес сервиса и его состояние.");
  }
}
async function checkDevStatus(): Promise<boolean> {
  const panel = root!.querySelector<HTMLElement>("[data-dev-panel]");
  const status = root!.querySelector<HTMLElement>("[data-dev-status]");
  const detail = root!.querySelector<HTMLElement>("[data-dev-detail]");
  if (!panel || !status || !detail) return false;
  panel.hidden = false; status.textContent = "Проверяю GitHub…"; detail.textContent = "";
  const initData = window.Telegram?.WebApp?.initData || "";
  if (!initData) { status.textContent = "Открой портал внутри Telegram."; return false; }
  try {
    const response = await fetch(API_BASE + "/api/dev/repo/status", {
      headers: { "X-Telegram-Init-Data": initData }, credentials: "omit",
      cache: "no-store", signal: AbortSignal.timeout(15000)
    });
    const data = await response.json() as DevStatus;
    if (!response.ok) throw new Error(data.error || "DEV_ACCESS_FAILED");
    if (!data.configured) {
      status.textContent = "GITHUB_TOKEN не найден на сервере.";
      detail.textContent = "Добавь GITHUB_TOKEN в Render Environment и дождись перезапуска backend.";
      return false;
    }
    status.textContent = "GitHub подключён · " + (data.repository || "FREEzzzGames/Base");
    detail.textContent = "Ветка: " + (data.defaultBranch || "main") + " · " +
      (data.permissions?.push ? "read/write" : data.permissions?.pull ? "read-only" : "доступ ограничен");
    return Boolean(data.permissions?.pull || data.permissions?.push);
  } catch (error) {
    status.textContent = "Проверка не пройдена.";
    detail.textContent = error instanceof Error ? error.message : "DEV_ACCESS_FAILED";
    return false;
  }
}
async function enableDevMode() {
  const enabled = await checkDevStatus();
  if (!enabled) return;
  devModeEnabled = !devModeEnabled;
  const button = root!.querySelector<HTMLButtonElement>("[data-dev-enable]");
  if (button) button.textContent = devModeEnabled ? "ОТКЛЮЧИТЬ ЧТЕНИЕ РЕПОЗИТОРИЯ" : "ПОДКЛЮЧИТЬ ЧТЕНИЕ РЕПОЗИТОРИЯ";
  setNotice(devModeEnabled
    ? "DEV включён. К запросам AI будет добавляться ограниченная выборка файлов FREEzzzGames/Base. Доступ только на чтение."
    : "Чтение репозитория отключено.");
}

async function sendMessage() {
  if (busy) return;
  const input = root!.querySelector<HTMLTextAreaElement>("[data-ai-input]")!;
  const text = input.value.trim();
  if (!text) return;
  const initData = window.Telegram?.WebApp?.initData || "";
  if (!initData) {
    setNotice("Для личного доступа открой FREEzzz Portal внутри Telegram Mini App.");
    setStatus("НЕТ TELEGRAM SESSION", "error");
    return;
  }
  if (!API_BASE) {
    setNotice("API backend не настроен. Сообщение не отправлено.");
    return;
  }
  messages.push({ role: "user", content: text });
  saveHistory();
  busy = true;
  setNotice("");
  render();
  setStatus("ОБРАБОТКА", "warn");
  try {
    const response = await fetch(API_BASE + "/api/ai/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Telegram-Init-Data": initData },
      body: JSON.stringify({ messages: messages.slice(-12), ...(portalContextEnabled && portalContext ? { portalContext } : {}), ...(devModeEnabled ? { devMode: true } : {}) }),
      credentials: "omit",
      cache: "no-store",
      signal: AbortSignal.timeout(70000)
    });
    const data = await response.json() as { message?: string; error?: string; model?: string };
    if (!response.ok) {
      const errors: Record<string, string> = {
        AI_NOT_CONFIGURED: "На сервере не задан OPENAI_API_KEY.",
        AI_ACCESS_NOT_CONFIGURED: "В Render не задан AI_ALLOWED_TELEGRAM_USER_ID.",
        AI_ACCESS_DENIED: "Этот AI-модуль доступен только владельцу портала.",
        TELEGRAM_AUTH_REQUIRED: "Не удалось подтвердить Telegram-сессию. Перезапусти Mini App.",
        RATE_LIMITED: "Слишком много запросов. Подожди минуту.",
        OPENAI_UPSTREAM_ERROR: "AI-провайдер временно не ответил. Повтори запрос позже.",
        GITHUB_NOT_CONFIGURED: "GitHub не настроен на сервере.",
        GITHUB_API_ERROR: "GitHub API отклонил запрос. Проверь права токена.",
        GITHUB_RESOURCE_NOT_FOUND: "Один из файлов репозитория не найден.",
        REPO_CONTEXT_EMPTY: "Не удалось прочитать файлы репозитория."
      };
      throw new Error(errors[data.error || ""] || data.error || "AI_REQUEST_FAILED");
    }
    if (!data.message) throw new Error("AI_EMPTY_RESPONSE");
    messages.push({ role: "assistant", content: data.message });
    messages = messages.slice(-MAX_HISTORY);
    saveHistory();
    setStatus("AI ONLINE", "ok");
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI_REQUEST_FAILED";
    setNotice(message);
    setStatus("ОШИБКА", "error");
  } finally {
    busy = false;
    render();
  }
}


function agentErrorMessage(code: string): string {
  const messages: Record<string, string> = {
    AGENT_CLOUD_NOT_CONFIGURED: "Облачный Worker ещё не подключён. Настрой AGENT_CLOUD_URL и AGENT_BRIDGE_SECRET в Render.",
    AGENT_CLOUD_UPSTREAM_ERROR: "Облачный сервис временно недоступен. Проверь развёртывание Cloudflare Worker.",
    UNAUTHORIZED: "Секрет связи Render ↔ Cloudflare не совпадает.",
    WORKFLOW_CREATE_FAILED: "Cloudflare не смог создать Workflow. Проверь привязку Workflows.",
    INVALID_TASK: "Проверь текст задачи: максимум 6000 символов.",
    AGENT_MODEL_EMPTY_RESPONSE: "Модель вернула пустой ответ.",
    AGENT_MODEL_UPSTREAM_ERROR: "Workers AI не ответил. Возможно, исчерпан бесплатный дневной лимит.",
    TASK_NOT_FOUND: "Задача не найдена или срок хранения завершился."
  };
  return messages[code] || code;
}
function escapeAgentText(value: unknown): string {
  const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value ?? "").replace(/[&<>"']/g, char => entities[char] || char);
}
function agentHeaders(json = false): HeadersInit {
  const headers: Record<string, string> = { "X-Telegram-Init-Data": window.Telegram?.WebApp?.initData || "" };
  if (json) headers["Content-Type"] = "application/json";
  return headers;
}
async function toggleAgentPanel() {
  const panel = root!.querySelector<HTMLElement>("[data-agent-panel]");
  if (!panel) return;
  agentPanelOpen = !agentPanelOpen;
  panel.hidden = !agentPanelOpen;
  if (agentPanelOpen) {
    await refreshAgentPanel(true);
    if (agentPollTimer === null) agentPollTimer = window.setInterval(() => {
      if (agentPanelOpen) void refreshAgentPanel(false);
    }, 15000);
  } else closeAgentPanel();
}
function closeAgentPanel() {
  agentPanelOpen = false;
  const panel = root!.querySelector<HTMLElement>("[data-agent-panel]");
  if (panel) panel.hidden = true;
  if (agentPollTimer !== null) window.clearInterval(agentPollTimer);
  agentPollTimer = null;
}
function renderAgentTasks() {
  const list = root!.querySelector<HTMLElement>("[data-agent-list]");
  if (!list) return;
  if (!agentTasks.length) { list.innerHTML = "<p>Задач пока нет.</p>"; return; }
  list.innerHTML = agentTasks.map(task => {
    const summary = task.result?.summary || task.error || "Выполнение продолжается.";
    const events = task.events || [];
    const agents = ["coordinator","researcher","developer","tester","auditor"].map(key => {
      const event = [...events].reverse().find(item => item.agent === key);
      const state = event?.status || (task.stage === key ? "running" : "waiting");
      return '<span class="ai-agent-chip" data-state="' + escapeAgentText(state) + '">' + escapeAgentText(key.toUpperCase()) + '</span>';
    }).join("");
    const outputs = events.filter(item => item.status === "completed" && item.agent !== "system").map(item =>
      '<details class="ai-agent-output"><summary>' + escapeAgentText(item.agent.toUpperCase()) + '</summary><pre>' +
      escapeAgentText(item.content) + '</pre></details>'
    ).join("");
    return '<article class="ai-agent-task" data-task-id="' + escapeAgentText(task.id) + '"><div class="ai-agent-task-head"><b>' +
      escapeAgentText(task.status.toUpperCase()) + '</b><small>' + escapeAgentText(task.stage) + '</small></div><p>' +
      escapeAgentText(task.prompt) + '</p><div class="ai-agent-chips">' + agents + '</div><div class="ai-agent-summary">' +
      escapeAgentText(summary) + '</div>' + outputs + '</article>';
  }).join("");
}
async function refreshAgentPanel(showErrors: boolean) {
  const status = root!.querySelector<HTMLElement>("[data-agent-status]");
  const config = root!.querySelector<HTMLElement>("[data-agent-config]");
  if (!status || !config) return;
  const initData = window.Telegram?.WebApp?.initData || "";
  if (!initData) { status.textContent = "Открой FREEzzz Portal внутри Telegram."; return; }
  try {
    const response = await fetch(API_BASE + "/api/agents/status", {
      headers: agentHeaders(), credentials: "omit", cache: "no-store", signal: AbortSignal.timeout(12000)
    });
    const data = await response.json() as AgentStatus & { error?: string };
    if (!response.ok) throw new Error(data.error || "AGENT_STATUS_FAILED");
    agentTasks = data.tasks || [];
    status.textContent = data.storageConfigured && data.modelConfigured
      ? "ОБЛАЧНАЯ СИСТЕМА ГОТОВА · " + (data.roles?.length || 5) + " АГЕНТОВ"
      : "ТРЕБУЕТСЯ НАСТРОЙКА ОБЛАКА";
    config.textContent = "KV: " + (data.storageConfigured ? "OK" : "NOT CONFIGURED") +
      " · MODEL: " + (data.modelConfigured ? data.model || "OK" : "NOT CONFIGURED") +
      " · AUDIT: " + (data.auditorModel || "Gemma 4") + " · CLOUD ONLY · WRITE: DISABLED";
    renderAgentTasks();
  } catch (error) {
    if (showErrors) status.textContent = agentErrorMessage(error instanceof Error ? error.message : "AGENT_STATUS_FAILED");
  }
}
async function submitAgentTask() {
  const input = root!.querySelector<HTMLTextAreaElement>("[data-agent-prompt]");
  const button = root!.querySelector<HTMLButtonElement>("[data-agent-submit]");
  const status = root!.querySelector<HTMLElement>("[data-agent-status]");
  const prompt = input?.value.trim() || "";
  if (!prompt || !input || !button || !status) return;
  if (!window.Telegram?.WebApp?.initData) { status.textContent = "Требуется Telegram Mini App."; return; }
  button.disabled = true;
  button.textContent = "ОТПРАВКА…";
  try {
    const response = await fetch(API_BASE + "/api/agents/tasks", {
      method: "POST", headers: agentHeaders(true), body: JSON.stringify({ prompt }),
      credentials: "omit", cache: "no-store", signal: AbortSignal.timeout(15000)
    });
    const data = await response.json() as { task?: AgentTask; error?: string };
    if (!response.ok) throw new Error(data.error || "AGENT_TASK_CREATE_FAILED");
    input.value = "";
    status.textContent = "ЗАДАЧА ПОСТАВЛЕНА В ОБЛАЧНУЮ ОЧЕРЕДЬ";
    await refreshAgentPanel(false);
  } catch (error) {
    status.textContent = agentErrorMessage(error instanceof Error ? error.message : "AGENT_TASK_CREATE_FAILED");
  } finally {
    button.disabled = false;
    button.textContent = "ЗАПУСТИТЬ ЗАДАЧУ";
  }
}

window.addEventListener("message", event => {
  if (event.origin !== window.location.origin || event.data?.type !== "FREEZZ_AI_CONTEXT") return;
  const value = event.data.payload as Partial<PortalContext> | undefined;
  if (!value || typeof value.activeModule !== "string" ||
      !["RU", "DE", "EN"].includes(String(value.language)) ||
      !Array.isArray(value.modules) || value.modules.length > 12 ||
      !value.modules.every(item => typeof item === "string" && item.length <= 16) ||
      typeof value.build !== "string" || value.build.length > 80) return;
  portalContext = {
    activeModule: value.activeModule.slice(0, 16),
    language: value.language as PortalContext["language"],
    modules: value.modules.slice(),
    build: value.build
  };
});
window.parent.postMessage({ type: "FREEZZ_AI_READY" }, window.location.origin);

window.Telegram?.WebApp?.ready?.();
window.Telegram?.WebApp?.expand?.();
render();
void checkService();