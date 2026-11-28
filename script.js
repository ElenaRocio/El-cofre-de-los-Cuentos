
const lista = document.getElementById("lista-cuentos");
const modal = document.getElementById("modal-video");
const modalTitulo = document.getElementById("modal-titulo");
const modalVideo = modal.querySelector(".modal-video");

let cuentos = []; 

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

function crearTarjeta(cuento) {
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


document.addEventListener("click", (evento) => {
  const elemento = evento.target.closest("[data-video]");
  if (elemento) abrirVideo(elemento.dataset.video, elemento.dataset.titulo, elemento.dataset.inicio);
});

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

modal.addEventListener("close", () => {
  modalVideo.innerHTML = "";
});

modal.querySelector(".modal-cerrar").addEventListener("click", cerrarVideo);


modal.addEventListener("click", (evento) => {
  if (evento.target === modal) cerrarVideo();
});


const form = document.getElementById("form-contacto");
const estado = document.getElementById("form-estado");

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

function validarCampo(campo) {
  const mensajeError = reglas[campo.name](campo.value);
  const textoError = document.getElementById(campo.getAttribute("aria-describedby"));
  textoError.textContent = mensajeError;
  campo.classList.toggle("invalido", mensajeError !== "");
  campo.setAttribute("aria-invalid", mensajeError !== "");
  return mensajeError === "";
}

form.querySelectorAll("input, textarea").forEach((campo) => {
  campo.addEventListener("blur", () => validarCampo(campo));
  campo.addEventListener("input", () => {
    if (campo.classList.contains("invalido")) validarCampo(campo);
  });
});

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();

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


const listaProductos = document.getElementById("lista-productos");
const CLAVE_CARRITO = "cofre-carrito"; 
const formatoPrecio = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

function mostrarPrecio(precio) {
  return precio === 0 ? "Gratis" : formatoPrecio.format(precio);
}

let productos = []; 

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
  const portada = producto.imagen
    ? `<img class="producto-img" src="${producto.imagen}" alt="Portada del libro para pintar ${producto.titulo}" width="300" height="300" loading="lazy">`
    : `<div class="producto-img producto-sin-portada" aria-hidden="true">🌟</div>`;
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

listaProductos.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-agregar]");
  if (boton) agregarAlCarrito(Number(boton.dataset.agregar));
});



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

let carrito = leerCarrito();

function leerCarrito() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
  } catch {
    return [];
  }
}

function guardarCarrito() {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  } catch {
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

  contador.classList.remove("salto");
  void contador.offsetWidth;
  contador.classList.add("salto");
}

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

function actualizarCarrito() {
  guardarCarrito();
  mostrarCarrito();
}

function mostrarCarrito() {
  const cantidadTotal = carrito.reduce((suma, item) => suma + item.cantidad, 0);

  contador.textContent = cantidadTotal;
  btnCarrito.setAttribute(
    "aria-label",
    `Abrir carrito: ${cantidadTotal} ${cantidadTotal === 1 ? "producto" : "productos"}`
  );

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

  const vacio = carrito.length === 0;
  carritoVacio.hidden = !vacio;
  totalCarrito.textContent = formatoPrecio.format(calcularTotal());
  btnVaciar.disabled = vacio;
  btnComprar.disabled = vacio;
}

listaCarrito.addEventListener("click", (evento) => {
  const boton = evento.target.closest("[data-accion]");
  if (!boton) return;

  const id = Number(boton.dataset.id);
  const accion = boton.dataset.accion;
  if (accion === "sumar") cambiarCantidad(id, 1);
  if (accion === "restar") cambiarCantidad(id, -1);
  if (accion === "eliminar") eliminarDelCarrito(id);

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

btnCarrito.addEventListener("click", () => dialogCarrito.showModal());
btnCerrarCarrito.addEventListener("click", () => dialogCarrito.close());
dialogCarrito.addEventListener("click", (evento) => {
  if (evento.target === dialogCarrito) dialogCarrito.close();
});

let temporizadorAviso;
function mostrarAviso(texto) {
  aviso.textContent = texto;
  aviso.classList.add("visible");
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(() => aviso.classList.remove("visible"), 2500);
}



const vistaCarrito = document.getElementById("vista-carrito");
const formCompra = document.getElementById("form-compra");
const totalCompra = document.getElementById("compra-total");
const vistaGracias = document.getElementById("vista-gracias");
const textoGracias = document.getElementById("gracias-texto");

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

  const descargables = carrito
    .map((item) => productos.find((p) => p.id === item.id))
    .filter((producto) => producto && producto.archivo);

  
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

dialogCarrito.addEventListener("close", () => {
  mostrarPaso("carrito");
  formCompra.querySelectorAll("input").forEach((campo) => {
    campo.classList.remove("invalido");
    campo.removeAttribute("aria-invalid");
  });
  formCompra.querySelectorAll(".error").forEach((error) => (error.textContent = ""));
});


cargarCuentos();
cargarProductos();
mostrarCarrito(); 
