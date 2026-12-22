const header = document.querySelector("[data-header]");
const menu = header.querySelector("[data-nav]");
const toggle = header.querySelector("[data-menu-toggle]");
const subnav = document.querySelector(".editorial-subnav");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const stops = Array.from(subnav?.querySelectorAll("a") ?? [], link => [link, document.querySelector(link.hash)]);
let current = null;
let pending = false;

function updateNavigation() {
  pending = false;
  header.classList.toggle("is-scrolled", scrollY > 20);
  const boundary = header.offsetHeight + (subnav?.offsetHeight ?? 0) + 44;
  const active = stops.findLast(([, section]) => section.getBoundingClientRect().top <= boundary)?.[0];
  if (active === current) return;
  current?.removeAttribute("aria-current");
  active?.setAttribute("aria-current", "location");
  if (active) {
    const track = active.parentElement;
    const edge = active.getBoundingClientRect();
    const area = track.getBoundingClientRect();
    if (edge.left < area.left || edge.right > area.right) {
      track.scrollLeft += edge.left - area.left - 9;
    }
  }
  current = active;
}

function scheduleNavigation() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(updateNavigation);
}
updateNavigation();
window.addEventListener("scroll", scheduleNavigation, { passive: true });
window.addEventListener("resize", scheduleNavigation);

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  toggle.setAttribute("aria-expanded", String(open));
}
toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
menu.addEventListener("click", event => {
  if (event.target.closest("a")) setMenu(false);
});
header.addEventListener("keydown", event => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    toggle.focus();
  }
});

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const entrance = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      entrance.unobserve(entry.target);
    }
  }, { threshold: 0.05 });
  for (const element of document.querySelectorAll("[data-editorial-reveal]")) {
    if (element.getBoundingClientRect().top > innerHeight) {
      element.classList.add("reveal");
      entrance.observe(element);
    }
  }
}

const gallery = [...document.querySelectorAll("[data-gallery-photo]")];
const dialog = document.querySelector("[data-editorial-lightbox]");
if (gallery.length && typeof dialog?.showModal === "function") {
  const image = dialog.querySelector("[data-lightbox-image]");
  const caption = dialog.querySelector("[data-lightbox-caption]");
  const count = dialog.querySelector("[data-lightbox-count]");
  let position = 0;
  let opener;
  let startX;
  dialog.querySelector(".lightbox-controls").hidden = gallery.length < 2;

  function show(index) {
    position = (index + gallery.length) % gallery.length;
    const link = gallery[position];
    image.src = link.href;
    image.alt = link.querySelector("img").alt;
    const source = link.parentElement.querySelector("figcaption");
    caption.replaceChildren(...Array.from(source.childNodes, item => item.cloneNode(true)));
    count.textContent = `${position + 1} de ${gallery.length}`;
  }

  function openPhoto(link, index) {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      show(index);
      dialog.showModal();
    });
  }

  gallery.forEach(openPhoto);
  document.querySelectorAll("[data-recommendation-photo]").forEach(link => {
    const index = gallery.findIndex(photo => photo.href === link.href);
    if (index !== -1) openPhoto(link, index);
  });
  dialog.querySelector("[data-lightbox-close]").addEventListener("click", () => dialog.close());
  dialog.querySelector("[data-lightbox-prev]").addEventListener("click", () => show(position - 1));
  dialog.querySelector("[data-lightbox-next]").addEventListener("click", () => show(position + 1));
  dialog.addEventListener("close", () => opener?.focus());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(position + (event.key === "ArrowRight" ? 1 : -1));
  });
  image.addEventListener("pointerdown", event => {
    startX = event.pointerType === "touch" ? event.clientX : undefined;
  });
  image.addEventListener("pointerup", event => {
    if (startX != null && Math.abs(event.clientX - startX) > 36) show(position + (event.clientX < startX ? 1 : -1));
    startX = undefined;
  });
  image.addEventListener("pointercancel", () => { startX = undefined; });
}

const quoteForm = document.querySelector("[data-destination-quote]");
if (quoteForm) {
  const status = quoteForm.querySelector("[data-quote-status]");
  const preview = quoteForm.querySelector("[data-quote-preview]");
  const arrival = quoteForm.elements.namedItem("ida");
  const departure = quoteForm.elements.namedItem("regreso");
  const originField = quoteForm.elements.namedItem("origen");

  function buildQuote() {
    originField.setCustomValidity(originField.value.trim() ? "" : "Escribe la ciudad de salida.");
    departure.setCustomValidity(arrival.value && departure.value && departure.value < arrival.value
      ? "La fecha de regreso debe ser igual o posterior a la de ida." : "");
    if (!quoteForm.reportValidity()) return null;
    const fields = new FormData(quoteForm);
    const activity = fields.get("actividad");
    const notes = fields.get("notas").trim();
    const services = fields.getAll("servicio");
    const rooms = fields.get("habitaciones");
    return [
      `Hola, quiero cotizar un viaje a ${quoteForm.dataset.destination} con deviaje.mx.`,
      `Ciudad de salida: ${fields.get("origen").trim()}`,
      `Ida: ${fields.get("ida") || "por definir"} · Regreso: ${fields.get("regreso") || "por definir"} · Fechas: ${fields.get("flexibilidad")}`,
      `Adultos: ${fields.get("adultos")} · Menores: ${fields.get("menores")}${rooms ? ` · Habitaciones: ${rooms}` : ""}`,
      `Servicios: ${services.length ? services.join(", ") : "por definir"}`,
      activity && `Actividad: ${activity}`,
      notes && `Notas: ${notes}`,
      `Guía: ${location.origin}${location.pathname}`,
    ].filter(Boolean).join("\n");
  }

  quoteForm.addEventListener("input", () => {
    originField.setCustomValidity("");
    departure.setCustomValidity("");
    preview.hidden = true;
    status.textContent = "";
  });

  quoteForm.addEventListener("submit", event => {
    event.preventDefault();
    const message = buildQuote();
    if (!message) return;
    const url = new URL(`https://wa.me/${quoteForm.elements.namedItem("sucursal").value}`);
    url.searchParams.set("text", message);
    location.assign(url.href);
  });

  quoteForm.querySelector("[data-copy-quote]").addEventListener("click", async () => {
    const message = buildQuote();
    if (!message) return;
    try {
      await navigator.clipboard.writeText(message);
      status.textContent = "Solicitud copiada.";
    } catch {
      preview.value = message;
      preview.hidden = false;
      preview.focus();
      preview.select();
      status.textContent = "Selecciona y copia la solicitud.";
    }
  });

  document.querySelectorAll("[data-quote-activity]").forEach(link => {
    link.addEventListener("click", () => {
      quoteForm.elements.namedItem("actividad").value = link.dataset.quoteActivity;
      quoteForm.querySelector('input[name="servicio"][value="Actividades"]').checked = true;
      status.textContent = "Actividad añadida a la solicitud.";
    });
  });

  quoteForm.hidden = false;
}
