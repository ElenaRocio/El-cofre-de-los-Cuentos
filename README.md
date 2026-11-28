# ⭐ El cofre de los Cuentos

## Descripción
Sitio web de **El cofre de los Cuentos**, mi canal infantil de YouTube con historias para soñar e imaginar, que empezó como un proyecto personal. Lo armé como **proyecto final del curso de Front-End**: muestra los cuentos del canal, reseñas de las familias (ficticias porque todavía no tiene), un formulario de contacto y una **tienda de libros para pintar en PDF** con carrito de compras.

## Funcionalidades
- **Personajes**: presentación de Luna y Tomi, los protagonistas de los cuentos.
- **Cuentos**: se cargan desde `cuentos.json` con `fetch`; los que ya tienen video se ven en una ventana emergente y el resto figura como "Próximamente".
- **Tienda**: los libros para pintar se cargan desde `productos.json` con `fetch` y se muestran en tarjetas con imagen, título y precio.
- **Carrito de compras**:
  - agregar productos desde las tarjetas;
  - contador en el menú que se actualiza en tiempo real;
  - editar cantidades (− / +), eliminar productos y vaciar el carrito;
  - total que se recalcula con cada cambio;
  - se guarda en `localStorage`, así no se pierde al recargar o cerrar la página.
- **Compra simulada**: pide nombre y correo (con validación) y confirma el pedido. No se cobra nada. Los libros gratuitos se pueden descargar en PDF al finalizar la compra.
- **Formulario de contacto**: validación con JavaScript (campos obligatorios y formato de correo) y envío con **Formspree** sin salir de la página.

## Tecnologías utilizadas
- **HTML5**: estructura semántica (`header`, `nav`, `main`, `section`, `footer`, `dialog`).
- **CSS3**: variables, degradados, fuentes de Google Fonts (Fredoka y Nunito).
- **Flexbox**: tarjetas de cuentos y de la tienda.
- **CSS Grid**: cuadrícula de reseñas y filas del carrito.
- **Media Queries**: diseño adaptable a tablets y celulares.
- **JavaScript**: `fetch`, manipulación del DOM, eventos, `localStorage`.
- **Formspree**: envío del formulario de contacto.

## Accesibilidad y SEO
- Textos `alt` en todas las imágenes.
- Todo se puede usar con teclado: enlace "Saltar al contenido", foco visible, ventanas que se cierran con Escape.
- Metaetiquetas de descripción, palabras clave, autora y Open Graph (para compartir el link).

## Archivos
| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Estructura de la página |
| `styles.css` | Estilos |
| `script.js` | Toda la interactividad |
| `cuentos.json` | Datos de los cuentos |
| `productos.json` | Datos de los libros para pintar |
| `img/` | Banner, logo e imágenes de Luna y Tomi |
| `pdf/` | Libros para pintar en PDF y sus portadas |

## 🔗 Sitio publicado
👉 https://elenarocio.github.io/El-cofre-de-los-Cuentos/

## 💻 Repositorio
👉 https://github.com/elenarocio/el-cofre-de-los-cuentos

## 📺 Canal de YouTube
👉 https://youtube.com/@elcofredeloscuentos2

## Autora
Elena Rocio Caceres
