import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, isAbsolute, join, normalize, relative, resolve } from "node:path";
import { Readable } from "node:stream";
import { getGoogleReviews, reviewRefreshIntervalDays } from "./lib/google-reviews.mjs";
import { createContactHandler } from "./discover-mexico/lib/server/contact-request.mjs";

const root = resolve(process.cwd());
const hasExplicitPort = Boolean(process.env.PORT);
const preferredPort = Number(process.env.PORT || 4173);
const host = process.env.HOST || "0.0.0.0";

const allowedRootFiles = new Set(["index.html", "styles.css", "script.js"]);
const allowedPublicPath = /^public[/\\]/;
const allowedDataPath = /^data[/\\].+\.json$/;
const legacyDestinationPaths = new Set(
  JSON.parse(readFileSync(new URL("./data/destinations.json", import.meta.url), "utf8"))
    .destinations.map(({ slug }) => `destinos/${slug}`),
);
const contactAssets = new Set(["/contact-form.css", "/contact-form.js"]);
const postContact = createContactHandler({ site: "deviaje" });
const staticPageRoutes = new Map([
  ["grupales/las-vegas-2027", "public/grupales/las-vegas-2027/index.html"],
  ["grupales/las-vegas-2027/estilos.css", "public/grupales/las-vegas-2027/estilos.css"],
  ["grupales/las-vegas-2027/las-vegas.webp", "public/grupales/las-vegas-2027/las-vegas.webp"],
  ["grupales/las-vegas-2027/foto-alex.jpg", "public/grupales/las-vegas-2027/foto-alex.jpg"],
  ["grupales/las-vegas-2027/foto-abraham.jpg", "public/grupales/las-vegas-2027/foto-abraham.jpg"],
  ["grupales/las-vegas-2027/planet-hollywood.webp", "public/grupales/las-vegas-2027/planet-hollywood.webp"],
  ["grupales/las-vegas-2027/monte-charleston.webp", "public/grupales/las-vegas-2027/monte-charleston.webp"],
  ["grupales/las-vegas-2027/fremont-street.webp", "public/grupales/las-vegas-2027/fremont-street.webp"],
  ["grupales/las-vegas-2027/letrero-las-vegas.webp", "public/grupales/las-vegas-2027/letrero-las-vegas.webp"],
  ["grupales/las-vegas-2027/premium-outlets.webp", "public/grupales/las-vegas-2027/premium-outlets.webp"],
  ["grupales/las-vegas-2027/sphere-las-vegas.webp", "public/grupales/las-vegas-2027/sphere-las-vegas.webp"],
  ["grupales/las-vegas-2027/allegiant.webp", "public/grupales/las-vegas-2027/allegiant.webp"],
  ["grupales/las-vegas-2027/autos-deportivos.webp", "public/grupales/las-vegas-2027/autos-deportivos.webp"],
  ["grupales/las-vegas-2027/big-apple.webp", "public/grupales/las-vegas-2027/big-apple.webp"],
  ["grupales/las-vegas-2027/blue-man.webp", "public/grupales/las-vegas-2027/blue-man.webp"],
  ["grupales/las-vegas-2027/cirque-ka.webp", "public/grupales/las-vegas-2027/cirque-ka.webp"],
  ["grupales/las-vegas-2027/cirque-o.webp", "public/grupales/las-vegas-2027/cirque-o.webp"],
  ["grupales/las-vegas-2027/helicoptero.webp", "public/grupales/las-vegas-2027/helicoptero.webp"],
  ["grupales/las-vegas-2027/high-roller.webp", "public/grupales/las-vegas-2027/high-roller.webp"],
  ["grupales/las-vegas-2027/mj-live.webp", "public/grupales/las-vegas-2027/mj-live.webp"],
  ["grupales/las-vegas-2027/mj-one.webp", "public/grupales/las-vegas-2027/mj-one.webp"],
  ["grupales/las-vegas-2027/mystere.webp", "public/grupales/las-vegas-2027/mystere.webp"],
  ["grupales/las-vegas-2027/strat.webp", "public/grupales/las-vegas-2027/strat.webp"],
  ["grupales/las-vegas-2027/torre-eiffel.webp", "public/grupales/las-vegas-2027/torre-eiffel.webp"],
  ["grupales/las-vegas-2027/vegas-show.webp", "public/grupales/las-vegas-2027/vegas-show.webp"],
  ["grupales/las-vegas-2027/chandelier.webp", "public/grupales/las-vegas-2027/chandelier.webp"],
  ["grupales/las-vegas-2027/cheesecake.webp", "public/grupales/las-vegas-2027/cheesecake.webp"],
  ["grupales/las-vegas-2027/chick-fil-a.webp", "public/grupales/las-vegas-2027/chick-fil-a.webp"],
  ["grupales/las-vegas-2027/din-tai-fung.webp", "public/grupales/las-vegas-2027/din-tai-fung.webp"],
  ["grupales/las-vegas-2027/earl.webp", "public/grupales/las-vegas-2027/earl.webp"],
  ["grupales/las-vegas-2027/eggslut.webp", "public/grupales/las-vegas-2027/eggslut.webp"],
  ["grupales/las-vegas-2027/five-guys.webp", "public/grupales/las-vegas-2027/five-guys.webp"],
  ["grupales/las-vegas-2027/ghost-donkey.webp", "public/grupales/las-vegas-2027/ghost-donkey.webp"],
  ["grupales/las-vegas-2027/hakkasan.webp", "public/grupales/las-vegas-2027/hakkasan.webp"],
  ["grupales/las-vegas-2027/hash-house.webp", "public/grupales/las-vegas-2027/hash-house.webp"],
  ["grupales/las-vegas-2027/hells-kitchen.webp", "public/grupales/las-vegas-2027/hells-kitchen.webp"],
  ["grupales/las-vegas-2027/in-n-out.webp", "public/grupales/las-vegas-2027/in-n-out.webp"],
  ["grupales/las-vegas-2027/legacy-club.webp", "public/grupales/las-vegas-2027/legacy-club.webp"],
  ["grupales/las-vegas-2027/liv.webp", "public/grupales/las-vegas-2027/liv.webp"],
  ["grupales/las-vegas-2027/mama-rabbit.webp", "public/grupales/las-vegas-2027/mama-rabbit.webp"],
  ["grupales/las-vegas-2027/marquee.webp", "public/grupales/las-vegas-2027/marquee.webp"],
  ["grupales/las-vegas-2027/mcdonalds.webp", "public/grupales/las-vegas-2027/mcdonalds.webp"],
  ["grupales/las-vegas-2027/mon-ami-gabi.webp", "public/grupales/las-vegas-2027/mon-ami-gabi.webp"],
  ["grupales/las-vegas-2027/nobu.webp", "public/grupales/las-vegas-2027/nobu.webp"],
  ["grupales/las-vegas-2027/omnia.webp", "public/grupales/las-vegas-2027/omnia.webp"],
  ["grupales/las-vegas-2027/on-the-record.webp", "public/grupales/las-vegas-2027/on-the-record.webp"],
  ["grupales/las-vegas-2027/ramsay-burger.webp", "public/grupales/las-vegas-2027/ramsay-burger.webp"],
  ["grupales/las-vegas-2027/ramsay-steak.webp", "public/grupales/las-vegas-2027/ramsay-steak.webp"],
  ["grupales/las-vegas-2027/secret-pizza.webp", "public/grupales/las-vegas-2027/secret-pizza.webp"],
  ["grupales/las-vegas-2027/shake-shack.webp", "public/grupales/las-vegas-2027/shake-shack.webp"],
  ["grupales/las-vegas-2027/ski-lodge.webp", "public/grupales/las-vegas-2027/ski-lodge.webp"],
  ["grupales/las-vegas-2027/tacos-el-gordo.webp", "public/grupales/las-vegas-2027/tacos-el-gordo.webp"],
  ["grupales/las-vegas-2027/tao.webp", "public/grupales/las-vegas-2027/tao.webp"],
  ["grupales/las-vegas-2027/vanderpump.webp", "public/grupales/las-vegas-2027/vanderpump.webp"],
  ["grupales/las-vegas-2027/white-castle.webp", "public/grupales/las-vegas-2027/white-castle.webp"],
  ["grupales/las-vegas-2027/xs.webp", "public/grupales/las-vegas-2027/xs.webp"],
  ["grupales/las-vegas-2027/yardbird.webp", "public/grupales/las-vegas-2027/yardbird.webp"],
  ["grupales/las-vegas-2027/zouk.webp", "public/grupales/las-vegas-2027/zouk.webp"],
  ["cuentas", "public/cuentas/index.html"],
  ["trabaja-con-nosotros", "public/trabaja-con-nosotros/index.html"],
  ["trabaja-con-nosotros/promotor-de-ventas", "public/trabaja-con-nosotros/promotor-de-ventas.html"],
  ["trabaja-con-nosotros/afiliado-independiente", "public/trabaja-con-nosotros/afiliado-independiente.html"],
  ["va-cotizaciones", "public/va-cotizaciones/index.html"],
  ["va-cotizaciones/aviso-de-privacidad", "public/va-cotizaciones/aviso-de-privacidad.html"],
  ["va-cotizaciones/terminos-de-uso", "public/va-cotizaciones/terminos-de-uso.html"],
]);

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".avif": "image/avif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
};

