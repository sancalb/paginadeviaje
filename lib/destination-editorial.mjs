const origin = "https://www.deviaje.mx";
const sections = [
  ["guia", "Descubre el destino"],
  ["seccion-1", "Qué hacer"],
  ["itinerario", "Cómo organizar el viaje"],
  ["seccion-2", "Antes de viajar"],
  ["mas-planes", "Más experiencias"],
  ["galeria", "Galería"],
  ["tours", "Tours y actividades"],
  ["cotiza", "Cotizar"],
];

function fragmento(home, patron) {
  const html = home.match(patron)?.[0];
  if (!html) throw new Error("No se encontró un componente institucional en index.html.");
  return html.replace(/src="public\//g, 'src="/public/').replace(/href="#([^"]+)"/g, 'href="/#$1"');
}

export function institutionalDestinationChrome(home, contacto = "/#contacto") {
  const header = fragmento(home, /<header class="site-header"[^>]*>[\s\S]*?<\/header>/)
    .replace('href="/#inicio"', 'href="/"')
    .replace('href="/#contacto">Asesor', `href="${contacto}">Asesor`)
    .replace('href="/#contacto">Contacto', `href="${contacto}">Habla con un asesor`)
    .replace('aria-controls="main-nav" data-menu-toggle', 'aria-controls="main-nav" aria-label="Menú" data-menu-toggle');
  const footer = fragmento(home, /<footer class="site-footer">[\s\S]*?<\/footer>/);
  return { header, footer };
}

export function whatsappUrl(numero, mensaje) {
  const url = new URL(`https://wa.me/${numero}`);
  url.searchParams.set("text", mensaje);
  return url.href;
}

function titulo(esc, texto, id, leyenda = "") {
  return `<div class="section-heading editorial-heading">
    ${leyenda ? `<p class="eyebrow">${esc(leyenda)}</p>` : ""}
    <h2 id="${id}">${esc(texto)}</h2>
  </div>`;
}

function notas({ puntos = [], texto }, esc) {
  return `${texto ? `<p>${esc(texto)}</p>` : ""}${puntos.map(punto => {
    const separador = punto.indexOf(". ");
    const nombre = separador === -1 ? "" : punto.slice(0, separador);
    const descripcion = separador === -1 ? punto : punto.slice(separador + 2);
    return `<article class="editorial-tip">
      ${nombre ? `<h3>${esc(nombre)}</h3>` : ""}
      <p>${esc(descripcion)}</p>
    </article>`;
  }).join("\n")}`;
}

function actividades(actividades, fotos, path, esc) {
  return actividades.map(punto => {
    const separador = punto.indexOf(". ");
    const nombre = separador === -1 ? punto : punto.slice(0, separador);
    const descripcion = separador === -1 ? "" : punto.slice(separador + 2);
    const foto = fotos.find(item => item.lugar.toLowerCase().startsWith(nombre.toLowerCase()));
    return `<article class="editorial-experience${foto ? " tiene-foto" : ""}">
      ${foto ? `<img src="${path}imagenes/${foto.archivo}" alt="${esc(foto.lugar)}" width="${foto.ancho}" height="${foto.alto}" loading="lazy" decoding="async">` : ""}
      <div><h3>${esc(nombre)}</h3>${descripcion ? `<p>${esc(descripcion)}</p>` : ""}</div>
    </article>`;
  }).join("\n");
}

function sugerirRelacionados(guia, guias) {
  const temas = new Map(guia.temas.map((tema, indice) => [tema, indice === 0 ? 3 : 1]));
  return guias.filter(candidata => candidata.slug !== guia.slug).map(candidata => {
    const coincidencias = candidata.temas.reduce((total, tema, indice) =>
      total + (temas.has(tema) ? temas.get(tema) + (indice === 0 ? 2 : 0) : 0), 0);
    const pais = guia.pais && guia.pais === candidata.pais ? 4 : 0;
    return { slug: candidata.slug, peso: coincidencias + pais };
  }).filter(candidata => candidata.peso > 0)
    .sort((a, b) => b.peso - a.peso).slice(0, 3).map(candidata => candidata.slug);
}

function cotizacionDeDestino({ guia, sucursales, esc }) {
  const destino = guia.nombre;
  const enlaceWhatsapp = whatsappUrl(sucursales[0][1], `Hola, quisiera cotizar un viaje a ${destino} con deviaje.mx.`);
  const servicios = ["Vuelos", "Hospedaje", "Traslados", "Actividades"];
  return `    <section class="editorial-band editorial-quote" id="cotiza" aria-labelledby="cotiza-titulo">
      <div class="editorial-width">
        ${titulo(esc, `Cotiza tu viaje a ${destino}`, "cotiza-titulo")}
        <div class="quote-layout">
          <div class="quote-guide">
            <article><h3>Cómo plantear el viaje</h3><p>${esc(guia.cotizacion.propuesta)}</p></article>
            <article><h3>Qué confirmar antes de reservar</h3><p>${esc(guia.cotizacion.confirmar)}</p></article>
          </div>
          <div class="quote-panel">
            <form data-destination-quote data-destination="${esc(destino)}" hidden>
              <h3>Datos para la cotización</h3>
              <p>Prepara la solicitud y envíala a un asesor por WhatsApp.</p>
              <div class="quote-fields">
                <label>Ciudad de salida<input name="origen" required maxlength="80" autocomplete="off"></label>
                <label>Sucursal<select name="sucursal">${sucursales.map(([nombre, numero]) => `<option value="${esc(numero)}">${esc(nombre)}</option>`).join("")}</select></label>
                <label>Fecha de ida<input type="date" name="ida"></label>
                <label>Fecha de regreso<input type="date" name="regreso"></label>
                <label>Adultos<input name="adultos" type="number" min="1" max="99" value="2" required inputmode="numeric"></label>
                <label>Menores<input name="menores" type="number" min="0" max="99" value="0" required inputmode="numeric"></label>
                <label>Habitaciones<input name="habitaciones" type="number" min="1" max="99" inputmode="numeric"></label>
                <label>Fechas<select name="flexibilidad"><option>Por confirmar</option><option>Flexibles</option><option>Fijas</option></select></label>
              </div>
              <fieldset class="quote-options"><legend>Servicios a cotizar</legend>${servicios.map(servicio => `<label><input type="checkbox" name="servicio" value="${servicio}"> ${servicio}</label>`).join("")}</fieldset>
              <label>Actividad de esta guía<select name="actividad"><option value="">Por definir</option>${guia.tours.map(tour => `<option>${esc(tour.titulo)}</option>`).join("")}</select></label>
              <label>Notas <small>(opcional)</small><textarea name="notas" maxlength="300" rows="2" placeholder="Edades de menores, presupuesto o preferencias"></textarea></label>
              <div class="quote-actions">
                <button class="button button-primary" type="submit">Continuar por WhatsApp</button>
                <button class="button button-secondary" data-copy-quote type="button">Copiar solicitud</button>
              </div>
              <p class="quote-status" role="status" data-quote-status></p>
              <textarea data-quote-preview readonly hidden rows="7" aria-label="Solicitud para copiar"></textarea>
            </form>
            <noscript><a class="button button-primary" href="${esc(enlaceWhatsapp)}">Cotizar por WhatsApp</a></noscript>
          </div>
        </div>
      </div>
    </section>`;
}

export function renderDestinationEditorial({ guia, guias, home, esc, galeria, tours, personajes, sucursales }) {
  const { nombre, descripcion, imagen, slug, pais, editorial = {} } = guia;
  const path = `/destinos/${slug}/`;
  const cover = guia.galeria.find(foto => foto.archivo === "portada.webp");
  const srcset = cover.ancho > 640
    ? ` srcset="${path}imagenes/portada-640.webp 640w, ${path}imagenes/portada.webp ${cover.ancho}w" sizes="100vw"`
    : "";
  const complementaria = guia.galeria.find(foto => foto.archivo === editorial.fotoComplementaria) ??
    guia.galeria.find(foto => foto.archivo !== cover.archivo) ?? cover;
  const [planes, consejos] = guia.secciones;
  const frida = planes.puntos.find(punto => editorial.recomendacionFrida && punto.startsWith(editorial.recomendacionFrida)) ??
    planes.puntos.find(punto => /museo|históri|catedral|templo|arqueol|cultura|mercado|galería|centro/i.test(punto.split(". ")[0])) ??
    planes.puntos[0];
  const ubicacion = pais && pais !== nombre ? pais : guia.alcance;
  const { header, footer } = institutionalDestinationChrome(home, "#planea");
  const consultas = sucursales.map(([nombreSucursal, numero]) =>
    `<a class="button button-secondary" href="${esc(whatsappUrl(numero, `Hola, quiero planear mi viaje a ${nombre}. ¿Me pueden ayudar?`))}" target="_blank" rel="noopener noreferrer">WhatsApp ${esc(nombreSucursal)}</a>`
  ).join("\n");
  const relacionados = (editorial.relacionados ?? sugerirRelacionados(guia, guias)).map(id => {
    const destino = guias.find(x => x.slug === id);
    if (!destino || destino === guia) throw new Error(`Destino relacionado inválido: ${id}`);
    return `<a class="editorial-related-card" href="/destinos/${id}/">
      <img src="/destinos/${id}/imagenes/portada.webp" alt="" loading="lazy" decoding="async">
      <span>${esc(destino.nombre)} <span aria-hidden="true">↗</span></span>
    </a>`;
  }).join("\n");
  const seoTitle = `${nombre}: qué hacer y cómo planear tu viaje | deviaje.mx`;
  const seoDescription = guia.descripcion;
  const canonical = origin + path;
  const imageUrl = canonical + "imagenes/portada.webp";
  const structured = JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "TouristDestination", name: nombre, description: descripcion, url: canonical, image: imageUrl,
        ...(pais && pais !== nombre ? { containedInPlace: { "@type": "Country", name: pais } } : {}) },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Inicio", item: origin },
        { "@type": "ListItem", position: 2, name: "Destinos", item: origin + "/destinos/" },
        { "@type": "ListItem", position: 3, name: nombre, item: canonical },
      ] },
    ],
  }).replaceAll("<", "\\u003c");

  return `<!doctype html>
<html lang="es-MX">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(seoTitle)}</title>
  <meta name="description" content="${esc(seoDescription)}">
  <meta name="theme-color" content="#FF5C34">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="es_MX">
  <meta property="og:title" content="${esc(seoTitle)}">
  <meta property="og:description" content="${esc(seoDescription)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${imageUrl}">
  <meta property="og:image:alt" content="${esc(imagen.alt)}">
  <link rel="canonical" href="${canonical}">
  <link rel="icon" href="/public/assets/brand/mark-orange.png">
  <link rel="stylesheet" href="/styles.css">
  <link rel="stylesheet" href="/destinos/editorial.css?v=cotizacion">
  <script type="application/ld+json">${structured}</script>
  <script src="/destinos/editorial.js?v=cotizacion" defer></script>
</head>
<body class="destination-editorial">
  <a class="editorial-skip" href="#contenido">Ir al contenido</a>
  ${header}
  <main id="contenido">
    <section class="hero editorial-hero" aria-labelledby="destino">
      <div class="hero-media"><img src="${path}imagenes/portada.webp"${srcset} alt="${esc(imagen.alt)}" width="${cover.ancho}" height="${cover.alto}" fetchpriority="high"></div>
      <div class="hero-overlay" aria-hidden="true"></div>
      <div class="hero-inner">
        <div class="hero-copy">
          <a class="editorial-back" href="/destinos/">← Todos los destinos</a>
          <p class="eyebrow">${esc(ubicacion)}</p>
          <h1 id="destino">${esc(nombre)}</h1>
          <p class="hero-lede">${esc(editorial.introduccion ?? descripcion.split(". ")[0].replace(/\.$/, "") + ".")}</p>
          <div class="hero-actions">
            <a class="button button-primary" href="#cotiza">Cotizar con deviaje.mx</a>
            <a class="button button-secondary" href="#seccion-1">Descubre qué hacer</a>
          </div>
        </div>
      </div>
    </section>

    <nav class="editorial-subnav" aria-label="Secciones del destino">
      <div class="editorial-width">
        ${sections.map(([id, label]) => `<a href="#${id}">${label}</a>`).join("\n")}
      </div>
    </nav>

    <section class="story-section editorial-overview" id="guia" aria-labelledby="guia-titulo" data-editorial-reveal>
      <div class="story-copy">
        <p class="eyebrow">Descubre el destino</p>
        <h2 id="guia-titulo">${esc(editorial.titulo ?? `Una mirada a ${nombre}`)}</h2>
        <p>${esc(descripcion)}</p>
        ${frida ? `<aside class="editorial-character-note">
          <img src="/public/assets/characters/frida-cutout.webp" alt="" width="80" height="92" loading="lazy">
          <div><h3>Frida te recomienda</h3><p>${esc(frida)}</p></div>
        </aside>` : ""}
      </div>
      <figure class="story-visual">
        <img src="${path}imagenes/${complementaria.archivo}" alt="${esc(complementaria.lugar)}" width="${complementaria.ancho}" height="${complementaria.alto}" loading="lazy" decoding="async">
        <figcaption><a href="#galeria">${esc(complementaria.lugar)} · Ver créditos en galería</a></figcaption>
      </figure>
    </section>

    <section class="editorial-band editorial-things" id="seccion-1" aria-labelledby="experiencias-titulo">
      <div class="editorial-width">
        ${titulo(esc, `Qué hacer en ${nombre}`, "experiencias-titulo")}
        <div class="editorial-diego">
          <img src="/public/assets/characters/diego-cutout.webp" alt="" width="100" height="110" loading="lazy">
          <p><strong>Explora con Diego</strong>${editorial.textoDiego ? `\n${esc(editorial.textoDiego)}` : ""}</p>
        </div>
        <div class="editorial-experiences" data-editorial-reveal>
          ${planes.texto ? `<p>${esc(planes.texto)}</p>` : ""}
          ${actividades(planes.puntos, guia.galeria, path, esc)}
        </div>
      </div>
    </section>

    <section class="editorial-band editorial-width" id="itinerario" aria-labelledby="itinerario-titulo">
      ${titulo(esc, "Cómo organizar el viaje", "itinerario-titulo")}
      <div class="planes-grid" data-editorial-reveal>
        ${guia.itinerario.map(({ titulo, texto }) => `<article class="plan-personaje editorial-itinerario">
          <h3>${esc(titulo)}</h3>
          <p>${esc(texto)}</p>
        </article>`).join("\n")}
      </div>
    </section>

    <section class="editorial-width editorial-band editorial-minerva" id="seccion-2" aria-labelledby="minerva-titulo" data-editorial-reveal>
      <div class="editorial-minerva-lead">
        <p class="eyebrow">Con Minerva</p>
        <h2 id="minerva-titulo">Antes de viajar</h2>
        <img src="/public/assets/characters/minerva-cutout.webp" alt="" width="235" height="250" loading="lazy">
      </div>
      <div class="editorial-tips">
        ${notas(consejos, esc)}
      </div>
    </section>

    <section class="editorial-band editorial-more" id="mas-planes" aria-labelledby="mas-planes-titulo">
      <div class="editorial-width">
        ${titulo(esc, "Más experiencias", "mas-planes-titulo", "Con nuestros personajes")}
        <div class="planes-grid" data-editorial-reveal>
          ${personajes}
        </div>
      </div>
    </section>

    ${galeria}
    ${tours}
    ${cotizacionDeDestino({ guia, sucursales, esc })}

    <section class="editorial-band editorial-width" aria-labelledby="relacionados-titulo">
      ${titulo(esc, editorial.tituloRelacionados ?? "Sigue explorando", "relacionados-titulo")}
      <div class="editorial-related" data-editorial-reveal>${relacionados}</div>
    </section>

    <section class="final-cta editorial-cta" id="planea" aria-labelledby="planea-titulo">
      <img src="${path}imagenes/portada.webp"${srcset} alt="" width="${cover.ancho}" height="${cover.alto}" loading="lazy" decoding="async">
      <div class="edit-cta-inner editorial-width">
        <div class="final-cta-copy">
          <h2 id="planea-titulo">Tu próximo viaje a ${esc(nombre)} empieza aquí</h2>
          <p>Cuéntanos qué quieres vivir y nosotros nos encargamos de ayudarte a planearlo.</p>
          <div class="final-actions">
            <a class="button button-primary" href="#cotiza">Preparar mi cotización</a>
            ${consultas}
          </div>
          <a class="editorial-back" href="/destinos/">Explora otros destinos ↗</a>
        </div>
      </div>
    </section>
  </main>
  ${footer}

  <dialog class="editorial-lightbox" aria-label="Galería de ${esc(nombre)}" data-editorial-lightbox>
    <div class="editorial-lightbox-inner">
      <button class="lightbox-close" type="button" aria-label="Cerrar galería" data-lightbox-close autofocus>×</button>
      <figure>
        <img data-lightbox-image alt="">
        <figcaption data-lightbox-caption></figcaption>
      </figure>
      <div class="lightbox-controls">
        <button class="button button-secondary" type="button" data-lightbox-prev aria-label="Fotografía anterior">←</button>
        <span aria-live="polite" data-lightbox-count></span>
        <button class="button button-secondary" type="button" data-lightbox-next aria-label="Fotografía siguiente">→</button>
      </div>
    </div>
  </dialog>
</body>
</html>
`;
}
