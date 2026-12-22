import { access, mkdir, readFile, writeFile } from "node:fs/promises";

const source = new URL("../content/guias-destinos.json", import.meta.url);
const output = new URL("../public/destinos/", import.meta.url);
const guias = JSON.parse(await readFile(source, "utf8"));
const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const esc = value => String(value).replace(/[&<>"']/g, char => entities[char]);

function enlace(url) {
  if (new URL(url).protocol !== "https:") throw new Error("Se requiere un enlace HTTPS para el crédito.");
  return esc(url);
}

function pagina(titulo, descripcion, path, cuerpo) {
  return `<!doctype html>
<html lang="es-MX">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(titulo)} | deviaje.mx</title>
  <meta name="description" content="${esc(descripcion)}">
  <link rel="canonical" href="https://www.deviaje.mx${path}">
  <link rel="icon" href="/public/assets/brand/mark-orange.png">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/destinos/fichas.css">
</head>
<body>
  <header class="site-header is-scrolled guia-cabecera">
    <a class="brand" href="/" aria-label="deviaje, inicio"><img src="/public/assets/brand/logo-black.png" alt="deviaje"></a>
    <a href="/#contacto">Contacto</a>
  </header>
  <main class="guia">
${cuerpo}
  </main>
</body>
</html>
`;
}

const slugs = new Set();
for (const { slug, nombre, alcance, descripcion, secciones, imagen } of guias) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug) || !descripcion || !secciones.length) {
    throw new Error(`Ficha inválida o duplicada: ${slug}`);
  }
  slugs.add(slug);
  const path = `/destinos/${slug}/`;
  const folder = new URL(slug + "/", output);
  const foto = imagen ? `    <figure>
      <img src="${path}imagenes/portada.webp" alt="${esc(imagen.alt)}">
      <figcaption><a href="${enlace(imagen.fuente)}">${esc(imagen.credito)}</a>${imagen.licencia ? ` · <a href="${enlace(imagen.licencia)}">Licencia</a>` : ""}</figcaption>
    </figure>` : "";
  if (imagen) await access(new URL("imagenes/portada.webp", folder));
  const detalles = secciones.map(({ titulo, texto, puntos = [] }) => `    <section class="guia-seccion">
      <h2>${esc(titulo)}</h2>${texto ? `\n      <p>${esc(texto)}</p>` : ""}
      <ul>
${puntos.map(punto => `        <li>${esc(punto)}</li>`).join("\n")}
      </ul>
    </section>`).join("\n");
  const cuerpo = `    <nav aria-label="Ubicación"><a class="guia-volver" href="/destinos/">← Todos los destinos</a></nav>
    <div class="guia-portada">
      <p class="guia-alcance">${esc(alcance)}</p>
      <h1>${esc(nombre)}</h1>
      <p>${esc(descripcion)}</p>
    </div>${foto ? "\n" + foto : ""}
${detalles}`;
  await mkdir(folder, { recursive: true });
  await writeFile(new URL("index.html", folder), pagina(nombre, descripcion, path, cuerpo));
}

const lista = guias.toSorted((a, b) => a.nombre.localeCompare(b.nombre, "es-MX"));
const descripcion = "Explora las guías de viaje de deviaje y encuentra ideas para planear tu próximo viaje.";
const cuerpo = `    <div class="guia-portada"><h1>Destinos</h1><p>${descripcion}</p></div>
    <ul class="guia-lista">
${lista.map(({ nombre, slug, alcance }) => `      <li><a href="/destinos/${slug}/">${esc(nombre)}<small>${esc(alcance)}</small></a></li>`).join("\n")}
    </ul>`;
await writeFile(new URL("index.html", output), pagina("Destinos", descripcion, "/destinos/", cuerpo));
console.log(`${guias.length} guías generadas.`);