function isWithinRoot(filePath) {
  const pathFromRoot = relative(root, filePath);
  return pathFromRoot === "" || (!pathFromRoot.startsWith("..") && !isAbsolute(pathFromRoot));
}

function canServeStaticFile(filePath) {
  const pathFromRoot = relative(root, filePath);
  return allowedRootFiles.has(pathFromRoot) || allowedPublicPath.test(pathFromRoot) || allowedDataPath.test(pathFromRoot);
}

function resolveRequestPath(url) {
  const requestUrl = new URL(url, "http://localhost");
  if (contactAssets.has(requestUrl.pathname)) {
    return join(root, "discover-mexico", "public", requestUrl.pathname.slice(1));
  }
  const cleanPath = decodeURIComponent(requestUrl.pathname).replace(/^\/+/, "");
  if (cleanPath === "destinos" || cleanPath.startsWith("destinos/")) {
    const destinationPath = /^destinos(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?\/?$/.test(cleanPath)
      ? join(root, "public", cleanPath, "index.html")
      : /^destinos\/(?:fichas\.css|(?:editorial|catalogo)\.(?:css|js)|sitemap\.xml|[a-z0-9]+(?:-[a-z0-9]+)*\/imagenes\/(?:portada(?:-640)?|galeria-[1-9]\d*)\.webp)$/.test(cleanPath)
        ? join(root, "public", cleanPath)
        : null;
    if (destinationPath && existsSync(destinationPath)) return destinationPath;
    return legacyDestinationPaths.has(cleanPath.replace(/\/$/, "")) ? join(root, "index.html") : null;
  }
  const staticPage = staticPageRoutes.get(cleanPath.replace(/\/$/, ""));
  const normalized = normalize(staticPage || cleanPath || "index.html");
  const resolved = resolve(root, normalized);

  if (!isWithinRoot(resolved)) {
    return join(root, "index.html");
  }

  if (existsSync(resolved) && statSync(resolved).isDirectory()) {
    const directoryIndex = join(resolved, "index.html");
    return canServeStaticFile(directoryIndex) && existsSync(directoryIndex) && statSync(directoryIndex).isFile()
      ? directoryIndex
      : join(root, "index.html");
  }

  if (existsSync(resolved) && canServeStaticFile(resolved)) {
    return resolved;
  }

  return join(root, "index.html");
}

function isLocalRequest(request) {
  const address = request.socket.remoteAddress || "";
  return address === "::1" || address === "127.0.0.1" || address === "::ffff:127.0.0.1";
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(`${JSON.stringify(payload, null, 2)}\n`);
}

function start(port) {
  const server = createServer(async (request, response) => {
    const requestUrl = new URL(request.url || "/", "http://localhost");

    if (requestUrl.pathname === "/api/contact") {
      if (request.method !== "POST") {
        response.setHeader("Allow", "POST");
        sendJson(response, 405, { error: "METHOD_NOT_ALLOWED" });
        return;
      }
      const contactRequest = new Request(requestUrl, {
        method: "POST",
        headers: request.headers,
        body: Readable.toWeb(request),
        duplex: "half",
      });
      const result = await postContact(contactRequest);
      response.writeHead(result.status, Object.fromEntries(result.headers));
      response.end(await result.text());
      return;
    }

    if (requestUrl.pathname === "/api/google-reviews") {
      if (request.method !== "GET") {
        sendJson(response, 405, { error: "Method not allowed" });
        return;
      }

      const local = isLocalRequest(request);
      const forceRefresh = local && requestUrl.searchParams.get("refresh") === "1";
      const simulateError = local && requestUrl.searchParams.get("simulate_error") === "1";
      const result = await getGoogleReviews({ forceRefresh, simulateError });

      sendJson(response, 200, {
        ...result.data,
        meta: {
          status: result.status,
          stale: result.stale,
          available: result.available,
          refreshIntervalDays: reviewRefreshIntervalDays,
          manualRefreshAllowed: local,
        },
      });
      return;
    }

    const filePath = resolveRequestPath(request.url || "/");
    if (!filePath) {
      response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Página no encontrada.");
      return;
    }
    const extension = extname(filePath).toLowerCase();
    const contentType = mimeTypes[extension] || "application/octet-stream";

    response.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-store",
    });

    if (request.method === "HEAD") {
      response.end();
      return;
    }
    const stream = createReadStream(filePath);
    stream.on("error", () => response.destroy());
    stream.pipe(response);
  });

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE" && !hasExplicitPort && port < preferredPort + 20) {
      start(port + 1);
      return;
    }
    throw error;
  });

  server.listen(port, host, () => {
    console.log(`deviaje local: http://localhost:${port}`);
  });
}

start(preferredPort);
