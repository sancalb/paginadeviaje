const filtros = document.querySelector(".catalogo-filtros");
const tarjetas = [...document.querySelectorAll("[data-destino]")];
const estado = document.querySelector(".catalogo-conteo");
const vacio = document.querySelector(".catalogo-vacio");
const campos = Array.from(filtros.elements).filter(campo => campo.name);

function normalizar(valor) {
  return valor.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es").trim();
}

const destinos = tarjetas.map(elemento => ({
  elemento,
  texto: normalizar(elemento.dataset.busqueda),
  pais: elemento.dataset.pais,
  experiencias: elemento.dataset.experiencias.split(" "),
}));

function actualizar() {
  const { q, pais, tipo } = filtros.elements;
  const palabras = normalizar(q.value).split(/\s+/u).filter(Boolean);
  let cuenta = 0;
  for (const { elemento, texto, pais: paisDestino, experiencias } of destinos) {
    const visible = (!pais.value || pais.value === paisDestino) &&
      (!tipo.value || experiencias.includes(tipo.value)) &&
      palabras.every(palabra => texto.includes(palabra));
    elemento.hidden = !visible;
    if (visible) cuenta++;
  }
  estado.textContent = cuenta === 1 ? "1 destino" : `${cuenta} destinos`;
  vacio.hidden = cuenta !== 0;

  const url = new URL(location.href);
  for (const campo of campos) {
    const valor = campo.value.trim();
    if (valor) url.searchParams.set(campo.name, valor);
    else url.searchParams.delete(campo.name);
  }
  if (url.href !== location.href) history.replaceState(history.state, "", url);
}

const parametros = new URLSearchParams(location.search);
for (const campo of campos) {
  const valor = parametros.get(campo.name) ?? "";
  if (campo instanceof HTMLInputElement || Array.from(campo.options).some(opcion => opcion.value === valor)) {
    campo.value = valor;
  }
}
filtros.addEventListener("submit", event => event.preventDefault());
filtros.addEventListener("input", actualizar);
filtros.addEventListener("reset", () => {
  requestAnimationFrame(actualizar);
  filtros.elements.q.focus();
});
actualizar();
filtros.hidden = false;
