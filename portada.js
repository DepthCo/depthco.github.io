/*
 * DepthCo — portada: la tapa de una EcoSport, de la foto al repuesto, en una secuencia de renders que avanza con el scroll.
 *
 * Los cuadros (secuencia/g y secuencia/c) se calculan antes, con trazado de rayos: los genera escena.py (Blender), que está en los archivos del proyecto, no en el repo.
 *   0 a 31    giro corto del comienzo; después siguen al mouse
 *   32 a 157  la historia. Depende de un solo número, `u`:
 *             0 → 1 portada · 1 → 2 fotos · 2 → 3 relevamiento · 3 → 4 impresión · 4 → 5 repuesto final
 *
 * motion.js pone la clase .con3d en <html> si no se pidió reducir el movimiento.
 * Sin esa clase la portada muestra una imagen fija y los pasos se leen como una lista común.
 */
(function () {
  const html = document.documentElement;
  const relato = document.querySelector(".relato");
  const escena = document.querySelector(".escena");
  if (!relato || !html.classList.contains("con3d")) return;

  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mezcla = (a, b, k) => a + (b - a) * k;
  const tramo = (u, a, b) => { const k = lim((u - a) / (b - a)); return k * k * (3 - 2 * k); };

  const GIRO = 32, HISTORIA = 126, TOTAL = GIRO + HISTORIA;
  const ALTO_MM = 39.2, CAPAS = Math.round(ALTO_MM / 0.2);

  const lienzo = document.getElementById("escena-3d");
  const g = lienzo.getContext("2d");
  const acciones = document.querySelector(".hero__actions");

  /* ---------- Cuadros: se bajan de grueso a fino y se decodifican solo los cercanos ---------- */
  // En celular o con ahorro de datos: imágenes más chicas y la mitad de los cuadros
  const chica = (navigator.connection && navigator.connection.saveData) || Math.min(window.innerWidth, window.innerHeight) < 700;
  const salto = chica ? 2 : 1;
  const url = (i) => `secuencia/${chica ? "c" : "g"}/${String(i).padStart(3, "0")}.webp`;
  const blobs = new Map(), mapas = new Map(), pidiendo = new Set();

  const orden = [];
  const sumar = (i) => { i -= i % salto; if (i < TOTAL && !orden.includes(i)) orden.push(i); };
  sumar(GIRO);
  for (let i = 0; i < GIRO; i++) sumar(i);
  [16, 8, 4, 2, 1].forEach((p) => { for (let i = GIRO; i < TOTAL; i += p) sumar(i); });

  let fallas = 0, giroListo = false;
  function bajar() {
    const i = orden.shift();
    if (i === undefined) return;
    fetch(url(i)).then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then((b) => {
      blobs.set(i, b);
      if (!giroListo && Array.from({ length: GIRO / salto }, (_, k) => k * salto).every((k) => blobs.has(k))) { giroListo = true; empezarGiro(); }
      seguir();
    }).catch(() => {
      // Sin la primera imagen no hay escena: queda la versión quieta
      if (i === GIRO || ++fallas > 12) { orden.length = 0; html.classList.remove("con3d"); }
    }).finally(bajar);
  }

  function decodificar(i) {
    if (mapas.has(i) || pidiendo.has(i) || !blobs.has(i)) return;
    pidiendo.add(i);
    createImageBitmap(blobs.get(i)).then((m) => { mapas.set(i, m); seguir(); }).catch(() => blobs.delete(i)).finally(() => pidiendo.delete(i));
  }
  // El cuadro pedido o el más cercano que ya esté decodificado, sin pasar de la historia al giro
  function buscar(i) {
    i = Math.round(i / salto) * salto;
    const desde = i < GIRO ? 0 : GIRO, hasta = i < GIRO ? GIRO - salto : TOTAL - salto;
    i = lim(i, desde, hasta);
    let cerca = i;
    for (let d = 0; d < TOTAL; d += salto) {
      if (i - d >= desde && blobs.has(i - d)) { cerca = i - d; break; }
      if (i + d <= hasta && blobs.has(i + d)) { cerca = i + d; break; }
    }
    decodificar(cerca);
    for (let d = salto; d <= 6 * salto; d += salto) { if (i + d <= hasta) decodificar(i + d); if (i - d >= desde) decodificar(i - d); }
    if (mapas.size > 30) [...mapas.keys()].sort((a, b) => Math.abs(b - i) - Math.abs(a - i)).slice(0, mapas.size - 24).forEach((k) => { mapas.get(k).close(); mapas.delete(k); });
    let mejor = null, dist = 1e9;
    mapas.forEach((m, k) => { const d = Math.abs(k - i); if (d < dist) { dist = d; mejor = m; } });
    return mejor;
  }

  /* ---------- Ubicación de la imagen (cuadrada) en la pantalla ---------- */
  let W = 0, H = 0, dpr = 0, angosta = false, bajo = 0;
  function lugar(u) {
    if (!angosta) { const t = Math.min(W * 0.62, H * 1.08, 1080); return { t, x: W / 2 + Math.min(W * (0.235 - 0.035 * tramo(u, 4.1, 4.5)), 450), y: H * mezcla(0.56, 0.51, tramo(u, 0, 0.9)) }; }
    const k = tramo(u, 0, 0.9), t0 = Math.min(W * 1.06, 720), t1 = Math.min(W * 1.12, H * 0.68);
    return { t: mezcla(t0, t1, k), x: W / 2, y: mezcla(Math.min(bajo + t0 * 0.38, H * 0.92), H * 0.35, k) };
  }

  /* ---------- Textos, fondos y cotas ---------- */
  const pasos = [...escena.querySelectorAll(".paso")];
  const fondos = [...escena.querySelectorAll(".fondo")]; // plano (nogal), impresora (grafito), final (hueso)
  const puntos = [...escena.querySelectorAll(".avance i")];
  const avance = escena.querySelector(".avance");
  const pie = document.querySelector(".hero__pie span");
  const visor = escena.querySelector(".visor");
  const cotas = [...escena.querySelectorAll(".cota")];
  const lineas = [...escena.querySelectorAll(".cotas line")];
  const contador = escena.querySelector("[data-capa]");
  const poner = (el, prop, v) => { if (el["_" + prop] !== v) { el["_" + prop] = v; el.style[prop] = v; } };

  function ponerTextos(u, l) {
    fondos.forEach((f, i) => poner(f, "transform", `translate3d(0,${((tramo(u, i + 1.88, i + 2.12) - 1) * 100).toFixed(2)}%,0)`));
    pasos.forEach((p, i) => {
      const entra = i === 0 ? tramo(u, 0.72, 0.95) : tramo(u, i + 1.06, i + 1.2);
      const sale = i === pasos.length - 1 ? 0 : tramo(u, i + 1.8, i + 1.92);
      const o = entra * (1 - sale);
      poner(p, "opacity", o.toFixed(3));
      poner(p, "visibility", o < 0.01 ? "hidden" : "visible");
      poner(p, "transform", `translate3d(0,${((entra - 1) * 28 + sale * 28).toFixed(1)}px,0)`);
    });
    puntos.forEach((p, i) => poner(p, "transform", `scaleX(${lim(u - 1 - i).toFixed(3)})`));
    poner(pie, "opacity", (1 - tramo(u, 0.02, 0.2)).toFixed(2));
    escena.classList.toggle("es-oscura", u > 2 && u < 4);
    poner(avance, "opacity", tramo(u, 0.8, 1).toFixed(2));
    poner(visor, "opacity", (tramo(u, 1.0, 1.08) * (1 - tramo(u, 1.78, 1.88))).toFixed(2));
    poner(visor, "width", Math.round(Math.min(l.t * 0.8, W - 32)) + "px");
    poner(visor, "left", Math.round(l.x) + "px");
    poner(visor, "top", Math.round(l.y) + "px");
    visor.classList.toggle("disparo", u > 1 && u < 1.8 && Math.abs((u - 1.12) % 0.3) < 0.02);
    const n = Math.round(lim((u - 3.12) / 0.74) * CAPAS) + " de " + CAPAS;
    if (contador._n !== n) { contador._n = n; contador.textContent = n; }
  }

  // Misma cámara que escena.py en el tramo del relevamiento: [u, giro°, altura°, distancia, alto del objetivo]
  const CAMARA = [[2.15, 150, 26, 21.5, 1.6], [2.95, 205, 20, 21.5, 1.6]];
  function proyectar(u, [x, y, z], l) {
    const k = tramo(u, 2.15, 2.95), [, gi, al, D, tz] = CAMARA[0].map((a, i) => mezcla(a, CAMARA[1][i], k));
    const a = gi * Math.PI / 180, e = al * Math.PI / 180;
    z -= tz;
    const lado = x * Math.cos(a) + y * Math.sin(a), hondo = x * Math.sin(a) - y * Math.cos(a);
    const arriba = z * Math.cos(e) - hondo * Math.sin(e), prof = D - hondo * Math.cos(e) - z * Math.sin(e);
    const f = 85 / 36 * l.t / prof;
    return [l.x + lado * f, l.y - arriba * f];
  }
  // Cada cota: dos puntos de la pieza (en centímetros) y dónde va la etiqueta sobre esa línea
  const MEDIDAS = [
    [[-2.78, 2.95, 1.69], [2.34, 2.95, 1.69], 0.32],
    [[-3.2, 2.4, 1.69], [-3.2, -1.95, 1.69], 0.6],
    [[1.8, 1.21, 0.2], [2.6, 3.4, -0.75], 1]
  ];
  function ponerCotas(u, l) {
    MEDIDAS.forEach(([a, b, k], i) => {
      const o = tramo(u, 2.52 + i * 0.07, 2.62 + i * 0.07) * (1 - tramo(u, 2.84, 2.92));
      poner(cotas[i], "opacity", o.toFixed(2));
      poner(lineas[i], "opacity", o.toFixed(2));
      if (o < 0.01) return;
      const [x1, y1] = proyectar(u, a, l), [x2, y2] = proyectar(u, b, l), an = cotas[i].offsetWidth;
      const x = lim(mezcla(x1, x2, k) - an / 2, 10, W - an - 10), y = mezcla(y1, y2, k) - 15;
      cotas[i].style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      Object.entries({ x1, y1, x2, y2 }).forEach(([n, v]) => lineas[i].setAttribute(n, v.toFixed(1)));
    });
  }

  /* ---------- Bucle: corre solo con la escena en pantalla y mientras algo cambia ---------- */
  let uDestino = 0, uVisto = 0, giro = 0, giroDestino = 0, entrada = null, antes = 0, visible = true, pedido = 0, ultimo = null, ultimoU = -1;

  function empezarGiro() { if (uDestino < 0.05) { entrada = 0; giro = GIRO - 1; } }
  function medirScroll() {
    const r = relato.getBoundingClientRect(), recorrido = (r.height - H * 2) / 4;
    uDestino = -r.top < H ? lim(-r.top / H) : lim(1 + (-r.top - H) / recorrido, 1, 5);
  }
  function dibujar(u, indice) {
    const l = lugar(u), m = buscar(indice);
    if (m && (m !== ultimo || u !== ultimoU)) {
      ultimo = m; ultimoU = u;
      g.clearRect(0, 0, lienzo.width, lienzo.height);
      g.drawImage(m, (l.x - l.t / 2) * dpr, (l.y - l.t / 2) * dpr, l.t * dpr, l.t * dpr);
      escena.classList.add("lista");
    }
    ponerTextos(u, l);
    ponerCotas(u, l);
  }
  function cuadro(t) {
    pedido = 0;
    const dt = Math.min(0.05, (t - antes) / 1000 || 0.016);
    antes = t;
    const enPortada = uDestino < 0.004 && uVisto < 0.02;
    if (entrada !== null) {
      // Entrada: la cámara gira y se asienta (espera a que termine la intro con el símbolo)
      if (!html.classList.contains("splash")) entrada += dt / 2.6;
      giro = (GIRO - 1) * Math.pow(1 - lim(entrada), 3);
      if (entrada >= 1 || !enPortada) entrada = null;
    } else giro += ((enPortada ? giroDestino : 0) - giro) * (1 - Math.exp(-dt * (enPortada ? 4 : 16)));
    if (giro < 0.5 || enPortada) uVisto += (uDestino - uVisto) * (1 - Math.exp(-dt * 9));
    if (Math.abs(uDestino - uVisto) < 0.0005) uVisto = uDestino;
    dibujar(uVisto, giro >= 0.5 ? giro : GIRO + uVisto / 5 * (HISTORIA - 1));
    if (uVisto !== uDestino || entrada !== null || Math.abs((enPortada ? giroDestino : 0) - giro) > 0.05) seguir();
  }
  function seguir() { if (!pedido && visible && !document.hidden) pedido = requestAnimationFrame(cuadro); }

  function ajustar() {
    const w = escena.clientWidth, h = escena.clientHeight, d = Math.min(window.devicePixelRatio || 1, 2);
    if (!w || !h) return;
    if (w !== W || h !== H || d !== dpr) {
      W = w; H = h; dpr = d;
      angosta = W < 900;
      lienzo.width = Math.round(W * dpr);
      lienzo.height = Math.round(H * dpr);
      ultimo = null;
    }
    bajo = acciones.getBoundingClientRect().bottom - relato.getBoundingClientRect().top;
    medirScroll();
    seguir();
  }

  new ResizeObserver(ajustar).observe(escena);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) { antes = performance.now(); medirScroll(); seguir(); } }).observe(relato);
  window.addEventListener("scroll", () => { if (visible) { medirScroll(); seguir(); } }, { passive: true });
  document.addEventListener("visibilitychange", seguir);
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    // La pieza acompaña al mouse
    window.addEventListener("pointermove", (e) => { giroDestino = (1 - e.clientX / window.innerWidth) * 16; if (visible && uDestino < 0.01) seguir(); }, { passive: true });
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustar);
  ajustar();
  uVisto = uDestino;
  for (let i = 0; i < 6; i++) bajar();
})();
