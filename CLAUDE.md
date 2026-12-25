# DepthCo — Web + Cotizador

## Qué es DepthCo
Servicio de impresión 3D en San Isidro, Buenos Aires, Argentina.
- Instagram: @depthco.3d
- WhatsApp: +54 11-6119-1201 (link: https://wa.me/541161191201)
- Mail: depthcodesign@gmail.com
- También vendemos en Mercado Libre.
- No poner nombres personales en la web: la marca es DepthCo.

## Objetivo de la web
1. Conseguir clientes B2B: empresas de repuestos, talleres, industrias.
   Mensaje central: "Tu pieza discontinuada o rota, fabricada en días."
2. Cotizador INSTANTÁNEO: con una foto (relevamiento) o con el archivo, el cliente ve un precio al momento.
   Diferencial clave frente a la competencia (casi todos ponen "precio a convenir"
   o responden en ~24 h hábiles). Destacarlo en el hero.
3. Cerrar por WhatsApp con mensaje prearmado que empiece con "pedido:".

## Público
- Principal: empresas de repuestos y mantenimiento (B2B), Zona Norte GBA.
- Secundario: particulares que necesitan una pieza puntual.
- Tono: profesional, directo, técnico pero entendible. Español rioplatense (vos).

## Estética — rebranding DepthCo (misma línea que el Instagram nuevo)
Concepto: "CAPA POR CAPA". Referencia: Dirk vander Kooij (piezas impresas con la línea de capa visible y orgullosa, material honesto, cálido e industrial a la vez).

Paleta "Óxido — marrón industrial" (definir como variables CSS en :root; ajustar hex al tono exacto del IG si Nacho lo pasa):
```css
--hueso:   #EDE6DA;  /* fondo principal, claro y cálido */
--acero:   #8A8F94;  /* textos secundarios, bordes, líneas finas */
--oxido:   #A4522F;  /* acento: botones, precios, links, CTA de WhatsApp */
--nogal:   #5B3A29;  /* marrón profundo: títulos, bloques destacados, footer */
--grafito: #2B2A28;  /* texto principal y secciones oscuras */
```
- Marrón (nogal/óxido) es el color protagonista de la marca. Usar hueso como fondo general y alternar secciones en nogal o grafito para dar ritmo.
- Motivo gráfico "capa por capa": líneas horizontales finas y paralelas (como capas de impresión) en fondos sutiles, bandas y en el hover de tarjetas.
- Portada (dic-2026): un torno de taller parado porque se le partió la palanca de velocidades. Con el scroll: sale la palanca rota, se apoya con moneda y regla, se releva (líneas de medición), se imprime en óxido, se coloca y el plato vuelve a girar. Es para el público B2B: máquina parada por una pieza de plástico.
  - El torno está modelado sobre las medidas del Harrison M300, sin marca. Es un render y se aclara en pantalla.
  - Es una película: renders hechos antes (Blender, trazado de rayos) en `peliculas/torno-g.mp4` (compu) y `torno-c.mp4` (celular, recorte vertical). `pelicula.js` elige el cuadro según el scroll con WebCodecs, funde cuadros vecinos y suaviza la rueda del mouse. `pelicula.css` tiene la mecánica; cada página, sus colores.
  - Los mp4 van en H.264, sin cuadros B y con un cuadro clave cada 8 (si no, no se puede ir para atrás con fluidez).
  - `data-tramos` dice en qué cuadro empieza cada paso; `data-piso`, el color del fondo en cada momento (celular); `data-desde`/`data-hasta`, cuándo se ve cada texto.
  - Con movimiento reducido o ahorro de datos no se pone la clase `.con-peli`: imagen quieta y pasos como lista. Mantener esa versión andando.
  - Descartados por el dueño: engranaje, tapa de EcoSport, rodete, perilla de cocina, cinta transportadora, motor, brazo robot.
- Portadas que rotan (`portadas.js`, dic-2026): el torno, el tocadiscos y las de los próximos reels. Todas cuentan la misma historia en los mismos tramos (se rompió una pieza de plástico, moneda y regla, relevado, impresión en óxido, vuelve a andar). La de un reel entra unos días después de publicarlo, nunca el mismo día. Fechas en `config.js` (`PORTADAS`, `PORTADA_ROTA_DIAS`), editables en el panel. index.html lleva escrita la del torno, que es la de respaldo.
  - Tocadiscos (`peliculas/tocadiscos-*.mp4`): se partió la bisagra de la tapa; con el repuesto la tapa abre y el disco vuelve a girar. Es un render y se aclara en pantalla.
  - Aspiradora de taller (`peliculas/aspiradora-*.mp4`): se partió la traba de la tapa, la tapa no cierra y no aspira; con el repuesto cierra y levanta la viruta. En los textos no usar "chupar" (no le gusta al dueño). Es un render y se aclara en pantalla.
  - Avión de papel hecho de plástico (`peliculas/avion-*.mp4`): se le partió un ala; se mide abierto, se imprime plano, se dobla y vuelve a volar. Todavía no se imprimió de verdad: no mostrarlo como trabajo hecho. Es un render y se aclara en pantalla.
  - Licuadora (`peliculas/licuadora-*.mp4`): el motor gira y no licúa porque el acople de goma se quedó sin dientes; con el repuesto vuelve a licuar. Es la cocina del reel. Es un render y se aclara en pantalla.
  - Auto (`peliculas/auto-*.mp4`): se partió la grampa que sostiene el vidrio; con el repuesto vuelve a subir. Historia inventada: no mostrarlo como trabajo hecho. Es un render y se aclara en pantalla. Lleva crédito obligatorio del modelo 3D (`credito` en portadas.js, licencia CC BY 4.0): no sacarlo.
  - Batidora (`peliculas/batidora-*.mp4`): la máquina en corte, con el engranaje de nylon sin dientes; con el repuesto vuelve a amasar. Es un render y se aclara en pantalla.
  - Aluminio (`peliculas/aluminio-*.mp4`): brazo robot parado porque se partió un dedo de aluminio de la pinza; se imprime en nylon con carbono y vuelve a levantar botellas. Ejemplo inventado: no mostrarlo como trabajo hecho. Es un render y se aclara en pantalla.
  - Motor (`peliculas/motor-*.mp4`): el soporte de los cables se ablandó con el calor del escape; con el repuesto en nylon con vidrio quedan firmes. Historia inventada: no mostrarlo como trabajo hecho. Es un render y se aclara en pantalla. Lleva crédito obligatorio del modelo 3D (CC BY 4.0): no sacarlo.
  - Mate (`peliculas/mate-*.mp4`): la base del mate se ablandó con el agua caliente y se hunde; con la nueva, en un material que aguanta, queda firme. Historia inventada: no mostrarlo como trabajo hecho. Es un render y se aclara en pantalla.
  - Silla (`peliculas/silla-*.mp4`): se partió el regatón de una pata y el caño raya el piso; con los nuevos de TPU no raya más. Historia inventada: no mostrarlo como trabajo hecho. Es un render y se aclara en pantalla.
  - Autito (`peliculas/autito-*.mp4`): autito a control remoto con la rueda caída porque se partió el brazo de la suspensión; con el nuevo vuelve a saltar. Historia inventada: no mostrarlo como trabajo hecho. Es un render y se aclara en pantalla. Lleva crédito obligatorio del modelo 3D (CC BY 4.0): no sacarlo.
  - Control remoto (`peliculas/control-*.mp4`): la tapa de las pilas vive con cinta porque se partió la traba; con la nueva se cae y no se abre. Historia inventada y la pieza todavía no se imprimió: no mostrarlo como trabajo hecho. Es un render y se aclara en pantalla.
  - Color del piso (celular): tiene que contrastar con el texto de cada paso; `piso2.py` (en /mnt/project-files/web-depthco/) arma la lista `piso` desde los cuadros.
- Apertura (`apertura.js`, dic-2026): el símbolo se imprime capa por capa, se arma el logo, vuela al menú y el telón se abre en nueve capas. Una vez por sesión, en la primera página que se abre (portada o llaveros). Un toque o el scroll la adelantan. Es la única que imprime de abajo hacia arriba.
- Resto de la página: menú propio, sin banda en movimiento (era copia), títulos `[data-split]` palabra por palabra, párrafo `[data-scrub]` que se enciende, `.magnetic`, `[data-nav]` (menú que se oculta al bajar) y `[data-capas]` (el símbolo del cierre se arma en capas). Llaveros protagoniza desde la barra superior "Repuestos · Llaveros (desde $X)" (.mundos), igual que en su página; sin sección de productos en la portada.
- Movimiento en `motion.js` (sin librerías). TODO entra de ARRIBA HACIA ABAJO, solo opacity/transform (nada de clip-path en bloques grandes ni backdrop-filter), respetar prefers-reduced-motion. El contenido siempre visible en reposo.
- Película de llaveros (dic-2026, `peliculas/llaveros-*.mp4`, misma mecánica): la pesa rusa de Nitro Gym, el llavero real del dueño, tan realista que parezca foto. Terminado en una mesa con llaves, se imprime capa por capa, aparecen los colores, primer plano y piso de gimnasio con mancuerna. Es un render y se aclara en pantalla. Texturas y luces: Poly Haven (CC0).
- Llaveros, escala de precios (dic-2026): el total siempre sube y el precio por unidad siempre baja (`totalLlaveros` en catalogo-datos.js). Se prefiere que pidan más cantidad.
- Llaveros: marketing con el precio MÁS BAJO primero ("desde $X c/u comprando N o más") en el hero, en la portada y en la tabla de precios (ordenada del más barato al más caro, con "Mejor precio").
- Oferta de repuestos (dic-2026, sección `#oferta` de la portada): "El segundo repuesto, a mitad de precio" (`SEGUNDA_UNIDAD` en config.js, editable en el panel). Se descuenta de la impresión de la segunda unidad igual; no se suma al descuento por cantidad. Sin vencimientos inventados. La oferta de packs de llaveros se descartó: no volver a ponerla.
- Logo: "Co anidado" (símbolo C con la o adentro + "Depth"), en color de la paleta, nunca en blanco y negro. Archivo en /img/logo.svg (o .png). Si todavía no está, dejar un placeholder de texto "DepthCo" en nogal y un TODO.
- Tipografía: sans geométrica para títulos (Space Grotesk) + Inter para texto. Números de precio grandes, en óxido.
- Minimalista, industrial, cálido. Nada que parezca juguete o gimmick. Sin emojis. Fotos reales de piezas sobre fondo neutro.

## Stack técnico
- HTML + CSS + JS vanilla. Sin frameworks ni build step.
- Hosting: GitHub Pages (branch main, raíz del repo).
- three.js desde CDN para visor 3D y parseo de STL/3MF.
- Todo el cálculo corre en el navegador (no hay backend).
- Mobile first. Tiene que andar bien en celular.
- TODAS las constantes de precios de repuestos en `config.js` (un solo lugar para editar; también desde admin.html).

## Equipamiento (sección "Capacidad")
- Elegoo Centauri Carbon 2 con CANVAS: CoreXY cerrada, boquilla endurecida 350 °C, cama 110 °C, 4 colores. → todos los materiales, técnicos y multicolor
- Es la única impresora de DepthCo: no mencionar otras máquinas ni resina.
- Volumen máximo de impresión: 256 × 256 × 256 mm (CC2)
  - Si la pieza excede ese volumen en cualquier eje (probando las 3 orientaciones), mostrar:
    "Tu pieza supera 256 mm: la imprimimos en partes. Escribinos para cotizarla." y ocultar el precio.

## Materiales (precios de referencia dic-2026, ARS por kg, mercado argentino)
| id | Material | Grupo | Densidad (g/cm³) | Costo kg (ARS) | Velocidad (g/h) | Uso típico |
|---|---|---|---|---|---|---|
| pla    | PLA       | Estándar | 1.24 | 25000 | 25 | piezas generales, prototipos |
| petg   | PETG      | Estándar | 1.27 | 25000 | 20 | piezas mecánicas, resistencia a impacto |
| abs    | ABS       | Estándar | 1.04 | 28000 | 20 | temperatura, carcasas, piezas de motor |
| asa    | ASA       | Estándar | 1.07 | 30000 | 20 | exterior, resistencia UV |
| tpu    | TPU 95A   | Estándar | 1.21 | 45000 | 8  | flexibles: juntas, topes, fundas |
| placf  | PLA-CF    | Técnico  | 1.30 | 42000 | 20 | piezas rígidas con acabado técnico mate |
| petgcf | PETG-CF   | Técnico  | 1.29 | 38000 | 18 | engranajes, soportes estructurales |
| pa6    | Nylon PA6 | Técnico  | 1.14 | 50000 | 15 | engranajes, bujes, desgaste |
| pacf   | PA-CF     | Técnico  | 1.20 | 110000 | 15 | máxima rigidez y resistencia térmica |

- Velocidad (g/h) = estimación inicial para la CC2 con perfil estándar. Se calibra comparando contra el slicer (ver "Calibración").
- Mostrar los materiales agrupados (Estándar / Técnicos) con una línea de "cuándo conviene".

## Fórmula de precio (config.js)
```js
VALOR_HORA        = 2200   // ARS por hora de máquina (CC2, gama media-pro)
RECARGO_TECNICO   = 0.25   // +25% sobre la hora para materiales del grupo Técnico
CARGO_PREPARACION = 3000   // ARS fijo por trabajo (no por unidad): revisión de archivo, slicing, setup, retiro de soportes
MERMA             = 1.10   // +10% material por purgas, soportes y fallas
PRECIO_MINIMO     = 5000   // ARS por pedido
RECARGO_URGENTE   = 0.30   // +30% si el cliente marca "Urgente (menos de 48 h)"
FACTOR_RELLENO    = { 15: 0.40, 20: 0.45, 40: 0.60, 100: 1.00 } // fracción del volumen sólido, aprox
DESCUENTO_CANTIDAD = [ {desde: 5, desc: 0.05}, {desde: 10, desc: 0.10}, {desde: 50, desc: 0.15} ]
SEGUNDA_UNIDAD    = 0.5    // oferta: la segunda unidad igual paga la mitad de la impresión (0 = sin oferta)
CANTIDAD_CONSULTAR = 100   // desde 100 unidades: "Escribinos para precio por volumen"
```
Cálculo por unidad:
- volumen_cm3 = volumen de la malla
- gramos = volumen_cm3 × densidad × FACTOR_RELLENO[relleno]
- horas = gramos / velocidad
- material = gramos × MERMA × costo_kg / 1000
- hora = VALOR_HORA × (1 + RECARGO_TECNICO si es técnico)
- unitario = material + horas × hora

Total:
- subtotal = unitario × cantidad × (1 − descuento por cantidad) + CARGO_PREPARACION
- si urgente: subtotal × (1 + RECARGO_URGENTE)
- total = max(subtotal, PRECIO_MINIMO), redondeado a la centena
- Mostrar: total, precio por unidad, gramos y horas estimadas.
- Mostrar siempre: "Precio estimado. Confirmamos el valor final al revisar el archivo."

Chequeo contra el mercado (referencias de talleres argentinos 2026), la fórmula debe dar aprox:
- Engranaje PETG 18 g → ~$5.500 (mercado $3.500–5.500)
- Pieza PLA 80 g → ~$12.200 (mercado $7.000–20.000)
- Maceta PETG 120 g → ~$19.500 (mercado $14.000–22.000)
- Pieza PLA 300 g → ~$37.700 (mercado $25.000–60.000)
Posicionamiento: rango medio del mercado. Competitivo para B2B sin regalar el trabajo.

## Repuestos a medida (el cliente NO tiene archivo) — SERVICIO PRINCIPAL
Es el servicio central para B2B. El cliente trae o manda la pieza rota/discontinuada (o foto + medidas),
DepthCo la mide, la modela en CAD (Fusion 360), imprime una prueba de encaje y entrega.
En el mercado casi nadie publica precios ("precio a convenir"): mostrar precios "desde" es diferencial.

Precio = DISEÑO (se cobra una sola vez) + IMPRESIÓN (fórmula de arriba, por unidad), como DOS MÓDULOS SEPARADOS:
- Cada módulo tiene su propio precio y se muestra por separado. La impresión solo depende de material y máquina, nunca del nivel de diseño.
- Si el cliente trae el diseño (archivo), paga solo impresión aunque la pieza sea compleja.
- Urgente aplica a cada módulo. PRECIO_MINIMO y CARGO_PREPARACION solo a la impresión.

```js
VALOR_HORA_DISENO = 15000  // ARS por hora de modelado CAD
NIVELES_DISENO = {
  simple:   { desde: 20000, horas: "1–2 h", ejemplos: "bujes, separadores, tapas, perillas, clips, soportes planos" },
  media:    { desde: 50000, horas: "3–4 h", ejemplos: "engranajes, piezas con encastres o roscas, carcasas chicas", incluye: "1 prueba de encaje" },
  compleja: { desde: 90000, horas: "6+ h",  ejemplos: "curvas orgánicas, ensambles de varias piezas, ingeniería inversa fina", nota: "presupuesto cerrado tras ver la pieza" }
}
DISENO_BONIFICADO_DESDE = 10 // si piden 10+ unidades de la misma pieza, el diseño simple va bonificado (gratis)
PRUEBA_ENCAJE_EXTRA = 0.5  // cada prueba adicional: 50% del costo de impresión de esa pieza
ARCHIVO_STEP_CLIENTE = 0.5 // si el cliente quiere quedarse con el archivo CAD: +50% del diseño
```
Reglas comerciales (mostrarlas en la web):
- El diseño se paga una sola vez. El archivo queda guardado en DepthCo: la próxima unidad o reposición solo paga impresión. (Fideliza al cliente B2B.)
- Plazo: simple 3–5 días hábiles, media 5–7, compleja a convenir. (Competencia online: 7–10 días hábiles.)
- La muestra se recibe en San Isidro o por envío/moto a cargo del cliente.
- Si el repuesto original fallaba, se ofrece versión mejorada (material técnico, refuerzos). Mencionarlo como valor agregado.
- Anclaje de valor en el copy: "Un repuesto discontinuado no vale lo que pesa: vale la máquina que vuelve a funcionar."

En la web — RELEVAMIENTO DESDE FOTO O PIEZA (es como llegan hoy la mayoría de los clientes):
- El cotizador tiene DOS pestañas, con esta en PRIMER lugar y abierta por defecto:
  1. "Tengo una foto o la pieza" → relevamiento + diseño + impresión
  2. "Tengo el archivo (STL/3MF)" → cálculo automático
- El hero y la sección "Cómo trabajamos" tienen que dejar claro que NO hace falta archivo:
  "¿No tenés el archivo? No importa. Mandanos una foto y nosotros relevamos la pieza."
- Pestaña "Tengo una foto o la pieza":
  a) Paso 1 — ¿Qué tenés? (selector): "Solo fotos" / "Tengo la pieza (rota o entera)" / "Tengo un plano o croquis".
  b) Paso 2 — Nivel de la pieza (tarjetas con ejemplos + ilustración simple con el motivo de capas): Simple / Media / Compleja. Opción "No sé" → se cotiza como media y se aclara "lo confirmamos al ver las fotos".
  c) Paso 3 — Material (o "Recomendame vos"), cantidad, urgencia.
  d) Resultado: DOS módulos con precio propio: "Diseño desde $X" (nivel) e "Impresión $Y" (estimación con 50 g por unidad, aclarar que es estimado). Debajo, la suma como referencia. Si cantidad >= DISENO_BONIFICADO_DESDE y nivel simple: "Diseño bonificado".
  e) Guía "Cómo sacar las fotos para relevar tu pieza" (checklist visual, 4 ítems):
     - Foto de frente, de costado y de arriba.
     - Una regla, calibre o moneda al lado para tener escala.
     - La medida más importante anotada (diámetro de un eje, distancia entre agujeros, etc.).
     - Una foto de dónde va montada la pieza (ayuda a entender cómo trabaja).
     Si tiene la pieza: "Traela a San Isidro o mandala por envío/moto. Te la devolvemos con el repuesto."
  f) Botón WhatsApp con mensaje:
     "pedido: relevamiento | tengo: <fotos/pieza/plano> | nivel: <x> | material: <m> | cantidad: <n> | urgente: <sí/no> | diseño: desde $<X> | impresión: $<Y>. Te mando las fotos."
     Debajo: "Las fotos las mandás por WhatsApp después de tocar el botón."
