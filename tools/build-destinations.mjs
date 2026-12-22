import { access, readFile, writeFile } from "node:fs/promises";
import { renderDestinationEditorial, whatsappUrl } from "../lib/destination-editorial.mjs";
import { renderDestinationIndex } from "../lib/destination-index.mjs";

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

const personajes = new Map([
  ["Chente", "chente"],
  ["Diana", "diana"],
  ["Tenoch", "tenoch"],
]);

function planesDePersonajes(recomendaciones, galeria, path) {
  return recomendaciones.map(({ personaje, titulo, texto, fuente, foto: archivoFoto }) => {
    const imagen = personajes.get(personaje);
    if (!imagen || !titulo || !texto) throw new Error(`Recomendación inválida: ${personaje}`);
    const foto = galeria.find(imagen => imagen.archivo === archivoFoto);
    if (!foto) throw new Error(`Foto de recomendación inválida: ${path} ${titulo}`);
    return `        <section class="plan-personaje">
          <div class="personaje">
            <img src="/public/assets/characters/${imagen}-cutout.webp" alt="" loading="lazy" decoding="async">
            <div><p class="nota">Con ${esc(personaje)}</p><h3>${esc(titulo)}</h3></div>
          </div>
          <figure class="plan-media">
            <a href="${path}imagenes/${foto.archivo}" data-recommendation-photo aria-label="Ampliar foto de ${esc(foto.lugar)}"><img src="${path}imagenes/${foto.archivo}" alt="${esc(foto.lugar)}" width="${foto.ancho}" height="${foto.alto}" loading="lazy" decoding="async"></a>
            ${pieDeFoto(foto)}
          </figure>
          <p>${esc(texto)}</p>${fuente ? `\n          <p class="nota"><a href="${enlace(fuente.url)}">${esc(fuente.titulo)}</a></p>` : ""}
        </section>`;
  }).join("\n");
}

const sucursales = [
  ["Monterrey", "528117803429"],
  ["Guadalajara", "523334855963"],
];

function pieDeFoto({ lugar, titulo, autor, fuente, licencia }) {
  return `<figcaption><strong>${esc(lugar)}</strong>
            <span class="nota"><a href="${enlace(fuente)}">${esc(titulo)} · ${esc(autor)}</a> · <a href="${enlace(licencia)}">Licencia</a> · Versión WebP</span>
          </figcaption>`;
}

async function galeriaDeDestino(galeria, carpeta, path) {
  if (!galeria.length) throw new Error(`Galería vacía: ${path}`);
  const figuras = await Promise.all(galeria.map(async foto => {
    const { archivo, lugar, autor, ancho, alto } = foto;
    if (!/^(?:portada|galeria-[1-9]\d*)\.webp$/.test(archivo) || !lugar || !autor ||
        !Number.isInteger(ancho) || ancho < 1 || !Number.isInteger(alto) || alto < 1) {
      throw new Error(`Foto de galería inválida: ${path}`);
    }
    await access(new URL(`imagenes/${archivo}`, carpeta));
    const src = `${path}imagenes/${archivo}`;
    return `        <figure class="galeria-foto">
          <a href="${src}" data-gallery-photo aria-label="Ampliar foto de ${esc(lugar)}"><img src="${src}" alt="${esc(lugar)}" width="${ancho}" height="${alto}" loading="lazy" decoding="async"></a>
          ${pieDeFoto(foto)}
        </figure>`;
  }));
  return `    <section class="editorial-width editorial-band" id="galeria" aria-labelledby="galeria-titulo">
      <div class="section-heading editorial-heading"><h2 id="galeria-titulo">Galería</h2></div>
      <div class="galeria-grid">
${figuras.filter((_, index) => !galeria[index].soloRecomendacion).join("\n")}
      </div>
    </section>`;
}

function cartaTour({ titulo, duracion, descripcion, lugar, foto: archivoFoto }, destino, path, galeria) {
  if (!titulo?.trim() || !descripcion?.trim() || !duracion?.trim()) {
    throw new Error(`Actividad incompleta en ${destino}: ${titulo}`);
  }
  const mensaje = [
    `Hola, quiero pedir esta actividad en ${destino}: ${titulo}.`,
    lugar && `Zona de referencia: ${lugar}`,
    `Duración orientativa: ${duracion}`,
    `Descripción: ${descripcion}`,
    "¿Me ayudan a confirmar disponibilidad, precio final y punto de encuentro?",
  ].filter(Boolean).join("\n");
  const enlaces = sucursales.map(([nombre, numero]) => {
    const whatsapp = whatsappUrl(numero, mensaje);
    return `            <a class="tour-enlace" href="${enlace(whatsapp)}" target="_blank" rel="noopener noreferrer">WhatsApp ${nombre}</a>`;
  }).join("\n");
  const foto = galeria.find(imagen => imagen.archivo === archivoFoto);
  if (!foto) throw new Error(`Falta la foto de la actividad en ${destino}: ${titulo}`);
  return `        <li class="tour-carta">
          <figure class="tour-media">
            <img class="tour-cover" src="${path}imagenes/${foto.archivo}" alt="${esc(foto.lugar)}" width="${foto.ancho}" height="${foto.alto}" loading="lazy" decoding="async">
            ${pieDeFoto(foto)}
          </figure>
          <h3>${esc(titulo)}</h3>
          <p class="nota">Duración orientativa · ${esc(duracion)}</p>
          <p>${esc(descripcion)}</p>
          <a class="tour-quote" data-quote-activity="${esc(titulo)}" href="#cotiza">Añadir a la cotización</a>
          <details class="tour-whatsapp">
            <summary class="button button-primary">Pedir por WhatsApp</summary>
            <div class="tour-sucursales">
${enlaces}
            </div>
          </details>
        </li>`;
}

function toursDeDestino(tours, nombre, path, galeria) {
  const cuerpo = tours.length ? `      <p class="nota">Elige una sucursal para pedir la actividad. El asesor confirma la duración, el precio y la disponibilidad para tu fecha.</p>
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
      secciones.length < 2 || !temas?.length || !guia.itinerario?.length) {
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
    personajes: planesDePersonajes(recomendaciones, galeria, path),
  });
  await writeFile(new URL("index.html", folder), editorial);
}

const lista = guias.toSorted((a, b) => a.nombre.localeCompare(b.nombre, "es-MX"));
await writeFile(new URL("index.html", output), renderDestinationIndex({ lista, home, esc }));
const urls = ["/destinos/", ...lista.map(({ slug }) => `/destinos/${slug}/`)];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(path => `  <url><loc>https://www.deviaje.mx${path}</loc></url>`).join("\n")}
</urlset>
`;
await writeFile(new URL("sitemap.xml", output), sitemap);
console.log(`${guias.length} guías editoriales generadas.`);
