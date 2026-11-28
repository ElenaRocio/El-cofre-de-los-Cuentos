// =====================================================
//  El cofre de los Cuentos - script.js
//  1. Carga los cuentos desde cuentos.json y crea las tarjetas
//  2. (sin filtro por edad: por ahora hay un solo video)
//  3. Muestra los videos en una ventana emergente
//  4. Valida y envía el formulario sin salir de la página
//  5. Tienda: carga los libros para pintar desde productos.json
//  6. Carrito: agregar, editar cantidades, eliminar y total
//     (se guarda en localStorage para no perderlo al recargar)
//  7. Compra simulada
// =====================================================

const lista = document.getElementById("lista-cuentos");
const modal = document.getElementById("modal-video");
const modalTitulo = document.getElementById("modal-titulo");
const modalVideo = modal.querySelector(".modal-video");

let cuentos = []; // acá guardamos los cuentos que vienen del JSON


// ---------- 1. Cargar los cuentos ----------

async function cargarCuentos() {
  try {
    const respuesta = await fetch("cuentos.json");
    if (!respuesta.ok) throw new Error("No se encontró cuentos.json");
    cuentos = await respuesta.json();
    mostrarCuentos(cuentos);
  } catch (error) {
    console.error(error);
    lista.innerHTML = `<p class="cargando">No pudimos abrir el cofre 😢. Probá recargar la página.</p>`;
  }
}

// Crea el HTML de una tarjeta a partir de un objeto cuento
function crearTarjeta(cuento) {
  // Si tiene video, botón para verlo; si no, cartel de "Próximamente"
  const boton = cuento.videoId
    ? `<button type="button" class="btn btn-sm" data-video="${cuento.videoId}" data-inicio="${cuento.inicio || 0}" data-titulo="${cuento.titulo}">▶ Ver cuento</button>`
    : `<span class="proximamente">🌟 Próximamente</span>`;

  return `
    <article class="card">
      <div class="card-icon" aria-hidden="true">${cuento.icono}</div>
      <h3>${cuento.titulo}</h3>
      <p>${cuento.descripcion}</p>
      ${boton}
    </article>
  `;
}

function mostrarCuentos(listaDeCuentos) {
  lista.innerHTML = listaDeCuentos.map(crearTarjeta).join("");
}


// ---------- 3. Ventana de video ----------
// Usamos "delegación de eventos": escuchamos los clics en todo el documento
// y vemos si el clic fue en algo con data-video. Así funciona también
// con las tarjetas que se crean después con JavaScript.

document.addEventListener("click", (evento) => {
  const elemento = evento.target.closest("[data-video]");
  if (elemento) abrirVideo(elemento.dataset.video, elemento.dataset.titulo, elemento.dataset.inicio);
});

// "inicio" es opcional: el segundo desde el que arranca el video
function abrirVideo(videoId, titulo, inicio = 0) {
  modalTitulo.textContent = titulo;
  modalVideo.innerHTML = `
    <iframe
      src="https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&start=${inicio}"
      title="${titulo}"
      allow="autoplay; encrypted-media; picture-in-picture"
      referrerpolicy="strict-origin-when-cross-origin"
      allowfullscreen></iframe>`;
  modal.showModal();
}

function cerrarVideo() {
  modal.close();
}

// Al cerrar (con la X, con Escape o clic afuera) borramos el iframe
// para que el video deje de sonar.
modal.addEventListener("close", () => {
  modalVideo.innerHTML = "";
});

modal.querySelector(".modal-cerrar").addEventListener("click", cerrarVideo);

// Clic en el fondo oscuro (fuera del contenido) también cierra
modal.addEventListener("click", (evento) => {
  if (evento.target === modal) cerrarVideo();
});


// ---------- 4. Formulario de contacto ----------

const form = document.getElementById("form-contacto");
const estado = document.getElementById("form-estado");

// Reglas de validación: cada campo tiene su función que devuelve
// un mensaje de error, o "" si está todo bien.
const reglas = {
  nombre: (valor) =>
    valor.trim().length < 2 ? "Contanos tu nombre (al menos 2 letras)." : "",
  email: (valor) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor.trim())
      ? ""
      : "Revisá el correo, por ejemplo: nombre@gmail.com",
  mensaje: (valor) =>
    valor.trim().length < 10 ? "Escribí un mensaje de al menos 10 caracteres." : "",
};

