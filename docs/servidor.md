# Montar el servidor

La extensión necesita un servidor tuyo. Las páginas verán la IP de ese servidor, así que el país depende de dónde lo contrates.

## Qué necesitas

- Un VPS con Linux y [Docker](https://docs.docker.com/engine/install/), en el país que quieras usar.
- Una cuenta de [Tailscale](https://tailscale.com). Crea una red privada y cifrada entre tu computador y el servidor.

## Pasos

1. **Instala Tailscale** en tu computador y en el servidor, con la misma cuenta. En el servidor:

   ```bash
   curl -fsSL https://tailscale.com/install.sh | sh
   sudo tailscale up
   ```

2. **Descarga el proyecto** en el servidor:

   ```bash
   git clone https://github.com/pabloWIB/VPN-Propia.git
   cd VPN-Propia/servidor
   ```

3. **Pon las direcciones de tu servidor** en `squid.conf`:

   ```bash
   sed -i "s/IP_DE_TAILSCALE/$(tailscale ip -4)/; s/IP_PUBLICA/$(curl -4s https://ifconfig.me)/" squid.conf
   ```

4. **Enciende el proxy:**

   ```bash
   docker compose up -d
   ```

5. **Anota la dirección** que vas a escribir en la extensión:

   ```bash
   tailscale ip -4
   ```

## Comprobar que funciona

Desde tu computador, con Tailscale abierto. Cambia `100.64.0.10` por la dirección del paso 5:

```bash
curl -x http://100.64.0.10:3128 https://ipinfo.io/country
```

Debe responder el código del país de tu servidor. Si no responde, mira el registro en el servidor con `docker logs vpn-proxy`.

## Seguridad

- **No cambies `http_port` por una IP pública.** El proxy no pide contraseña: su protección es que solo se llega a él por Tailscale. Abierto a internet, cualquiera podría navegar con tu IP.
- Todos los equipos de tu red de Tailscale pueden usarlo. Si compartes la red, limita el acceso desde sus reglas.
- El proxy no deja entrar a los servicios internos del servidor ni a otros equipos de tu red.

## Quitarlo

```bash
docker compose down
```
