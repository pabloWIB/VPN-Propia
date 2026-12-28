# VPN Propia

Extensión para Chrome que te deja navegar con la IP de tu propio servidor. Se conecta y se desconecta con un clic, y eliges qué sitios la usan.

![Panel de VPN Propia: conectada, sitios sin VPN y servidor](docs/panel.png)

**Necesitas un servidor tuyo.** La extensión no incluye uno ni da acceso a una red de países. Navegas con el país donde esté tu servidor.

## Instalar

1. **Monta el servidor** con la [guía paso a paso](docs/servidor.md).
2. En esta página, pulsa **Code** y luego **Download ZIP**.
3. Descomprime el ZIP en una carpeta que no vayas a borrar. Chrome lee la extensión desde ahí.
4. Abre `chrome://extensions` y activa el **Modo de desarrollador**, arriba a la derecha.
5. Pulsa **Cargar descomprimida** y elige la carpeta donde está `manifest.json`.
6. Abre el panel, entra a **Servidor**, escribe la dirección y guarda.

Está probada en Chrome para Windows. Necesita Chrome 123 o más nuevo.

## Usar

| Qué quieres hacer | Cómo |
|---|---|
| Conectar o desconectar | El botón grande del panel o `Alt+Shift+V` |
| Dejar un sitio con tu conexión normal | Ábrelo y apaga **Usar en este sitio** |
| Ver o quitar esos sitios | **Sitios sin VPN** |
| Cambiar de servidor | **Servidor** |

El ícono de la barra se ve verde cuando está conectada y gris cuando no. Si una página ya estaba abierta, recárgala después de conectar.

`fiverr.com` va siempre con tu conexión normal, aunque la VPN esté conectada. No se puede cambiar desde el panel.

Conviene dejar tu banco y tus cuentas de trabajo en **Sitios sin VPN**: un cambio repentino de país puede activar una revisión de seguridad.

## Qué cubre y qué no

- **Solo cubre Chrome.** Las demás aplicaciones siguen con tu conexión normal.
- **No te hace anónimo.** Oculta tu IP a las páginas, pero el servidor está a tu nombre.
- **Algunas páginas la detectan.** Las IP de servidores suelen recibir más verificaciones, y los servicios de streaming las pueden bloquear.
- **Si el servidor falla, las páginas no cargan.** Chrome no vuelve solo a tu IP real: tienes que desconectar. Los sitios excluidos siguen funcionando.
- **Las videollamadas en Chrome pueden fallar** mientras está conectada, porque se limita WebRTC para que no muestre tu IP real.

Úsala según las leyes de tu país y los términos de cada página.

## Si algo no funciona

- **Dice «Sin respuesta»:** revisa que Tailscale esté abierto en tu computador y que el servidor esté encendido.
- **Dice «Falta tu servidor»:** entra a **Servidor** y escribe la dirección.
- **No conecta:** otra extensión de VPN o proxy puede tener el control. Desactívala.
- **El atajo no responde:** revísalo en `chrome://extensions/shortcuts`.
- **No funciona en incógnito:** en `chrome://extensions`, abre **Detalles** y activa **Permitir en modo de incógnito**.

## Privacidad

La extensión no usa analítica ni pide cuenta. Tu servidor y tu lista de sitios se guardan solo en tu navegador.

- **Al abrir el panel o cambiar la conexión** se consulta [ipinfo.io](https://ipinfo.io) para mostrar tu IP y tu país. Ese servicio ve la IP desde la que consultas.
- **El servidor de la guía** no guarda registro de las páginas que visitas.

| Permiso | Para qué se usa |
|---|---|
| `proxy` | Mandar el tráfico de Chrome por tu servidor |
| `privacy` | Evitar que WebRTC muestre tu IP real |
| `storage` | Guardar tu servidor y tus sitios |
| `activeTab` | Saber en qué sitio estás al abrir el panel |
| Acceso a `ipinfo.io` | Mostrar tu IP y tu país |

## Traer tus datos ya puestos

Es opcional. Crea `config.local.json` junto a `manifest.json` y la extensión lo usará hasta que cambies algo en el panel. Git lo ignora, así que no se sube.

```json
{
  "server": { "host": "100.64.0.10", "port": 3128 },
  "direct": ["mibanco.com"]
}
```

## Reportar un problema

Abre un [issue](https://github.com/pabloWIB/VPN-Propia/issues) con la versión de Chrome, los pasos y lo que pasó. Los issues son públicos: no pongas la IP de tu servidor.

## Licencia

[MIT](LICENSE). Íconos del panel: [Lucide](https://lucide.dev), licencia ISC.
