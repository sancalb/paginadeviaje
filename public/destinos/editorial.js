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