// Sirve para el formulario de contacto y para el de la compra:
// el texto de error se busca por el aria-describedby de cada campo.
function validarCampo(campo) {
  const mensajeError = reglas[campo.name](campo.value);
  const textoError = document.getElementById(campo.getAttribute("aria-describedby"));
  textoError.textContent = mensajeError;
  campo.classList.toggle("invalido", mensajeError !== "");
  campo.setAttribute("aria-invalid", mensajeError !== "");
  return mensajeError === "";
}

// Validamos cada campo cuando la persona sale de él
form.querySelectorAll("input, textarea").forEach((campo) => {
  campo.addEventListener("blur", () => validarCampo(campo));
  // y si ya tenía error, lo revisamos mientras escribe
  campo.addEventListener("input", () => {
    if (campo.classList.contains("invalido")) validarCampo(campo);
  });
});

form.addEventListener("submit", async (evento) => {
  evento.preventDefault(); // evitamos que el navegador cambie de página

  const campos = [...form.querySelectorAll("input, textarea")];
  const todoBien = campos.map(validarCampo).every(Boolean);
  if (!todoBien) {
    form.querySelector(".invalido").focus();
    return;
  }

  const boton = form.querySelector("button[type='submit']");
  boton.disabled = true;
  boton.textContent = "Enviando...";
  estado.className = "form-estado";
  estado.textContent = "";

  try {
    const respuesta = await fetch(form.action, {
      method: "POST",
      body: new FormData(form),
      headers: { Accept: "application/json" },
    });
    if (!respuesta.ok) throw new Error("Error de Formspree");

    form.reset();
    estado.classList.add("ok");
    estado.textContent = "¡Gracias! Recibimos tu mensaje 💛";
  } catch (error) {
    console.error(error);
    estado.classList.add("fallo");
    estado.textContent = "Uy, no se pudo enviar. Probá de nuevo en un ratito.";
  } finally {
    boton.disabled = false;
    boton.textContent = "Enviar mensaje ✨";
  }
});


// ---------- 5. Tienda de libros para pintar ----------

const listaProductos = document.getElementById("lista-productos");
const CLAVE_CARRITO = "cofre-carrito"; // nombre con el que se guarda en localStorage

// Muestra los precios como en Argentina: $ 3.500
const formatoPrecio = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

// Si el precio es 0 mostramos "Gratis" en lugar de "$ 0"
function mostrarPrecio(precio) {
  return precio === 0 ? "Gratis" : formatoPrecio.format(precio);
}

let productos = []; // los libros que vienen de productos.json

async function cargarProductos() {
  try {
    const respuesta = await fetch("productos.json");
    if (!respuesta.ok) throw new Error("No se encontró productos.json");
    productos = await respuesta.json();
    listaProductos.innerHTML = productos.map(crearTarjetaProducto).join("");
    sincronizarCarrito();
  } catch (error) {
    console.error(error);
    listaProductos.innerHTML = `<p class="cargando">No pudimos cargar los libros 😢. Probá recargar la página.</p>`;
  }
}

function crearTarjetaProducto(producto) {
  // Si todavía no tiene portada, mostramos un recuadro con una estrella
  const portada = producto.imagen
    ? `<img class="producto-img" src="${producto.imagen}" alt="Portada del libro para pintar ${producto.titulo}" width="300" height="300" loading="lazy">`
    : `<div class="producto-img producto-sin-portada" aria-hidden="true">🌟</div>`;

  // Los libros "proximamente" se muestran, pero no se pueden comprar
  const pie = producto.proximamente
    ? `<span class="proximamente">🌟 Próximamente</span>`
    : `<p class="precio">${mostrarPrecio(producto.precio)}</p>
      <button type="button" class="btn btn-sm" data-agregar="${producto.id}">Agregar al carrito 🛒</button>`;

  return `
    <article class="card">
      ${portada}
      <h3>${producto.titulo}</h3>
      <p>${producto.descripcion}</p>
      <span class="duracion">📄 ${producto.paginas} páginas · ${producto.formato}</span>
      ${pie}
    </article>
  `;
}

// Delegación de eventos: los botones se crean después, así que
// escuchamos los clics en el contenedor de las tarjetas.
listaProductos.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-agregar]");
  if (boton) agregarAlCarrito(Number(boton.dataset.agregar));
});


// ---------- 6. Carrito ----------

const btnCarrito = document.getElementById("btn-carrito");
const contador = document.getElementById("contador-carrito");
const dialogCarrito = document.getElementById("carrito");
const btnCerrarCarrito = document.getElementById("carrito-cerrar");
const listaCarrito = document.getElementById("carrito-items");
const carritoVacio = document.getElementById("carrito-vacio");
const totalCarrito = document.getElementById("carrito-total");
const btnVaciar = document.getElementById("btn-vaciar");
const btnComprar = document.getElementById("btn-comprar");
const aviso = document.getElementById("aviso");

