/*
 * DepthCo — película que avanza con el scroll (portada, llaveros y lámparas).
 *
 * Cada película es un mp4 H.264 (peliculas/*.mp4) de renders hechos antes en Blender. No se reproduce: el scroll elige el cuadro.
 *   - Se baja de a poco y se empieza a ver con el primer tramo; no espera al archivo entero.
 *   - WebCodecs descomprime solo los cuadros cercanos. Entre un cuadro y el siguiente se funden los dos, así no hay saltos.
 *   - La posición persigue al scroll con un suavizado corto (RETRASO): la rueda del mouse avanza de a golpes y la imagen no.
 *   - Sin WebCodecs se usa un <video> y se mueve su tiempo.
 *   - Con movimiento reducido o ahorro de datos no se pone .con-peli: imagen quieta y pasos como lista.
 *
 * En el HTML: <section class="peli" data-peli="peliculas/x" data-tramos="0,48,…">
 *   data-tramos  en qué cuadro empieza cada paso; el número `u` va de 0 (portada) a 5 (final)
 *   data-piso    en qué valor de `u` el fondo tiene qué color (para el celular)
 *   data-desde / data-hasta en cada texto: entre qué valores de `u` se ve
 *
 * Los mp4 se codifican sin cuadros B y con un cuadro clave cada pocos (ver README, "Películas").
 */