- Sección "Cómo trabajamos" (proceso de relevamiento, 4 pasos con el motivo capa por capa):
  1. Mandás fotos o la pieza → 2. Relevamos y modelamos (te confirmamos precio y plazo) → 3. Prueba de encaje → 4. Repuesto final. El archivo queda guardado para la próxima.

## Calibración
Agregar al README una tabla para registrar piezas reales (gramos y horas del slicer vs. estimación del cotizador). Con 5 piezas por material, ajustar `velocidad` en config.js.

## Mensaje de WhatsApp
```
pedido:
Pieza: <nombre archivo>
Material: <material> | Color: <color> | Relleno: <%>
Cantidad: <n> | Urgente: <sí/no>
Medidas: <x × y × z mm>
Precio estimado: $<total> ($<unitario> c/u)
```

## Estructura de la página
1. Hero: "Tu repuesto discontinuado, fabricado en días. Solo necesitamos una foto." + "Precio al instante" + botones "Cotizá con una foto" (principal) y "Tengo el archivo" (secundario)
2. Cómo trabajamos (relevamiento en 4 pasos, en la misma escena 3D del hero)
3. Servicios: los 3 niveles de diseño con precio "desde" (cada uno abre el cotizador con ese nivel elegido), prototipos, series cortas, multicolor
4. Cotizador (sección central, 2 pestañas)
5. Materiales (cuándo usar cada uno)
6. Trabajos realizados: POSTERGADO, no incluir por ahora
7. Preguntas frecuentes: ¿necesito el archivo? (no), ¿qué fotos mando?, ¿hacen series?, ¿qué pasa si no encaja? (prueba de encaje incluida en media), ¿me quedo con el archivo?, envíos
8. Contacto + Instagram + botón flotante de WhatsApp en óxido

