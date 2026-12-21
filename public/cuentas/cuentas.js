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