// Cada ítem del carrito: { id, titulo, precio, imagen, cantidad }
let carrito = leerCarrito();

function leerCarrito() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
  } catch {
    return []; // si el navegador bloquea localStorage, arrancamos vacío
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  } catch {
    // sin localStorage el carrito igual funciona mientras la página esté abierta
  }
}

function agregarAlCarrito(id) {
  const producto = productos.find((p) => p.id === id);
  if (!producto) return;

  const item = carrito.find((i) => i.id === id);
  if (item) {
    item.cantidad++;
  } else {
    carrito.push({
      id: producto.id,
      titulo: producto.titulo,
      precio: producto.precio,
      imagen: producto.imagen,
      cantidad: 1,
    });
  }

  actualizarCarrito();
  mostrarAviso(`"${producto.titulo}" se agregó al carrito 🖍️`);

  // Pequeño salto del contador para que se note el cambio
  contador.classList.remove("salto");
  void contador.offsetWidth; // reinicia la animación
  contador.classList.add("salto");
}

// El carrito guardado en localStorage puede tener datos viejos (precio,
// imagen o título). Cuando llegan los productos, los actualizamos y
// quitamos los libros que ya no existen.
function sincronizarCarrito() {
  carrito = carrito
    .map((item) => {
      const producto = productos.find((p) => p.id === item.id);
      if (!producto || producto.proximamente) return null;
      return {
        ...item,
        titulo: producto.titulo,
        precio: producto.precio,
        imagen: producto.imagen,
      };
    })
    .filter(Boolean);
  actualizarCarrito();
}

function cambiarCantidad(id, cambio) {
  const item = carrito.find((i) => i.id === id);
  if (!item) return;
  item.cantidad += cambio;
  if (item.cantidad < 1) {
    eliminarDelCarrito(id);
  } else {
    actualizarCarrito();
  }
}

function eliminarDelCarrito(id) {
  const item = carrito.find((i) => i.id === id);
  carrito = carrito.filter((i) => i.id !== id);
  actualizarCarrito();
  if (item) mostrarAviso(`Se quitó "${item.titulo}" del carrito`);
}

function calcularTotal() {
  return carrito.reduce((total, item) => total + item.precio * item.cantidad, 0);
}

// Guarda y vuelve a dibujar todo lo que depende del carrito
function actualizarCarrito() {
  guardarCarrito();
  mostrarCarrito();
}

function mostrarCarrito() {
  const cantidadTotal = carrito.reduce((suma, item) => suma + item.cantidad, 0);

  // Contador del menú
  contador.textContent = cantidadTotal;
  btnCarrito.setAttribute(
    "aria-label",
    `Abrir carrito: ${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"}`
  );

  // Lista de productos
  listaCarrito.innerHTML = carrito
    .map(
      (item) => `
      <li class="carrito-item">
        <img src="${item.imagen}" alt="" width="64" height="64">
        <div>
          <h3>${item.titulo}</h3>
          <p class="item-precio">${item.precio === 0 ? "Gratis" : formatoPrecio.format(item.precio) + " c/u"}</p>
          <div class="item-cantidad">
            <button type="button" class="btn-cantidad" data-accion="restar" data-id="${item.id}" aria-label="Quitar uno de ${item.titulo}">−</button>
            <span>${item.cantidad}</span>
            <button type="button" class="btn-cantidad" data-accion="sumar" data-id="${item.id}" aria-label="Sumar uno de ${item.titulo}">+</button>
          </div>
        </div>
        <div class="item-derecha">
          <span class="item-subtotal">${mostrarPrecio(item.precio * item.cantidad)}</span>
          <button type="button" class="btn-eliminar" data-accion="eliminar" data-id="${item.id}" aria-label="Eliminar ${item.titulo} del carrito">Eliminar</button>
        </div>
      </li>`
    )
    .join("");

  // Total y estado de los botones
  const vacio = carrito.length === 0;
  carritoVacio.hidden = !vacio;
  totalCarrito.textContent = formatoPrecio.format(calcularTotal());
  btnVaciar.disabled = vacio;
  btnComprar.disabled = vacio;
}

