const status = document.querySelector("#copy-status");

if (navigator.clipboard?.writeText) {
  for (const button of document.querySelectorAll(".bank button")) {
    button.hidden = false;
    button.addEventListener("click", async () => {
      const number = button.previousElementSibling.textContent;
      status.textContent = "";
      try {
        await navigator.clipboard.writeText(number);
        status.textContent = "Número copiado al portapapeles.";
      } catch {
        status.textContent = "No se pudo copiar. Selecciona y copia el número manualmente.";
      }
    });
  }
}

const menuToggle = document.querySelector("[data-menu-toggle]");
const menu = document.querySelector("[data-nav]");

function setMenuOpen(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menu.classList.toggle("is-open", open);
}

menuToggle.addEventListener("click", () => {
  setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
    setMenuOpen(false);
    menuToggle.focus();
  }
});
