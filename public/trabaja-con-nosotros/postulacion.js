const application = document.querySelector("[data-application-role]");
const branches = {
  monterrey: "528117803429",
  guadalajara: "523334855963",
};

application.addEventListener("submit", (event) => {
  event.preventDefault();
  const { nombre, ciudad, telefono, experiencia, sucursal } = application.elements;
  for (const field of [nombre, ciudad, telefono, experiencia]) {
    field.value = field.value.trim();
  }
  if (!application.reportValidity()) return;

  const role = application.dataset.applicationRole;
  const message = [
    "Hola, deviaje.mx. Quiero postularme.",
    "",
    `Esquema: ${role}`,
    `Nombre: ${nombre.value}`,
    `Ciudad: ${ciudad.value}`,
    `Teléfono: ${telefono.value}`,
    `Experiencia: ${experiencia.value}`,
  ];
  if (role === "Promotor de ventas") {
    message.push("", "Adjuntaré mi CV en este chat.");
  }

  const whatsapp = new URL(`https://wa.me/${branches[sucursal.value]}`);
  whatsapp.searchParams.set("text", message.join("\n"));
  window.location.assign(whatsapp);
});
application.querySelector('button[type="submit"]').disabled = false;
