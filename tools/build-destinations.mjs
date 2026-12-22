import { access, readFile, writeFile } from "node:fs/promises";
import { renderDestinationEditorial, whatsappUrl } from "../lib/destination-editorial.mjs";

const source = new URL("../content/guias-destinos.json", import.meta.url);
const home = await readFile(new URL("../index.html", import.meta.url), "utf8");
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

const sucursales = [
  ["Monterrey", "528117803429"],
  ["Guadalajara", "523334855963"],
];

async function galeriaDeDestino(galeria, carpeta, path) {
  if (!galeria.length) throw new Error(`Galería vacía: ${path}`);
  const figuras = await Promise.all(galeria.map(async foto => {
    const { archivo, lugar, titulo, autor, licencia, fuente, ancho, alto } = foto;
    if (!/^(?:portada|galeria-[1-9]\d*)\.webp$/.test(archivo) || !lugar || !autor ||
        !Number.isInteger(ancho) || ancho < 1 || !Number.isInteger(alto) || alto < 1) {
      throw new Error(`Foto de galería inválida: ${path}`);
    }
    await access(new URL(`imagenes/${archivo}`, carpeta));
    const src = `${path}imagenes/${archivo}`;
    return `        <figure class="galeria-foto">
          <a href="${src}" data-gallery-photo aria-label="Ampliar foto de ${esc(lugar)}"><img src="${src}" alt="${esc(lugar)}" width="${ancho}" height="${alto}" loading="lazy" decoding="async"></a>
          <figcaption><strong>${esc(lugar)}</strong>
            <span class="nota"><a href="${enlace(fuente)}">${esc(titulo)} · ${esc(autor)}</a> · <a href="${enlace(licencia)}">Licencia</a> · Versión WebP</span>
          </figcaption>
        </figure>`;
  }));
  return `    <section class="editorial-width editorial-band" id="galeria" aria-labelledby="galeria-titulo">
      <div class="section-heading editorial-heading"><h2 id="galeria-titulo">Galería</h2></div>
      <div class="galeria-grid">
${figuras.join("\n")}
      </div>
    </section>`;
}

function cartaTour({ titulo, url, duracion, lugar, recomendacion }, destino, path, galeria) {
  const civitatis = new URL(url);
  if (civitatis.origin !== "https://www.civitatis.com" ||
      !/^\/(?:es|mx)\/[a-z0-9-]+\/[a-z0-9-]+\/$/.test(civitatis.pathname) ||
      !titulo || !lugar || !recomendacion) {
    throw new Error(`Tour inválido en ${destino}: ${titulo}`);
  }
  civitatis.searchParams.set("aid", "77918");
  const mensaje = [
    "Hola, vi este tour de Civitatis en deviaje.mx y me gustaría cotizarlo.",
    `Guía: ${destino}`,
    `Actividad: ${titulo}`,
    `Catálogo: ${lugar}`,
    `Ficha: ${civitatis.href}`,
    "¿Me ayudan a confirmar disponibilidad, precio final y punto de encuentro?",
  ].join("\n");
  const enlaces = sucursales.map(([nombre, numero]) => {
    const whatsapp = whatsappUrl(numero, mensaje);
    return `            <a class="tour-enlace" href="${enlace(whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp ${nombre}</a>`;
  }).join("\n");

  const foto = galeria.find(imagen => titulo.toLowerCase().includes(imagen.lugar.split(",")[0].toLowerCase()));
  return `        <li class="tour-carta">${foto ? `\n          <img class="tour-cover" src="${path}imagenes/${foto.archivo}" alt="${esc(foto.lugar)}" width="${foto.ancho}" height="${foto.alto}" loading="lazy" decoding="async">` : ""}
          <p class="nota">Civitatis · ${esc(lugar)}${duracion ? ` · ${esc(duracion)}` : ""}</p>
          <h3>${esc(titulo)}</h3>
          <p>${esc(recomendacion)}</p>
          <a class="button button-secondary" href="${enlace(civitatis.href)}" target="_blank" rel="sponsored noopener noreferrer">Ver actividad</a>
          <details class="tour-whatsapp">
            <summary class="button button-primary">Cotizar con un asesor</summary>
            <div class="tour-sucursales">
${enlaces}
            </div>
          </details>
        </li>`;
}

function toursDeDestino(tours, nombre, path, galeria) {
  const cuerpo = tours.length ? `      <p class="nota">Elige una actividad y una sucursal para abrir WhatsApp con la consulta preparada. El precio y la disponibilidad se confirman para tu fecha.</p>
      <ul class="tours-grid">
${tours.map(tour => cartaTour(tour, nombre, path, galeria)).join("\n")}
      </ul>` : `      <p>Consulta con un asesor por actividades en ${esc(nombre)}.</p>
      <div class="tour-sucursales">
${sucursales.map(([sucursal, numero]) => {
    const whatsapp = new URL(`https://wa.me/${numero}`);
    whatsapp.searchParams.set("text", `Hola, vi la guía de ${nombre} en deviaje.mx. ¿Me ayudan a cotizar actividades en el destino?`);
    return `        <a class="tour-enlace" href="${enlace(whatsapp.href)}" target="_blank" rel="noopener noreferrer">WhatsApp ${sucursal}</a>`;
  }).join("\n")}
      </div>`;
  return `    <section class="editorial-band editorial-tours" id="tours" aria-labelledby="tours-titulo">
      <div class="editorial-width">
        <div class="section-heading editorial-heading"><h2 id="tours-titulo">Tours y actividades</h2></div>
${cuerpo}
      </div>
    </section>`;

}

const slugs = new Set();
for (const guia of guias) {
  const { slug, nombre, descripcion, secciones, recomendaciones, galeria, tours, temas } = guia;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slugs.has(slug) || !descripcion ||
      secciones.length < 2 || !temas?.length) {
    throw new Error(`Ficha inválida o duplicada: ${slug}`);
  }
  slugs.add(slug);
  const path = `/destinos/${slug}/`;
  const folder = new URL(slug + "/", output);
  const portada = galeria.find(foto => foto.archivo === "portada.webp");
  if (!portada) throw new Error(`Falta la portada: ${slug}`);
  if (portada.ancho > 640) await access(new URL("imagenes/portada-640.webp", folder));
  const editorial = renderDestinationEditorial({
    guia, guias, home, esc, sucursales,
    galeria: await galeriaDeDestino(galeria, folder, path),
    tours: toursDeDestino(tours, nombre, path, galeria),
    personajes: planesDePersonajes(recomendaciones),
  });
  await writeFile(new URL("index.html", folder), editorial);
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
const urls = ["/destinos/", ...lista.map(({ slug }) => `/destinos/${slug}/`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(path => `  <url><loc>https://www.deviaje.mx${path}</loc></url>`).join("\n")}
</urlset>
`;
await writeFile(new URL("sitemap.xml", output), sitemap);
console.log(`${guias.length} guías editoriales generadas.`);