// Botones −, + y Eliminar (otra vez delegación de eventos)
listaCarrito.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-accion]");
  if (!boton) return;

  const id = Number(boton.dataset.id);
  const accion = boton.dataset.accion;
  if (accion === "sumar") cambiarCantidad(id, 1);
  if (accion === "restar") cambiarCantidad(id, -1);
  if (accion === "eliminar") eliminarDelCarrito(id);

  // La lista se redibujó: devolvemos el foco al mismo botón
  // para que quien usa teclado no se pierda.
  const mismoBoton = listaCarrito.querySelector(
    `[data-accion="${accion}"][data-id="${id}"]`
  );
  (mismoBoton || btnCerrarCarrito).focus();
});

btnVaciar.addEventListener("click", () => {
  if (!confirm("¿Querés vaciar el carrito?")) return;
  carrito = [];
  actualizarCarrito();
  mostrarAviso("El carrito quedó vacío");
});

// Abrir y cerrar la ventana del carrito
btnCarrito.addEventListener("click", () => dialogCarrito.showModal());
btnCerrarCarrito.addEventListener("click", () => dialogCarrito.close());
dialogCarrito.addEventListener("click", (evento) => {
  if (evento.target === dialogCarrito) dialogCarrito.close(); // clic en el fondo
});

// Avisos cortos que aparecen abajo de la pantalla
let temporizadorAviso;
function mostrarAviso(texto) {
  aviso.textContent = texto;
  aviso.classList.add("visible");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.remove("visible"), 2500);
}


// ---------- 7. Compra simulada ----------

const vistaCarrito = document.getElementById("vista-carrito");
const formCompra = document.getElementById("form-compra");
const totalCompra = document.getElementById("compra-total");
const vistaGracias = document.getElementById("vista-gracias");
const textoGracias = document.getElementById("gracias-texto");

// Muestra uno de los 3 pasos: "carrito", "compra" o "gracias"
function mostrarPaso(paso) {
  vistaCarrito.hidden = paso !== "carrito";
  formCompra.hidden = paso !== "compra";
  vistaGracias.hidden = paso !== "gracias";
}

btnComprar.addEventListener("click", () => {
  totalCompra.textContent = formatoPrecio.format(calcularTotal());
  mostrarPaso("compra");
  document.getElementById("compra-nombre").focus();
});

document.getElementById("btn-volver").addEventListener("click", () => {
  mostrarPaso("carrito");
  btnComprar.focus();
});

formCompra.querySelectorAll("input").forEach((campo) => {
  // solo avisamos al salir del campo si ya escribió algo
  campo.addEventListener("blur", () => {
    if (campo.value.trim()) validarCampo(campo);
  });
  campo.addEventListener("input", () => {
    if (campo.classList.contains("invalido")) validarCampo(campo);
  });
});

formCompra.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const campos = [...formCompra.querySelectorAll("input")];
  const todoBien = campos.map(validarCampo).every(Boolean);
  if (!todoBien) {
    formCompra.querySelector(".invalido").focus();
    return;
  }

  const nombre = formCompra.nombre.value.trim();
  const email = formCompra.email.value.trim();
  const total = formatoPrecio.format(calcularTotal());

  // Antes de vaciar el carrito, buscamos qué libros comprados ya tienen
  // su PDF cargado en productos.json (campo "archivo")
  const descargables = carrito
    .map((item) => productos.find((p) => p.id === item.id))
    .filter((producto) => producto && producto.archivo);

  // Compra simulada: no se cobra nada, solo vaciamos el carrito
  carrito = [];
  actualizarCarrito();
  formCompra.reset();

  textoGracias.textContent = descargables.length
    ? `${nombre}, ¡tu pedido está listo! Descargá tus libros acá abajo.`
    : `${nombre}, registramos tu pedido por ${total}. Esta es una compra simulada: en la tienda real, los PDF llegarían a ${email}.`;

  document.getElementById("gracias-descargas").innerHTML = descargables
    .map(
      (producto) => `
      <li>
        <a class="btn btn-sm" href="${producto.archivo}" download>⬇ Descargar "${producto.titulo}"</a>
      </li>`
    )
    .join("");
  mostrarPaso("gracias");
  document.getElementById("btn-seguir").focus();
});

document.getElementById("btn-seguir").addEventListener("click", () => dialogCarrito.close());

// Al cerrar el carrito, la próxima vez vuelve a abrir en el paso 1
dialogCarrito.addEventListener("close", () => {
  mostrarPaso("carrito");
  formCompra.querySelectorAll("input").forEach((campo) => {
    campo.classList.remove("invalido");
    campo.removeAttribute("aria-invalid");
  });
  formCompra.querySelectorAll(".error").forEach((error) => (error.textContent = ""));
});


// ¡Arrancamos!
cargarCuentos();
cargarProductos();
mostrarCarrito(); // dibuja el carrito guardado en localStorage
