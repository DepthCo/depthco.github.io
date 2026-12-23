# DepthCo — Web + Cotizador

Web de DepthCo (impresión 3D y repuestos a medida, San Isidro) con cotizador instantáneo.
HTML + CSS + JS sin frameworks ni build step. Todo el cálculo corre en el navegador.

## Publicar con GitHub Pages

1. Subí este repo a GitHub (branch `main`).
2. En el repo: **Settings → Pages**.
3. En "Build and deployment", Source: **Deploy from a branch**. Branch: **main**, carpeta **/ (root)** → **Save**.
4. En 1–2 minutos la web queda en **https://depthco.github.io/**
   (el panel: https://depthco.github.io/admin.html).

## Dónde cambiar precios

**Todo está en `config.js`** (es el único lugar donde se editan):

| Qué | Constante |
|---|---|
| Valor de la hora de máquina | `VALOR_HORA` |
| Recargo para materiales técnicos | `RECARGO_TECNICO` |
| Cargo fijo por trabajo | `CARGO_PREPARACION` |
| Merma de material | `MERMA` |
| Precio mínimo por pedido | `PRECIO_MINIMO` |
| Recargo urgente | `RECARGO_URGENTE` |
| Relleno → fracción de material | `FACTOR_RELLENO` |
| Oferta: descuento en la segunda unidad igual (0 = sin oferta) | `SEGUNDA_UNIDAD` |
| Descuentos por cantidad | `DESCUENTO_CANTIDAD` |
| Cantidad desde la que se pide consultar | `CANTIDAD_CONSULTAR` |
| Materiales: densidad, costo por kg, velocidad (g/h), textos | `MATERIALES` |
| Colores disponibles | `COLORES` |
| Diseño CAD: niveles y precios "desde" | `NIVELES_DISENO` |
| Unidades desde las que el diseño simple es gratis | `DISENO_BONIFICADO_DESDE` |
| Gramos que se asumen al cotizar sin archivo | `GRAMOS_RELEVAMIENTO` |
| Material de referencia para "Recomendame vos" | `MATERIAL_RECOMENDADO` |
| WhatsApp, Instagram | `WHATSAPP`, `INSTAGRAM` (el mail está en `index.html`, armado para que no lo lean los bots) |

Después de cambiar precios, corré el test (necesita Node):

```
node test/precios.test.js
```

## Panel para editar la web (admin.html)

Entrá a `https://depthco.github.io/admin.html` (guardalo en favoritos; no aparece en el menú ni en buscadores).
Desde ahí agregás y editás, sin tocar código:

- **Llaveros:** precios por cantidad, diseño del logo, modelos del catálogo (con foto), colores, formas, fotos de trabajos.
- **Precios de repuestos:** hora de máquina, preparación, mínimo, recargos, descuentos, diseño por nivel y materiales.

**Guardar cambios** publica directo en GitHub y la web se actualiza en 1–2 minutos. Las fotos se achican solas antes de subirse.

### Conectar el panel con GitHub (una vez por dispositivo)
1. GitHub → Settings → Developer settings → **Fine-grained tokens** → Generate new token.
2. *Repository access*: **Only select repositories** → el repo de la web.
3. *Permissions → Contents*: **Read and write**. Generalo y copialo.
4. En el panel, pestaña **Conexión**: usuario, repo, rama (`main`) y el token → **Guardar y probar conexión**.

El token queda guardado solo en ese navegador. Si perdés el celular o la compu, borralo en GitHub (Settings → Fine-grained tokens).
Sin conexión, el panel deja descargar `catalogo.json` y `config.js` para subirlos a mano.

## Catálogo: llaveros

Página aparte, con la misma paleta y otra estética: `llaveros.html`.
Los datos están en `data/catalogo.json` (se edita desde el panel). Los modelos y precios que vienen cargados son de ejemplo.

- **Llaveros:** el cliente elige con nombre, con logo, del catálogo o "Tengo una idea". Solo el logo paga diseño (una vez);
  el resto paga el precio por cantidad. Cada tramo es un punto fijo y en el medio el total sube parejo (`totalLlaveros` en
  `catalogo-datos.js`): pedir más nunca sale menos en total. Colores: la lista del panel más "Otro" (lo escribe el cliente).
- Los productos se muestran con fotos reales. Sin foto, van con texto.

## Películas (portada)

La animación de la portada es un mp4 de renders que el scroll recorre cuadro por cuadro (`pelicula.js`). Para cambiarla se reemplazan
`peliculas/torno-g.mp4` (compu, 16:9), `torno-c.mp4` (celular, recorte vertical) y `torno.webp` (imagen quieta). Tienen que ir en H.264, sin cuadros B
y con un cuadro clave cada 8:

```
ffmpeg -framerate 30 -i %03d.png -c:v libx264 -bf 0 -g 8 -keyint_min 8 -sc_threshold 0 -pix_fmt yuv420p -crf 20 -movflags +faststart torno-g.mp4
```

La de llaveros funciona igual: `peliculas/llaveros-g.mp4`, `llaveros-c.mp4` y `llaveros.webp`, en `llaveros.html`.

Si cambia la cantidad de cuadros, actualizar `data-tramos` en la página (y `tramos` en `portadas.js`).

### Portadas que rotan

La página principal tiene varias portadas y muestra una según la fecha (`portadas.js`): la más nueva se estrena en su día, dura una semana
y después van pasando en orden. Las fechas y cada cuántos días cambia se editan en el panel, pestaña "Portadas".
Para ver una antes de su fecha: `index.html?portada=tocadiscos`.

Para sumar la portada de un reel nuevo:
1. Dejar `peliculas/nombre-g.mp4`, `nombre-c.mp4` y `nombre.webp`, contando la misma historia en los mismos cinco tramos (rota, moneda y regla, relevado, impresión, vuelve a andar).
2. Agregarla en `LISTA` de `portadas.js` y en `PORTADAS` de `config.js`, con fecha unos días después del reel.
3. Correr `node test/portadas.test.js`.

## Seguridad

La web no tiene servidor ni base de datos y **no guarda ninguna clave en el código**: no hay nada secreto que un bot pueda robar.
La única llave es el token de GitHub del panel, que queda solo en el navegador de tu dispositivo, nunca en el repositorio.

Protecciones incluidas:
- **Política de seguridad (CSP) en cada página:** el navegador solo ejecuta código de la propia web (y three.js desde jsDelivr en la portada).
  Si alguien lograra inyectar un script, se bloquea. En el panel solo se permite hablar con la API de GitHub.
- **Integridad de three.js:** cada archivo que viene del CDN tiene su huella; si alguien lo adultera allá, el navegador no lo ejecuta.
- **Mail protegido de bots:** se arma en el navegador, no aparece escrito en el HTML.
- **Datos del catálogo saneados:** textos escapados; solo se aceptan fotos propias (`img/…`) y links `https://`.
- **Panel:** no aparece en buscadores, no guarda si lo meten dentro de otra página y sin token no puede modificar nada.
- `node test/seguridad.test.js` verifica todo esto. Correlo junto con `node test/precios.test.js` y `node test/portadas.test.js` después de cada cambio.

Lo que tenés que hacer vos en GitHub (una sola vez):
1. Activar la **verificación en dos pasos** en tu cuenta (Settings → Password and authentication).
2. Crear el token del panel con **lo mínimo**: solo este repositorio, solo *Contents: Read and write*, y con **vencimiento** (por ejemplo 90 días).
3. En el repo: Settings → Pages → tildar **Enforce HTTPS**.
4. Dejar activado *Secret scanning* y *Push protection* (Settings → Code security; vienen activados en repos públicos).
5. Si perdés el celular o la compu con el panel abierto, borrá el token en GitHub (Settings → Developer settings → Fine-grained tokens).

Lo que es público a propósito: el número de WhatsApp (es el canal de contacto) y los precios (se ven en la web).
El repositorio tiene que ser público para usar GitHub Pages gratis; no hay problema porque no contiene secretos.

## Diseño e impresión: dos módulos

El cotizador cobra el **diseño** (según el nivel de la pieza, una sola vez) y la **impresión** (solo material y
tiempo de máquina) por separado. Si el cliente trae su archivo, paga solo la impresión, aunque la pieza sea compleja.
El recargo urgente se aplica a cada módulo; el precio mínimo y el cargo de preparación, solo a la impresión.

## Logo y fotos

- **Logo (ya integrado):** `img/logo.svg` (fondo claro) e `img/logo-claro.svg` (fondo oscuro, footer).
  Símbolo "Co anidado" solo: `img/simbolo.svg` / `img/simbolo-claro.svg`. Favicon: `img/favicon.svg`.
  Avatar para Instagram: `img/marca/avatar-instagram.png` (1080 × 1080) y `.svg`.
  Si cambiás el logo, reemplazá esos archivos con el mismo nombre.
- **Fotos de piezas:** cuando se sume la sección de trabajos realizados (pendiente), van en `img/`.
- **Imagen para compartir:** `img/og-image.png` (1200 × 630). Si querés, reemplazala por una con foto real.

## Calibración de la velocidad (g/h)

El cotizador estima los gramos y las horas a partir del volumen de la pieza. Para afinarlo, cargá piezas
reales en el slicer y anotá acá lo que da el slicer contra lo que estima el cotizador (mismo material y relleno).
Con 5 piezas por material, ajustá `velocidad` en `config.js`:

**velocidad nueva = suma de gramos del slicer ÷ suma de horas del slicer**

Si los gramos del cotizador se alejan mucho de los del slicer, ajustá `FACTOR_RELLENO`.

| Fecha | Pieza | Material | Relleno | Gramos slicer | Horas slicer | Gramos cotizador | Horas cotizador | Diferencia horas |
|---|---|---|---|---|---|---|---|---|
| | | PLA | 20% | | | | | |
| | | PLA | 20% | | | | | |
| | | PLA | 20% | | | | | |
| | | PLA | 20% | | | | | |
| | | PLA | 20% | | | | | |
| | | PETG | 20% | | | | | |
| | | PETG | 20% | | | | | |
| | | PETG | 20% | | | | | |
| | | PETG | 20% | | | | | |
| | | PETG | 20% | | | | | |

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | Página completa |
| `styles.css` | Estilos (paleta Óxido en `:root`) |
| `config.js` | Precios y constantes del cotizador de repuestos (también editable desde el panel) |
| `data/catalogo.json` | Productos y precios del catálogo (llaveros), editable desde el panel |
| `catalogo-datos.js` | Lee el catálogo para las páginas y el panel |
| `admin.html` / `.css` / `.js` | Panel para editar catálogo y precios |
| `llaveros.html` / `.css` / `.js` | Página de llaveros personalizados |
| `lamparas.html` | Sección pausada: redirige a la portada |
| `pricing.js` | Fórmulas de precio (sin DOM, se usan también en el test) |
| `main.js` | Menú, animaciones, pestañas, contenido generado desde config |
| `cotizador-foto.js` | Pestaña "Tengo una foto o la pieza" |
| `cotizador-archivo.js` | Pestaña "Tengo el archivo": visor 3D (three.js por CDN), volumen STL/3MF |
| `test/precios.test.js` | Chequeo contra el mercado y del catálogo |
| `portadas.js` | Portadas que rotan: qué película toca hoy |
| `test/portadas.test.js` | Chequeo de las portadas y su rotación |
| `test/seguridad.test.js` | Chequeos de seguridad (CSP, integridad, secretos) |
| `motion.js` | Movimiento: intro con el símbolo, títulos palabra por palabra, párrafo que se enciende, botones magnéticos, menú que se oculta, scroll arriba al cambiar de página |
| `CLAUDE.md` | Brief del proyecto para Claude |
