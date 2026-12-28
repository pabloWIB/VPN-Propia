// VPN Propia - manda el tráfico de Chrome por el proxy de tu servidor

const LOCAL = ['<local>', '10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16', '100.64.0.0/10', '*.ts.net'];

// Siempre con la conexión normal: no se puede cambiar desde el panel
const ALWAYS_DIRECT = ['fiverr.com', 'fiverr-res.cloudinary.com'];

// config.local.json es opcional y no se sube al repo: sirve para traer tus datos ya puestos
async function getDefaults() {
  try {
    return await (await fetch(chrome.runtime.getURL('config.local.json'))).json();
  } catch {
    return {};
  }
}

async function getConfig() {
  const saved = await chrome.storage.local.get(['server', 'direct']);
  const defaults = saved.server && saved.direct ? {} : await getDefaults();
  return {
    server: saved.server || defaults.server || null,
    direct: saved.direct || defaults.direct || []
  };
}

async function isOn() {
  const { value, levelOfControl } = await chrome.proxy.settings.get({});
  return levelOfControl === 'controlled_by_this_extension' && value.mode === 'fixed_servers';
}

async function paint() {
  const name = (await isOn()) ? 'on' : 'off';
  await chrome.action.setIcon({ path: { 16: `icons/${name}16.png`, 48: `icons/${name}48.png`, 128: `icons/${name}128.png` } });
  await chrome.action.setTitle({ title: name === 'on' ? 'VPN conectada' : 'VPN desconectada' });
}

async function setOn(on) {
  const webrtc = chrome.privacy.network.webRTCIPHandlingPolicy;
  if (on) {
    const { server, direct } = await getConfig();
    if (!server) throw new Error('Falta el servidor');
    const singleProxy = { scheme: 'http', host: server.host, port: server.port };
    const bypassList = [...LOCAL, ...[...ALWAYS_DIRECT, ...direct].flatMap((d) => [d, `*.${d}`])];
    await chrome.proxy.settings.set({ scope: 'regular', value: { mode: 'fixed_servers', rules: { singleProxy, bypassList } } });
    // Sin esto, WebRTC puede mostrar la IP real
    await webrtc.set({ value: 'disable_non_proxied_udp' });
  } else {
    await chrome.proxy.settings.clear({ scope: 'regular' });
    await webrtc.clear({});
  }
  await paint();
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
  (async () => {
    try {
      if (msg.type === 'SET') await setOn(msg.on);
      if (msg.type === 'SAVE') {
        await chrome.storage.local.set(msg.patch);
        if (await isOn()) await setOn(true);
      }
      reply({ on: await isOn(), always: ALWAYS_DIRECT, ...(await getConfig()) });
    } catch (err) {
      reply({ on: await isOn(), always: ALWAYS_DIRECT, ...(await getConfig()), error: String(err) });
    }
  })();
  return true;
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command === 'toggle-vpn') await setOn(!(await isOn())).catch(() => {});
});

chrome.proxy.settings.onChange.addListener(paint);
chrome.runtime.onStartup.addListener(paint);
// Al actualizar, vuelve a aplicar la lista de sitios directos si ya estaba conectada
chrome.runtime.onInstalled.addListener(async () => {
  if (await isOn()) await setOn(true).catch(() => {});
  await paint();
});
