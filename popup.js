const $ = (id) => document.getElementById(id);
const countries = new Intl.DisplayNames(['es'], { type: 'region' });

let activeTab = null;
let host = '';
let shortcut = '';
let state = { on: false, server: null, direct: [], always: [] };
let check = 0;
let toastTimer = null;

const covers = (site) => host === site || host.endsWith(`.${site}`);

function getHostname(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.hostname.toLowerCase() : '';
  } catch {
    return '';
  }
}

function showToast(msg) {
  $('toast').textContent = msg;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 2000);
}

function setStatus(name, title, hint) {
  document.body.dataset.state = name;
  $('statusTitle').textContent = title;
  $('statusHint').textContent = hint;
}

function render() {
  const { on, server, direct, always } = state;
  const fixed = Boolean(host) && always.some(covers);
  const hint = on ? 'Toca para desconectar' : 'Toca para conectar';
  setStatus(on ? 'on' : 'off', on ? 'Conectada' : 'Desconectada', shortcut ? `${hint} · ${shortcut}` : hint);
  if (!server) setStatus('off', 'Falta tu servidor', 'Toca para configurarlo');
  $('btnPower').setAttribute('aria-checked', String(on));
  $('serverSummary').textContent = server ? server.host : 'Sin configurar';

  $('currentHost').textContent = fixed ? `${host} · Siempre sin VPN` : host || 'Abre un sitio web para elegir';
  $('toggleSite').disabled = !host || fixed;
  $('toggleSite').checked = Boolean(host) && !fixed && !direct.some(covers);
  $('siteCount').textContent = direct.length;

  const rows = direct.map((site) => {
    const row = document.createElement('div');
    row.className = 'row';
    const name = document.createElement('span');
    name.className = 'row-title';
    name.textContent = site;
    const remove = document.createElement('button');
    remove.className = 'link';
    remove.type = 'button';
    remove.textContent = 'Quitar';
    remove.setAttribute('aria-label', `Quitar ${site}`);
    remove.addEventListener('click', () => saveDirect(direct.filter((d) => d !== site)));
    row.append(name, remove);
    return row;
  });
  if (!rows.length) {
    const empty = document.createElement('div');
    empty.className = 'row row-desc';
    empty.textContent = 'Todos los sitios usan la VPN';
    rows.push(empty);
  }
  $('siteList').replaceChildren(...rows);
}

async function checkIp() {
  const mine = ++check;
  $('country').textContent = 'Comprobando país';
  $('ip').textContent = '';
  try {
    const res = await fetch('https://ipinfo.io/json', { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!res.ok) throw new Error(res.status);
    const { ip, country } = await res.json();
    if (mine !== check) return;
    $('country').textContent = countries.of(country);
    $('ip').textContent = ip;
  } catch {
    if (mine !== check) return;
    $('country').textContent = 'País sin comprobar';
    $('ip').textContent = 'Sin comprobar';
    if (state.on) setStatus('error', 'Sin respuesta', 'Revisa Tailscale y tu servidor');
  }
}

async function send(message) {
  const res = await chrome.runtime.sendMessage(message);
  state = res;
  render();
  if (res.error) showToast('No se pudo cambiar la conexión');
}

async function saveDirect(direct) {
  await send({ type: 'SAVE', patch: { direct } });
  $('btnReload').hidden = !host || !state.on;
}

$('btnPower').addEventListener('click', async () => {
  if (!state.server) return openView('viewServer');
  await send({ type: 'SET', on: !state.on });
  $('btnReload').hidden = !host;
  checkIp();
});

$('toggleSite').addEventListener('change', (ev) => {
  const others = state.direct.filter((d) => !covers(d));
  saveDirect(ev.target.checked ? others : [...others, host.replace(/^www\./, '')]);
});

$('btnReload').addEventListener('click', async () => {
  await chrome.tabs.reload(activeTab.id);
  window.close();
});

function openView(id) {
  document.querySelectorAll('.view').forEach((v) => { v.hidden = v.id !== id; });
  if (id === 'viewServer') {
    $('host').value = state.server?.host || '';
    $('port').value = state.server?.port || 3128;
    $('host').focus();
  } else {
    document.querySelector(`#${id} [data-back]`)?.focus({ focusVisible: false });
  }
}

document.querySelectorAll('[data-open]').forEach((btn) => {
  btn.addEventListener('click', () => openView(btn.dataset.open));
});
document.querySelectorAll('[data-back]').forEach((btn) => {
  btn.addEventListener('click', () => openView('viewMain'));
});

$('serverForm').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  await send({ type: 'SAVE', patch: { server: { host: $('host').value.trim(), port: Number($('port').value) } } });
  openView('viewMain');
  if (state.on) checkIp();
});

async function init() {
  const [[tab], commands] = await Promise.all([
    chrome.tabs.query({ active: true, currentWindow: true }),
    chrome.commands.getAll()
  ]);
  activeTab = tab || null;
  host = getHostname(tab?.url);
  shortcut = commands.find((c) => c.name === 'toggle-vpn')?.shortcut || '';
  await send({ type: 'GET' });
  checkIp();
}

init();