(function () {
  const RETRASO = 0.13;   // segundos que tarda la imagen en alcanzar al scroll
  const TOPE = 2.6;       // pasos por segundo, como máximo, al saltar lejos
  const BLOQUES = 5;      // grupos de cuadros descomprimidos a la vez

  const seccion = document.querySelector(".peli");
  if (!seccion || !document.documentElement.classList.contains("con-peli")) return;
  const lienzo = seccion.querySelector("canvas");
  const g = lienzo.getContext("2d", { alpha: false });
  const fija = seccion.querySelector(".peli__fija");
  const tramos = seccion.dataset.tramos.split(",").map(Number);
  const PASOS = tramos.length - 1;
  const celu = window.matchMedia("(max-aspect-ratio: 1/1)").matches;
  const archivo = seccion.dataset.peli + (celu ? "-c.mp4" : "-g.mp4");
  const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (u, a, b) => { const k = lim((u - a) / (b - a)); return k * k * (3 - 2 * k); };
  const cuadroDe = (u) => { const i = Math.min(PASOS - 1, Math.floor(u)); return tramos[i] + (tramos[i + 1] - tramos[i]) * (u - i); };

  function rendirse() {
    document.documentElement.classList.remove("con-peli");
    seccion.classList.remove("lista");
    vivo = false;
  }
  let vivo = true, pos = 0;

  /* ---------- Lectura del mp4 ---------- */
  function caja(d, desde, hasta, nombre) {
    for (let p = desde; p + 8 <= hasta;) {
      const largo = d.getUint32(p), tipo = String.fromCharCode(d.getUint8(p + 4), d.getUint8(p + 5), d.getUint8(p + 6), d.getUint8(p + 7));
      if (largo < 8) return null;
      if (tipo === nombre) return { ini: p + 8, fin: p + largo };
      p += largo;
    }
    return null;
  }
  // Devuelve el índice (dónde está cada cuadro) o null si todavía no bajó completo
  function indice(buf, hay) {
    const d = new DataView(buf);
    const moov = caja(d, 0, hay, "moov");
    if (!moov || moov.fin > hay) return null;
    let c = moov;
    for (const n of ["trak", "mdia", "minf", "stbl"]) c = caja(d, c.ini, c.fin, n);
    const en = (n) => caja(d, c.ini, c.fin, n).ini;
    const avc1 = caja(d, en("stsd") + 8, c.fin, "avc1");
    const avcc = caja(d, avc1.ini + 78, avc1.fin, "avcC");
    const sz = en("stsz"), fijo = d.getUint32(sz + 4), n = d.getUint32(sz + 8);
    const co = en("stco"), nco = d.getUint32(co + 4), sc = en("stsc"), nsc = d.getUint32(sc + 4), ss = en("stss"), nss = d.getUint32(ss + 4);
    const cuadros = [];
    let i = 0;
    for (let k = 0, r = 0; k < nco; k++) {
      while (r + 1 < nsc && d.getUint32(sc + 8 + (r + 1) * 12) <= k + 1) r++;
      let pos = d.getUint32(co + 8 + k * 4);
      for (let m = d.getUint32(sc + 12 + r * 12); m > 0 && i < n; m--, i++) {
        const t = fijo || d.getUint32(sz + 12 + i * 4);
        cuadros.push({ pos, t });
        pos += t;
      }
    }
    const claves = [];
    for (let k = 0; k < nss; k++) claves.push(d.getUint32(ss + 8 + k * 4) - 1);
    const hex = (k) => d.getUint8(avcc.ini + k).toString(16).padStart(2, "0");
    return {
      cuadros, claves,
      ancho: d.getUint16(avc1.ini + 24), alto: d.getUint16(avc1.ini + 26),
      config: { codec: "avc1." + hex(1) + hex(2) + hex(3), description: buf.slice(avcc.ini, avcc.fin), optimizeForLatency: true },
    };
  }

  let datos = null, bajado = 0, idx = null;
  async function bajar() {
    const r = await fetch(archivo);
    if (!r.ok) throw new Error(r.status);
    const total = +r.headers.get("content-length") || 0;
    datos = new Uint8Array(total || 1 << 20);
    const lector = r.body.getReader();
    for (;;) {
      const { done, value } = await lector.read();
      if (done) break;
      if (bajado + value.length > datos.length) { const m = new Uint8Array(Math.max(datos.length * 2, bajado + value.length)); m.set(datos); datos = m; }
      datos.set(value, bajado);
      bajado += value.length;
      if (!idx) { idx = indice(datos.buffer, bajado); if (idx) await preparar(); }
      despertar();
    }
    if (!idx) throw new Error("mp4");
    // Bajó todo y el navegador no pudo mostrar nada: queda la versión quieta
    setTimeout(() => { if (!seccion.classList.contains("lista")) rendirse(); }, 6000);
  }

  /* ---------- Descompresión por grupos ---------- */
  const mapas = new Map(), hechos = new Set();
  let deco = null, ocupado = false, video = null, buscando = false;

  async function preparar() {
    const si = window.VideoDecoder && await VideoDecoder.isConfigSupported(idx.config).then((s) => s.supported, () => false);
    if (si) nuevoDeco(); else conVideo();
    medir();
  }
  function nuevoDeco() {
    deco = new VideoDecoder({
      output(f) {
        const n = f.timestamp;
        createImageBitmap(f).then((m) => { if (mapas.has(n)) mapas.get(n).close(); mapas.set(n, m); despertar(); }).finally(() => f.close());
      },
      error() { deco = null; ocupado = false; hechos.clear(); if (vivo && !video) conVideo(); },
    });
    deco.configure(idx.config);
  }
  const finDe = (b) => (b + 1 < idx.claves.length ? idx.claves[b + 1] : idx.cuadros.length);
  const bloqueDe = (f) => { let b = 0; while (b + 1 < idx.claves.length && idx.claves[b + 1] <= f) b++; return b; };
  const bajo = (b) => { const u = idx.cuadros[finDe(b) - 1]; return u.pos + u.t <= bajado; };

  let sentido = 1;
  function descomprimir(f) {
    if (!deco || ocupado) return;
    const b = bloqueDe(f), s = sentido;
    const quiero = [b, b + s, b - s, b + 2 * s, b + 3 * s].filter((x) => x >= 0 && x < idx.claves.length).slice(0, BLOQUES);
    hechos.forEach((x) => {
      if (quiero.includes(x)) return;
      hechos.delete(x);
      for (let i = idx.claves[x]; i < finDe(x); i++) if (mapas.has(i)) { mapas.get(i).close(); mapas.delete(i); }
    });
    const sig = quiero.find((x) => !hechos.has(x) && bajo(x));
    if (sig === undefined) return;
    ocupado = true;
    hechos.add(sig);
    for (let i = idx.claves[sig]; i < finDe(sig); i++) {
      const c = idx.cuadros[i];
      deco.decode(new EncodedVideoChunk({ type: i === idx.claves[sig] ? "key" : "delta", timestamp: i, data: datos.subarray(c.pos, c.pos + c.t) }));
    }
    deco.flush().then(() => { ocupado = false; despertar(); }, () => { ocupado = false; });
  }

  // Navegadores sin WebCodecs: se mueve el tiempo de un <video> (30 cuadros por segundo)
  function conVideo() {
    video = document.createElement("video");
    video.muted = true; video.playsInline = true; video.preload = "auto"; video.src = archivo;
    video.addEventListener("seeked", () => { buscando = false; despertar(); });
    video.addEventListener("loadeddata", despertar);
    video.addEventListener("error", rendirse);
    video.load();
  }

  /* ---------- Dibujo ---------- */
  let W = 0, H = 0, arriba = 0, largo = 1;
  let barra = 0, altoIni = 0;
  function medir() {
    const r = fija.getBoundingClientRect(), s = seccion.getBoundingClientRect();
    arriba = s.top + window.scrollY;
    largo = Math.max(1, s.height - r.height);
    if (!idx) return;
    // No tiene sentido dibujar con más puntos que los que trae la película
    const esc = Math.min(window.devicePixelRatio || 1, celu ? idx.ancho / r.width : Math.max(idx.ancho / r.width, idx.alto / r.height), 2);
    const menu = document.querySelector("[data-nav]");
    barra = menu ? menu.offsetHeight * esc : 0;
    // En el celular, la imagen de la portada termina donde empieza el título
    const texto = seccion.querySelector(".peli__portada > *");
    altoIni = Math.max(r.height * 0.3, texto.offsetTop + 30) * esc - barra;
    const w = Math.round(r.width * esc), h = Math.round(r.height * esc);
    if (w !== W || h !== H) {
      W = lienzo.width = w; H = lienzo.height = h;
      g.imageSmoothingQuality = "high";
      dibujado = "";
    }
  }
  // Color del piso en cada momento (data-piso): en el celular la imagen se funde con él y sigue hacia abajo, detrás del texto
  const pisos = (seccion.dataset.piso || "0 2B2A28").split(",").map((p) => {
    const [u, c] = p.trim().split(" ");
    return { u: +u, c: [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16)) };
  });
  function piso(u) {
    let i = 0;
    while (i + 1 < pisos.length && pisos[i + 1].u <= u) i++;
    const a = pisos[i], b = pisos[Math.min(i + 1, pisos.length - 1)], k = b.u > a.u ? lim((u - a.u) / (b.u - a.u)) : 0;
    return a.c.map((v, j) => Math.round(v + (b.c[j] - v) * k)).join(",");
  }
  // Computadora: cubre la pantalla. Celular: ocupa la parte de arriba y se funde con el piso.
  function pintar(m, alfa) {
    const mw = m.videoWidth || m.width, mh = m.videoHeight || m.height;
    g.globalAlpha = alfa;
    if (!celu) {
      const e = Math.max(W / mw, H / mh), w = mw * e, h = mh * e;
      g.drawImage(m, (W - w) * (W / H < mw / mh ? 0.86 : 0.5), (H - h) * 0.55, w, h);
      return;
    }
    // En la portada la imagen arranca debajo del menú, y es más baja porque el texto es más largo
    const k = suave(pos, 0.2, 0.8), y0 = barra * (1 - suave(pos, 0.05, 0.55)), alto = altoIni + (H * 0.62 - altoIni) * k, e = Math.max(W / mw, alto / mh), w = mw * e, h = mh * e, f = alto * 0.3, c = piso(pos);
    g.drawImage(m, (W - w) / 2, y0 + (alto - h) / 2, w, h);
    g.fillStyle = `rgb(${c})`;
    if (y0 > 0) g.fillRect(0, 0, W, y0);
    g.fillRect(0, y0 + alto - 1, W, H - y0 - alto + 1);
    const d = g.createLinearGradient(0, y0 + alto - f, 0, y0 + alto);
    d.addColorStop(0, `rgba(${c},0)`); d.addColorStop(0.5, `rgba(${c},.6)`); d.addColorStop(1, `rgb(${c})`);
    g.fillStyle = d;
    g.fillRect(0, y0 + alto - f, W, f);
  }
  let dibujado = "";
  function cuadro(f, quieto) {
    const n = idx.cuadros.length - 1;
    f = lim(f, 0, n);
    if (video) {
      if (video.readyState >= 2) { pintar(video, 1); seccion.classList.add("lista"); }
      const t = (Math.round(f) + 0.5) / 30;
      if (!buscando && Math.abs(video.currentTime - t) > 0.02) { buscando = true; video.currentTime = t; }
      return !buscando;
    }
    descomprimir(f);
    const a = Math.floor(f), b = Math.min(n, a + 1);
    // Al frenar, la mezcla se resuelve hacia un solo cuadro: quieta, la imagen queda nítida
    const mezcla = quieto === 1 ? Math.round(f - a) : lim((f - a - 0.5) * (1 + 30 * quieto * quieto) + 0.5);
    let ma = mapas.get(a), mb = mapas.get(b);
    const exacto = (ma || mezcla === 1) && (mb || mezcla === 0);
    if (!exacto) {
      let d = 1e9;
      ma = null; mb = null;
      mapas.forEach((m, k) => { if (Math.abs(k - f) < d) { d = Math.abs(k - f); ma = m; clave = "~" + k; } });
      if (!ma) return false;
      if (clave !== dibujado) { pintar(ma, 1); dibujado = clave; }
    } else {
      const c = a + ":" + mezcla.toFixed(3) + (celu ? pos.toFixed(3) : "");
      if (c !== dibujado) {
        if (mezcla < 1) pintar(ma, 1);
        if (mezcla > 0) pintar(mb, mezcla);
        dibujado = c;
      }
    }
    seccion.classList.add("lista");
    return !!exacto && !ocupado;
  }
  let clave = "";

  /* ---------- Textos: entran desde arriba y salen hacia abajo ---------- */
  const textos = [...seccion.querySelectorAll("[data-desde]")].map((el) => ({ el, a: +el.dataset.desde, b: +el.dataset.hasta, v: -1 }));
  const barras = [...seccion.querySelectorAll(".peli__avance i")];
  const avance = seccion.querySelector(".peli__avance");
  const avisar = (u) => seccion.dispatchEvent(new CustomEvent("pelicula", { detail: u }));
  function escribir(u) {
    textos.forEach((t) => {
      const entra = t.a <= 0 ? 1 : suave(u, t.a, t.a + 0.2), sale = t.b >= PASOS ? 0 : suave(u, t.b - 0.2, t.b);
      const v = +(entra * (1 - sale)).toFixed(3), y = Math.round((entra - 1) * 34 + sale * 34);
      if (v === t.v) return;
      t.v = v;
      t.el.style.opacity = v;
      t.el.style.visibility = v < 0.01 ? "hidden" : "visible";
      t.el.style.transform = `translate3d(0,${y}px,0)`;
    });
    if (avance) avance.style.opacity = suave(u, 0.8, 1.1);
    barras.forEach((b, i) => { b.style.transform = `scaleX(${lim(u - i - 1).toFixed(3)})`; });
    avisar(u);
  }

  /* ---------- Bucle: solo corre mientras algo cambia ---------- */
  let antes = 0, andando = false;
  // Un respiro al final, para que el último cuadro se vea quieto antes de seguir con la página
  const meta = () => lim((window.scrollY - arriba) / largo / 0.95) * PASOS;
  function bucle(t) {
    if (!vivo) { andando = false; return; }
    const dt = Math.min(0.05, (t - antes) / 1000 || 0.016);
    antes = t;
    const m = meta(), falta = m - pos;
    let paso = falta * (1 - Math.exp(-dt / RETRASO));
    paso = lim(paso, -TOPE * dt, TOPE * dt);
    // Muy lejos (un enlace, la tecla Fin): no se recorre todo cuadro por cuadro
    if (Math.abs(falta) > 1.6) paso = falta * 0.12;
    if (Math.abs(falta) > 0.0005) { pos += paso; sentido = falta > 0 ? 1 : -1; } else pos = m;
    escribir(pos);
    const vel = pos === m ? 0 : Math.abs(paso) / dt;   // al llegar, un solo cuadro nítido (si no, podía quedar la mezcla de dos)
    const listo = idx && (deco || video) ? cuadro(cuadroDe(pos), 1 - lim(vel / 0.12)) : false;
    if (pos !== m || !listo) requestAnimationFrame(bucle); else andando = false;
  }
  function despertar() { if (!andando && vivo) { andando = true; antes = performance.now(); requestAnimationFrame(bucle); } }

  window.addEventListener("scroll", despertar, { passive: true });
  new ResizeObserver(() => { medir(); despertar(); }).observe(fija);
  window.addEventListener("load", () => { medir(); despertar(); });
  medir();
  escribir(0);
  bajar().catch(() => { if (!mapas.size && !video) rendirse(); });
})();