## Catálogo de productos (llaveros)
- Lámparas: SECCIÓN SACADA por pedido del dueño (dic-2026). No linkearla ni mencionarla. `lamparas.html` solo redirige a la portada; la página completa está en el commit f733ff1 y sus datos siguen en `data/catalogo.json`.
- Página aparte: `llaveros.html`. Misma paleta exacta (mismos hex, sin cambiar tonalidades), otra estética:
  - Llaveros: bloques de color, formas redondeadas, Bricolage Grotesque. Personalizador con precio por cantidad.
- Productos, precios y fotos solo en `data/catalogo.json` (lo leen las páginas con `catalogo-datos.js`). Pedido por WhatsApp con mensaje que empieza con "pedido:".
- Llaveros: con nombre, con logo (único que cobra diseño, una vez), del catálogo o "Tengo una idea" (sin cargo de diseño). Colores libres: lista editable + "Otro".

## Panel de administración (admin.html)
- Para el dueño: edita `data/catalogo.json` y `config.js` con formularios y guarda vía API de GitHub (token fine-grained, Contents read/write, guardado solo en localStorage del dispositivo). Sin token, descarga los archivos.
- Todo lo nuevo que sea "dato" (productos, precios, textos de catálogo) tiene que poder editarse desde el panel.
- NO generar ni dibujar imágenes de productos (ni SVG ilustrativos). Solo fotos reales; sin foto, mostrar el producto con texto.

## Seguridad
- Cada página tiene CSP en un <meta>. No agregar scripts inline ni de otros dominios sin actualizar la CSP.
- El importmap de three.js lleva huellas de integridad (sha384) y su hash (sha256) va en la CSP de index.html. Si se cambia, recalcular ambos.
- Nunca poner tokens ni claves en el repo. Mail armado por JS (no escribirlo en el HTML). Links de datos validados con `DepthCoDatos.url`.
- Correr `node test/seguridad.test.js`, `node test/precios.test.js` y `node test/portadas.test.js` antes de terminar.

## Reglas para Claude
- Commits chicos y descriptivos.
- No agregar dependencias fuera de CDNs.
- Constantes de precios de repuestos solo en `config.js`; catálogo solo en `data/catalogo.json`.
- Antes de terminar, verificar que la página abre sin errores en consola y que los 4 casos del "Chequeo contra el mercado" dan los valores esperados.
