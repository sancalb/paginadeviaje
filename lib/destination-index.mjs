import { institutionalDestinationChrome } from "./destination-editorial.mjs";

const experiencias = new Map([
  ["ciudad", "Ciudades"],
  ["cultura", "Cultura e historia"],
  ["cultura-maya", "Cultura maya"],
  ["desierto", "Desierto"],
  ["entretenimiento", "Entretenimiento"],
  ["gastronomia", "Gastronomía"],
  ["montana", "Montaña"],
  ["naturaleza", "Naturaleza"],
  ["playa", "Playa"],
]);
const region = "varios-paises";
const ubicacion = destino => destino.pais && destino.pais !== destino.nombre
  ? destino.pais
  : destino.pais ? "Guía de país" : "Región · varios países";

function foto(destino, esc, portada = false) {
  const original = destino.galeria.find(imagen => imagen.archivo === "portada.webp");
  const carpeta = `/destinos/${destino.slug}/imagenes/`;
  const src = carpeta + "portada.webp";
  const adaptable = original.ancho > 640;
  const sizes = portada ? "100vw" : "(max-width: 600px) 92vw, (max-width: 900px) 45vw, 30vw";
  return `<img src="${adaptable && !portada ? carpeta + "portada-640.webp" : src}"${adaptable ? ` srcset="${carpeta}portada-640.webp 640w, ${src} ${original.ancho}w" sizes="${sizes}"` : ""} width="${original.ancho}" height="${original.alto}" alt="${portada ? esc(original.lugar) : ""}" ${portada ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}

export function renderDestinationIndex({ lista, home, esc }) {
  const { header, footer } = institutionalDestinationChrome(home);
  const hero = lista.find(destino => destino.slug === "punta-cana");
  const canonical = "https://www.deviaje.mx/destinos/";
  const titulo = "Destinos para tu próximo viaje | deviaje.mx";
  const descripcion = "Explora destinos con guías de viaje, recomendaciones, galerías y actividades. Encuentra ideas por país o por tipo de experiencia.";
  const paises = [...new Set(lista.map(destino => destino.pais).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, "es-MX"));
  const tipos = new Set(lista.flatMap(destino => destino.temas));
  const opciones = [...experiencias].filter(([id]) => tipos.has(id));
  const cards = lista.map(destino => {
    const temas = destino.temas.filter(id => experiencias.has(id));
    const etiquetas = temas.map(id => experiencias.get(id));
    return `        <li data-destino data-pais="${esc(destino.pais ?? region)}" data-experiencias="${esc(temas.join(" "))}" data-busqueda="${esc([destino.nombre, destino.pais ?? "Región varios países", ...etiquetas].join(" "))}">
          <a class="catalogo-tarjeta" href="/destinos/${destino.slug}/" aria-labelledby="destino-${destino.slug}">
            <div class="catalogo-foto">${foto(destino, esc)}</div>
            <div class="catalogo-contenido">
              <p class="eyebrow">${esc(ubicacion(destino))}</p>
              <h3 id="destino-${destino.slug}">${esc(destino.nombre)}</h3>
              <p class="catalogo-etiquetas">${esc(etiquetas.join(" · "))}</p>
              <span class="catalogo-flecha" aria-hidden="true">↗</span>
            </div>
          </a>
        </li>`;
  }).join("\n");

  return `<!doctype html>
<html lang="es-MX">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(titulo)}</title>
  <meta name="description" content="${esc(descripcion)}">
  <meta name="theme-color" content="#FF5C34">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_MX">
  <meta property="og:title" content="${esc(titulo)}">
  <meta property="og:description" content="${esc(descripcion)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="https://www.deviaje.mx/destinos/${hero.slug}/imagenes/portada.webp">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="/public/assets/brand/mark-orange.png">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/destinos/editorial.css">
  <link rel="stylesheet" href="/destinos/catalogo.css">
  <script src="/destinos/editorial.js" defer></script>
  <script src="/destinos/catalogo.js" defer></script>
</head>
<body class="destination-editorial">
  <a class="editorial-skip" href="#contenido">Ir al contenido</a>
  ${header}
  <main id="contenido">
    <section class="hero editorial-hero catalogo-hero" aria-labelledby="destinos-titulo">
      <div class="hero-media">${foto(hero, esc, true)}</div>
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="hero-inner">
        <div class="hero-copy">
          <h1 id="destinos-titulo">Destinos</h1>
          <p class="hero-lede">Encuentra ideas para tu próximo viaje.</p>
          <div class="hero-actions"><a class="button button-primary" href="#explorar">Explorar destinos</a></div>
        </div>
      </div>
      <a class="catalogo-credito" href="/destinos/${hero.slug}/#galeria">Punta Cana · Galería y créditos</a>
    </section>

    <section id="explorar" class="editorial-width catalogo-resultados" aria-labelledby="explorar-titulo">
      <div class="section-heading editorial-heading">
        <h2 id="explorar-titulo">Explora el catálogo</h2>
      </div>
      <form class="catalogo-filtros" role="search" aria-label="Buscar y filtrar destinos" hidden>
        <div class="catalogo-campo">
          <label for="catalogo-busqueda">Buscar destino</label>
          <input id="catalogo-busqueda" type="search" name="q" placeholder="Punta Cana, Japón, playa…" autocomplete="off">
        </div>
        <div class="catalogo-campo">
          <label for="catalogo-pais">País</label>
          <select id="catalogo-pais" name="pais">
            <option value="">Todos los países</option>
${paises.map(pais => `            <option value="${esc(pais)}">${esc(pais)}</option>`).join("\n")}
${lista.some(destino => !destino.pais) ? `            <option value="${region}">Varios países</option>` : ""}
          </select>
        </div>
        <div class="catalogo-campo">
          <label for="catalogo-tipo">Tipo de experiencia</label>
          <select id="catalogo-tipo" name="tipo">
            <option value="">Todas las experiencias</option>
${opciones.map(([id, nombre]) => `            <option value="${id}">${esc(nombre)}</option>`).join("\n")}
          </select>
        </div>
        <button class="button button-secondary" type="reset">Limpiar filtros</button>
      </form>
      <p class="catalogo-conteo" role="status" aria-live="polite">${lista.length} destinos</p>
      <p class="catalogo-vacio" hidden>Prueba otro término o cambia los filtros.</p>
      <ul class="catalogo-grid">
${cards}
      </ul>
    </section>
  </main>
  ${footer}
</body>
</html>
`;
}
