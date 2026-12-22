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
  <link rel="stylesheet" href="/destinos/fichas.css">
</head>
<body>
  <header class="bar">
    <div class="guia bar-inner">
      <a class="brand" href="/" aria-label="deviaje.mx, inicio">deviaje<span>.mx</span></a>
      <a class="contacto" href="/#contacto">Habla con tu asesor</a>
    </div>
  </header>
  <main class="guia">
${cuerpo}
  </main>
</body>
</html>
`;
}

const personajes = new Map([
  ["Chente", "chente"],
  ["Diana", "diana"],
  ["Tenoch", "tenoch"],
]);

function planesDePersonajes(recomendaciones) {
  return recomendaciones.map(({ personaje, titulo, texto, fuente }) => {
    const imagen = personajes.get(personaje);
    if (!imagen || !titulo || !texto) throw new Error(`Recomendación inválida: ${personaje}`);
    return `        <section class="plan-personaje">
          <div class="personaje">
            <img src="/public/assets/characters/${imagen}-cutout.webp" alt="" loading="lazy" decoding="async">
            <div><p class="nota">Con ${esc(personaje)}</p><h3>${esc(titulo)}</h3></div>
          </div>
          <p>${esc(texto)}</p>${fuente ? `\n          <p class="nota"><a href="${enlace(fuente.url)}">${esc(fuente.titulo)}</a></p>` : ""}
        </section>`;
  }).join("\n");
}

const slugs = new Set();
for (const { slug, nombre, alcance, descripcion, secciones, imagen, recomendaciones } of guias) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug) || !descripcion || !secciones.length) {
    throw new Error(`Ficha inválida o duplicada: ${slug}`);
  }
  slugs.add(slug);
  const path = `/destinos/${slug}/`;
  const folder = new URL(slug + "/", output);
  const foto = imagen ? `      <img src="${path}imagenes/portada.webp" alt="${esc(imagen.alt)}" decoding="async">` : "";
  const credito = imagen ? `      <figcaption class="nota"><a href="${enlace(imagen.fuente)}">${esc(imagen.credito)}</a>${imagen.licencia ? ` · <a href="${enlace(imagen.licencia)}">Licencia</a>` : ""}</figcaption>` : "";
  if (imagen) await access(new URL("imagenes/portada.webp", folder));
  const detalles = secciones.map(({ titulo, texto, puntos = [] }, index) => {
    const consejos = titulo === "Antes de salir";
    const personaje = consejos ? ["minerva", "Minerva"] : ["frida", "Frida"];
    const elementos = puntos.map(punto => {
      const corte = punto.indexOf(". ");
      const titulo = corte === -1 ? "" : punto.slice(0, corte);
      const contenido = corte === -1 ? punto : punto.slice(corte + 2);
      if (consejos && titulo) return `<li><details><summary>${esc(titulo)}</summary><p>${esc(contenido)}</p></details></li>`;
      return titulo ? `<li><h4>${esc(titulo)}</h4><p>${esc(contenido)}</p></li>` : `<li><p>${esc(punto)}</p></li>`;
    });
    return `        <section id="seccion-${index + 1}" class="guia-seccion${consejos ? " consejos" : ""}">
          <div class="personaje">
            <img src="/public/assets/characters/${personaje[0]}-cutout.webp" alt="" loading="lazy" decoding="async">
            <div><p class="nota">Con ${personaje[1]}</p><h3>${esc(titulo)}</h3></div>
          </div>${texto ? `\n          <p>${esc(texto)}</p>` : ""}
          <ul>${elementos.map(elemento => `\n            ${elemento}`).join("")}
          </ul>
        </section>`;
  }).join("\n");
  const cuerpo = `    <section class="guia-portada" aria-labelledby="destino">
      <div><p class="guia-alcance">Guía de viaje</p><h1 id="destino">${esc(nombre)}</h1><p>${esc(alcance)}</p></div>
      <img class="explorador" src="/public/assets/characters/diego-cutout.webp" alt="Diego, el Explorador de Destinos" decoding="async">
    </section>
    <nav class="secciones" aria-label="Secciones de la guía">
      <a href="/destinos/">← Todos los destinos</a>
      <a href="#guia">Guía del destino</a>
${secciones.map(({ titulo }, index) => `      <a href="#seccion-${index + 1}">${esc(titulo)}</a>`).join("\n")}
      <a href="#mas-planes">Más planes</a>
    </nav>
    <article class="ficha" id="guia" aria-labelledby="guia-titulo">
      <figure class="foto">
        <div class="foto-portada">
${foto}
          <div><h2 id="guia-titulo">Guía de ${esc(nombre)}</h2><p>${esc(descripcion)}</p></div>
        </div>
${credito}
      </figure>
      <div class="guia-contenido">
${detalles}
      </div>
    </article>
    <section class="mas-planes" id="mas-planes" aria-labelledby="mas-planes-titulo">
      <h2 id="mas-planes-titulo">Más planes para tu viaje</h2>
      <div class="planes-grid">
${planesDePersonajes(recomendaciones)}
      </div>
    </section>`;
  await mkdir(folder, { recursive: true });
  await writeFile(new URL("index.html", folder), pagina(nombre, descripcion, path, cuerpo));
}

const lista = guias.toSorted((a, b) => a.nombre.localeCompare(b.nombre, "es-MX"));
const descripcion = "Explora las guías de viaje de deviaje y encuentra ideas para planear tu próximo viaje.";
const cuerpo = `    <section class="guia-portada" aria-labelledby="destinos-titulo">
      <div><h1 id="destinos-titulo">Destinos</h1><p>${descripcion}</p></div>
      <img class="explorador" src="/public/assets/characters/diego-cutout.webp" alt="Diego, el Explorador de Destinos" decoding="async">
    </section>
    <ul class="guia-lista">
${lista.map(({ nombre, slug, alcance }) => `      <li><a href="/destinos/${slug}/">${esc(nombre)}<small>${esc(alcance)}</small></a></li>`).join("\n")}
    </ul>`;
await writeFile(new URL("index.html", output), pagina("Destinos", descripcion, "/destinos/", cuerpo));
console.log(`${guias.length} guías generadas.`);
