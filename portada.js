/*
 * DepthCo — escena 3D de la portada: un engranaje que se imprime, se rompe, se releva y vuelve a girar.
 *
 * La pieza es un engranaje helicoidal real (perfil de evolvente) armado como una impresión: una "capa" repetida
 * y girada un poco en cada nivel. Imprimir = mostrar más capas. Todo depende de un solo número, `u`:
 *   0 → 1  portada (la pieza terminada pasa a ser la pieza rota)
 *   1 → 2  paso 1, fotos · 2 → 3  paso 2, relevamiento · 3 → 4  paso 3, impresión · 4 → 5  paso 4, repuesto girando
 *
 * motion.js pone la clase .con3d en <html> si hay WebGL y no se pidió reducir el movimiento.
 * Sin esa clase (o si three.js no carga) la portada queda quieta y los pasos se leen como una lista común.
 */
const html = document.documentElement;
const relato = document.querySelector(".relato");
const escena = document.querySelector(".escena");
const lienzo = document.getElementById("escena-3d");

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mezcla = (a, b, k) => a + (b - a) * k;
// 0 antes de a, 1 después de b, suave en el medio
const tramo = (u, a, b) => { const k = lim((u - a) / (b - a)); return k * k * (3 - 2 * k); };

if (relato && html.classList.contains("con3d")) {
  import("three").then(iniciar).catch((err) => {
    console.warn("Portada sin 3D:", err);
    html.classList.remove("con3d");
  });
}

/* ---------- Medidas (1 unidad = 10 mm) ---------- */
const MODULO = 0.2, ALTO_CAPA = 0.04;
const CAPAS_CUERPO = 26, CAPAS_CUBO = 9, CAPAS = CAPAS_CUERPO + CAPAS_CUBO;
const Z1 = 20, Z2 = 12;                       // dientes de la pieza y del piñón
const GIRO_CAPA = 0.0085;                     // cuánto gira cada capa: la hélice del diente
const R1 = Z1 * MODULO / 2, R2 = Z2 * MODULO / 2;
const VUELTA = Math.PI * 2;

// Contorno de un engranaje con dientes de evolvente. El primer diente queda centrado en el ángulo 0.
function contorno(z) {
  const rp = z * MODULO / 2, ra = rp + MODULO * 0.95, rf = rp - MODULO * 1.2;
  const presion = 20 * Math.PI / 180, rb = rp * Math.cos(presion);
  const inv = (r) => { const a = Math.acos(Math.min(1, rb / r)); return Math.tan(a) - a; };
  const medio = Math.PI / (2 * z) - 0.012, base = inv(rp);
  const desde = Math.max(rb, rf + 0.01), flanco = [];
  for (let i = 0; i <= 5; i++) {
    const r = mezcla(desde, ra, i / 5);
    flanco.push([r, medio + base - inv(r)]);
  }
  const pts = [];
  for (let d = 0; d < z; d++) {
    const c = d / z * VUELTA, paso = Math.PI / z;
    pts.push([rf, c - paso * 0.92], [rf, c - flanco[0][1] - 0.02]);
    flanco.forEach(([r, a]) => pts.push([r, c - a]));
    flanco.slice().reverse().forEach(([r, a]) => pts.push([r, c + a]));
    pts.push([rf, c + flanco[0][1] + 0.02]);
  }
  return pts.map(([r, a]) => [Math.cos(a) * r, Math.sin(a) * r]);
}

function iniciar(THREE) {
  const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
  renderer.localClippingEnabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.7;

  const scene = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  /* ---------- Luz: un estudio chico hecho con paneles, más una luz principal ---------- */
  const estudio = new THREE.Scene();
  estudio.background = new THREE.Color(0x4a4038);
  [[0xfff3e2, 9, [0, 7, 1], [7, 0.1, 5]], [0xfff0dd, 6, [-7, 2, 3], [0.1, 5, 5]], [0xffc9a3, 3, [7, 1, -3], [0.1, 4, 6]], [0xffffff, 4, [1, 3, 8], [5, 2, 0.1]]]
    .forEach(([color, fuerza, pos, tam]) => {
      const panel = new THREE.Mesh(new THREE.BoxGeometry(...tam), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(fuerza) }));
      panel.position.set(...pos);
      estudio.add(panel);
    });
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(estudio, 0.03).texture;
  const luz = new THREE.DirectionalLight(0xfff1e0, 1.5);
  luz.position.set(-4, 6, 3);
  scene.add(luz);

  /* ---------- Capas ---------- */
  function forma(puntos, hacerAgujeros) {
    const s = new THREE.Shape(puntos.map(([x, y]) => new THREE.Vector2(x, y)));
    hacerAgujeros(s);
    return s;
  }
  function circulo(s, x, y, r) { const p = new THREE.Path(); p.absarc(x, y, r, 0, VUELTA, true); s.holes.push(p); }
  // Agujero del eje con chavetero
  function eje(s, r) {
    const p = new THREE.Path(), a = 0.32;
    p.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    p.absarc(0, 0, r, a, VUELTA - a, false);
    p.lineTo(r * 1.32, -Math.sin(a) * r);
    p.lineTo(r * 1.32, Math.sin(a) * r);
    s.holes.push(p);
  }
  function capa(s, curvas) {
    // El canto redondeado de cada capa es lo que dibuja la línea de impresión
    const g = new THREE.ExtrudeGeometry(s, { depth: ALTO_CAPA * 0.36, bevelEnabled: true, bevelThickness: ALTO_CAPA * 0.3, bevelSize: 0.013, bevelOffset: -0.013, bevelSegments: 2, curveSegments: curvas });
    g.translate(0, 0, ALTO_CAPA * 0.3);
    g.rotateX(-Math.PI / 2);
    return g;
  }

  const redondo = (r, n) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * VUELTA) * r, Math.sin(i / n * VUELTA) * r]);
  const formaCuerpo = forma(contorno(Z1), (s) => {
    eje(s, 0.35);
    for (let i = 0; i < 5; i++) { const a = (i + 0.5) / 5 * VUELTA; circulo(s, Math.cos(a) * 1.16, Math.sin(a) * 1.16, 0.33); }
  });
  const formaCubo = forma(redondo(0.68, 72), (s) => eje(s, 0.35));
  const formaPinon = forma(contorno(Z2), (s) => eje(s, 0.3));

  // Material de la pieza, con el recorte "capa por capa" y la rotura hechos en el shader
  function materialPieza(color, extra) {
    const u = { uCapa: { value: CAPAS }, uRota: { value: 0 }, uTrozo: { value: extra && extra.trozo ? 1 : 0 }, uCalor: { value: 0 } };
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.04, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader
        .replace("#include <common>", "#include <common>\nattribute float aCapa; varying float vCapa; varying vec2 vPlano;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCapa = aCapa; vPlano = (instanceMatrix * vec4(position, 1.)).xz;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float uCapa, uRota, uTrozo, uCalor; varying float vCapa; varying vec2 vPlano;")
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
          float capa = floor(vCapa + .5); // la interpolación deja 23,9999: sin esto aparecen puntos sueltos
          float ang = atan(-vPlano.y, vPlano.x); if (ang < 0.) ang += 6.2831853;
          // Dos capas por vuelta de boquilla
          float tanda = floor(capa / 2.), actual = floor(uCapa / 2.), avance = fract(uCapa / 2.) * 6.2831853;
          if (tanda > actual || (tanda == actual && ang > avance)) discard;
          // Rotura: una cuña irregular del borde
          float da = abs(ang - 5.05), radio = length(vPlano);
          float filo = 1.02 + .12 * sin(ang * 9. + capa * .12) + .035 * sin(ang * 27. - capa * .3);
          bool afuera = radio > filo && da < .5 + .025 * sin(capa * .35 + radio * 7.);
          if (uTrozo > .5) { if (!afuera || uRota < .001) discard; }
          else if (uRota > .001 && afuera) discard;`)
        .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          // Lo recién depositado todavía está caliente
          float fresco = 1. - clamp((uCapa / 2. - capa / 2. - ang / 6.2831853) / .7, 0., 1.);
          totalEmissiveRadiance += vec3(.42, .1, .015) * fresco * fresco * uCalor;`);
    };
    m.userData.u = u;
    return m;
  }

  function apilar(geo, n, desde, giro, material) {
    const malla = new THREE.InstancedMesh(geo, material, n);
    const o = new THREE.Object3D(), ids = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      o.position.y = (desde + i) * ALTO_CAPA;
      o.rotation.y = i * giro;
      o.updateMatrix();
      malla.setMatrixAt(i, o.matrix);
      ids[i] = desde + i;
    }
    malla.geometry = geo.clone();
    malla.geometry.setAttribute("aCapa", new THREE.InstancedBufferAttribute(ids, 1));
    malla.frustumCulled = false;
    return malla;
  }

  const corte = new THREE.Plane(new THREE.Vector3(0, -1, 0), 10);   // deja ver lo que está debajo del escaneo
  const corteInv = new THREE.Plane(new THREE.Vector3(0, 1, 0), -10); // y las líneas, lo de arriba

  const matPieza = materialPieza(0xa4522f), matTrozo = materialPieza(0x8a8f94, { trozo: true });
  matPieza.clippingPlanes = [corte];
  matTrozo.clippingPlanes = [corte];
  const geoCuerpo = capa(formaCuerpo, 18), geoCubo = capa(formaCubo, 18);

  const pieza = new THREE.Group();
  pieza.add(apilar(geoCuerpo, CAPAS_CUERPO, 0, GIRO_CAPA, matPieza), apilar(geoCubo, CAPAS_CUBO, CAPAS_CUERPO, 0, matPieza));
  const trozo = apilar(geoCuerpo, CAPAS_CUERPO, 0, GIRO_CAPA, matTrozo);
  scene.add(pieza, trozo);

  const matPinon = materialPieza(0x2f2d2b);
  matPinon.roughness = 0.42;
  const pinon = apilar(capa(formaPinon, 14), CAPAS_CUERPO, 0, -GIRO_CAPA * Z1 / Z2, matPinon);
  const matEje = new THREE.MeshStandardMaterial({ color: 0xb9b4ac, metalness: 0.7, roughness: 0.3 });
  const eje1 = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 2.5, 48), matEje);
  const eje2 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 2.1, 48), matEje);
  scene.add(pinon, eje1, eje2);

  /* ---------- Plano: contornos y hélices de los dientes ---------- */
  const trazos = [];
  const lazo = (pts, y, giro) => pts.forEach((p, i) => {
    [p, pts[(i + 1) % pts.length]].forEach(([x, z]) => {
      const c = Math.cos(giro), s = Math.sin(giro);
      trazos.push(x * c - z * s, y, -(x * s + z * c));
    });
  });
  const altoCuerpo = CAPAS_CUERPO * ALTO_CAPA, altoTotal = CAPAS * ALTO_CAPA;
  const borde = contorno(Z1);
  const huecos = formaCuerpo.holes.map((h) => h.getPoints(20).map((p) => [p.x, p.y]));
  [0, 0.5, 1].forEach((k) => {
    const giro = GIRO_CAPA * (CAPAS_CUERPO - 1) * k;
    lazo(borde, altoCuerpo * k, giro);
    if (k !== 0.5) huecos.forEach((h) => lazo(h, altoCuerpo * k, giro));
  });
  [altoCuerpo, altoTotal].forEach((y) => lazo(redondo(0.68, 72), y, 0));
  lazo(huecos[0], altoTotal, 0);
  borde.forEach((p, i) => {
    if (i % 15 !== 7 && i % 15 !== 8) return; // puntas de cada diente
    for (let j = 0; j < 6; j++) [j, j + 1].forEach((q) => {
      const a = GIRO_CAPA * (CAPAS_CUERPO - 1) * q / 6, c = Math.cos(a), s = Math.sin(a);
      trazos.push(p[0] * c - p[1] * s, altoCuerpo * q / 6, -(p[0] * s + p[1] * c));
    });
  });
  const geoPlano = new THREE.BufferGeometry();
  geoPlano.setAttribute("position", new THREE.Float32BufferAttribute(trazos, 3));
  const matPlano = new THREE.LineBasicMaterial({ color: 0xede6da, transparent: true, clippingPlanes: [corteInv] });
  const plano = new THREE.LineSegments(geoPlano, matPlano);
  scene.add(plano);

  // Haz del escaneo: un aro fino que baja midiendo la pieza
  const haz = new THREE.Mesh(new THREE.RingGeometry(2.36, 2.42, 128), new THREE.MeshBasicMaterial({ color: 0xf0a27a, transparent: true, side: THREE.DoubleSide }));
  haz.rotation.x = -Math.PI / 2;
  scene.add(haz);

  /* ---------- Cama, sombra, moneda y boquilla ---------- */
  function textura(w, h, dibujar) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    dibujar(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }
  const texCama = textura(1024, 1024, (g, w) => {
    g.fillStyle = "#25221f"; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? "rgba(255,240,220,.05)" : "rgba(0,0,0,.14)"; g.fillRect(Math.random() * w, Math.random() * w, 3, 3); }
    g.strokeStyle = "rgba(237,230,218,.16)"; g.lineWidth = 2;
    for (let i = 1; i < 8; i++) { const p = i * w / 8; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, w); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
  });
  const ladoCama = 4.9, rc = 0.3, m = ladoCama / 2;
  const formaCama = new THREE.Shape();
  formaCama.moveTo(-m + rc, -m); formaCama.lineTo(m - rc, -m); formaCama.quadraticCurveTo(m, -m, m, -m + rc);
  formaCama.lineTo(m, m - rc); formaCama.quadraticCurveTo(m, m, m - rc, m); formaCama.lineTo(-m + rc, m);
  formaCama.quadraticCurveTo(-m, m, -m, m - rc); formaCama.lineTo(-m, -m + rc); formaCama.quadraticCurveTo(-m, -m, -m + rc, -m);
  const geoCama = new THREE.ExtrudeGeometry(formaCama, { depth: 0.1, bevelEnabled: false });
  const uv = geoCama.attributes.uv, posCama = geoCama.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, posCama.getX(i) / ladoCama + 0.5, posCama.getY(i) / ladoCama + 0.5);
  geoCama.rotateX(-Math.PI / 2);
  geoCama.translate(0, -0.1, 0);
  const cama = new THREE.Mesh(geoCama, new THREE.MeshStandardMaterial({ map: texCama, roughness: 0.8, metalness: 0.1 }));
  scene.add(cama);

  const texSombra = textura(256, 256, (g, w) => {
    const d = g.createRadialGradient(w / 2, w / 2, w * 0.1, w / 2, w / 2, w / 2);
    d.addColorStop(0, "rgba(30,20,14,.8)"); d.addColorStop(0.62, "rgba(30,20,14,.42)"); d.addColorStop(1, "rgba(30,20,14,0)");
    g.fillStyle = d; g.fillRect(0, 0, w, w);
  });
  const sombra = (r) => {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }));
    s.rotation.x = -Math.PI / 2;
    s.renderOrder = -1;
    scene.add(s);
    return s;
  };
  const sombraPieza = sombra(2.9), sombraPinon = sombra(1.9);

  // Moneda lisa: la referencia de escala que pedimos en las fotos
  const moneda = new THREE.Group();
  const matMoneda = new THREE.MeshStandardMaterial({ color: 0xc9a45c, metalness: 0.9, roughness: 0.34 });
  moneda.add(new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.15, 96), matMoneda));
  const aro = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.045, 12, 96), matMoneda);
  aro.rotation.x = Math.PI / 2; aro.position.y = 0.075;
  moneda.add(aro);
  moneda.scale.setScalar(0.62);
  scene.add(moneda);

  const boquilla = new THREE.Group();
  const laton = new THREE.MeshStandardMaterial({ color: 0xc08a45, metalness: 0.95, roughness: 0.3 });
  const acero = new THREE.MeshStandardMaterial({ color: 0x9c9fa2, metalness: 0.85, roughness: 0.38 });
  const pieza3 = (geo, mat, y) => { const o = new THREE.Mesh(geo, mat); o.position.y = y; boquilla.add(o); };
  pieza3(new THREE.CylinderGeometry(0.2, 0.045, 0.26, 32), laton, 0.13);
  pieza3(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 6), laton, 0.34);
  pieza3(new THREE.BoxGeometry(0.78, 0.4, 0.6), acero, 0.62);
  pieza3(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 24), acero, 0.95);
  for (let i = 0; i < 6; i++) pieza3(new THREE.CylinderGeometry(0.36, 0.36, 0.055, 40), acero, 1.12 + i * 0.12);
  const filamento = new THREE.Group();
  boquilla.add(filamento);
  pieza3(new THREE.CylinderGeometry(0.035, 0.035, 5, 12), new THREE.MeshStandardMaterial({ color: 0xa4522f, roughness: 0.5 }), 4.2);
  filamento.add(boquilla.children[boquilla.children.length - 1]);
  const brillo = new THREE.PointLight(0xff7a30, 0, 2.6, 1.6);
  brillo.position.y = 0.1;
  boquilla.add(brillo);
  boquilla.scale.setScalar(0.8);
  scene.add(boquilla);

  /* ---------- Cámara: [u, giro°, altura°, distancia, x, y] (x, y = lugar de la pieza en pantalla, de -0,5 a 0,5) ---------- */
  const ANCHA = [
    [0, 28, 33, 11.8, 0.262, 0.02], [0.9, 28, 40, 12.6, 0.19, 0.02],
    [1.15, 16, 26, 12.4, 0.18, 0], [1.5, -34, 32, 12.4, 0.18, 0], [1.85, 6, 74, 13, 0.18, 0],
    [2.2, 26, 36, 11.8, 0.19, 0.03], [2.9, 6, 34, 11.4, 0.19, 0.03],
    [3.15, -18, 22, 10.6, 0.19, 0.08], [3.9, 32, 34, 11.6, 0.19, 0.04],
    [4.3, 10, 46, 14.2, 0.2, 0.02], [5, -14, 38, 13.6, 0.2, 0.02]
  ];
  const ANGOSTA = ANCHA.map(([u, a, e, d], i) => i === 0 ? [u, a, e, d * 1.02, 0.1, 0.33] : [u, a, e, d * (u > 4 ? 1.42 : 1.14), 0, -0.14]);
  const objetivo = new THREE.Vector3(0, 0.55, 0);
  const acciones = document.querySelector(".hero__actions");
  let W = 0, H = 0, angosta = false, dpr = 0, yPortada = 0.33;

  function ubicarCamara(u, mx, my) {
    const t = angosta ? ANGOSTA : ANCHA;
    let i = 0;
    while (i < t.length - 2 && u > t[i + 1][0]) i++;
    const k = tramo(u, t[i][0], t[i + 1][0]);
    const v = t[i].map((x, j) => mezcla(x, t[i + 1][j], k));
    // En celular la pieza arranca justo debajo de los botones, tenga el alto que tenga el texto
    if (angosta && u < 0.9) v[5] = mezcla(yPortada, ANGOSTA[1][5], tramo(u, 0, 0.9));
    const g = (v[1] + mx * 7) * Math.PI / 180, e = (v[2] + my * 4) * Math.PI / 180;
    // En pantallas angostas manda el ancho: se aleja para que la pieza entre entera
    const d = v[3] * (angosta ? Math.max(1, 0.86 / (W / H) * 0.62 + 0.38) : Math.max(1, 1.45 / (W / H)));
    camara.position.set(Math.sin(g) * Math.cos(e) * d, objetivo.y + Math.sin(e) * d, Math.cos(g) * Math.cos(e) * d);
    camara.lookAt(objetivo);
    camara.setViewOffset(W, H, -v[4] * W, -v[5] * H, W, H);
  }

  /* ---------- Textos, fondos y cotas ---------- */
  const pasos = [...escena.querySelectorAll(".paso")];
  const fondos = [...escena.querySelectorAll(".fondo")]; // plano (nogal), impresora (grafito), final (hueso)
  const puntos = [...escena.querySelectorAll(".avance i")];
  const visor = escena.querySelector(".visor");
  const cotas = [...escena.querySelectorAll(".cota")];
  const lineas = [...escena.querySelectorAll(".cotas line")];
  const contador = escena.querySelector("[data-capa]");
  // Cada cota: punto de la pieza y hacia dónde sale la etiqueta (en píxeles)
  const anclas = [
    [new THREE.Vector3(0, altoCuerpo, -2.18), [40, -46]],
    [new THREE.Vector3(2.15, altoCuerpo / 2, 0.3), [26, 74]],
    [new THREE.Vector3(-0.1, altoTotal, 0.34), [-150, -96]]
  ];
  const poner = (el, prop, v) => { if (el["_" + prop] !== v) { el["_" + prop] = v; el.style[prop] = v; } };

  function ponerTextos(u) {
    fondos.forEach((f, i) => poner(f, "transform", `translate3d(0,${((tramo(u, i + 1.88, i + 2.12) - 1) * 100).toFixed(2)}%,0)`));
    pasos.forEach((p, i) => {
      const entra = i === 0 ? tramo(u, 0.72, 0.95) : tramo(u, i + 1.06, i + 1.2);
      const sale = i === pasos.length - 1 ? 0 : tramo(u, i + 1.8, i + 1.92);
      const o = entra * (1 - sale);
      poner(p, "opacity", o.toFixed(3));
      poner(p, "visibility", o < 0.01 ? "hidden" : "visible");
      poner(p, "transform", `translate3d(0,${((entra - 1) * 28 + sale * 28).toFixed(1)}px,0)`);
    });
    if (contador) {
      const n = Math.round(lim((u - 3.12) / 0.74) * CAPAS);
      if (contador._n !== n) { contador._n = n; contador.textContent = n + " de " + CAPAS; }
    }
    puntos.forEach((p, i) => poner(p, "transform", `scaleX(${lim(u - 1 - i).toFixed(3)})`));
    escena.classList.toggle("es-oscura", u > 2 && u < 4);
    poner(escena.querySelector(".avance"), "opacity", tramo(u, 0.8, 1).toFixed(2));
    const enFoto = tramo(u, 0.95, 1.05) * (1 - tramo(u, 1.8, 1.9));
    poner(visor, "opacity", enFoto.toFixed(2));
    visor.classList.toggle("disparo", u > 1 && u < 1.9 && Math.abs((u - 1.15) % 0.35) < 0.03);
  }

  const v3 = new THREE.Vector3();
  function ponerCotas(u) {
    cotas.forEach((c, i) => {
      const o = tramo(u, 2.38 + i * 0.09, 2.48 + i * 0.09) * (1 - tramo(u, 2.84, 2.92));
      poner(c, "opacity", o.toFixed(2));
      poner(lineas[i], "opacity", o.toFixed(2));
      if (o < 0.01) return;
      const [ancla, sal] = anclas[i];
      v3.copy(ancla).project(camara);
      const x = (v3.x + 1) / 2 * W, y = (1 - v3.y) / 2 * H, f = angosta ? 0.62 : 1;
      const x2 = lim(x + sal[0] * f, 12, W - c.offsetWidth - 12), y2 = y + sal[1] * f;
      c.style.transform = `translate3d(${x2.toFixed(1)}px,${(y2 - 15).toFixed(1)}px,0)`;
      const lx = sal[0] < 0 ? x2 + c.offsetWidth : x2;
      Object.entries({ x1: x, y1: y, x2: lx, y2 }).forEach(([k, n]) => lineas[i].setAttribute(k, n.toFixed(1)));
    });
  }

  /* ---------- Un cuadro ---------- */
  const OXIDO = new THREE.Color(0x8a3b1e), GRIS = new THREE.Color(0x77787a);
  const giroPieza0 = -0.35;

  // imp = avance de la impresión del comienzo (0 a 1); vueltas = giro acumulado del final
  function componer(u, imp, vueltas, mx, my) {
    const imprimiendo3 = u > 2.95 && u < 4;
    const cuanto = u < 1 ? mezcla(CAPAS * 0.42, CAPAS + 2, imp) : imprimiendo3 ? tramo01(u, 3.12, 3.86) * (CAPAS + 2) : CAPAS + 2;
    const rota = u > 0.45 && u < 2.95 ? 1 : 0;
    const scan = u < 2.95 ? tramo(u, 2.12, 2.62) : 0;
    const yScan = mezcla(altoTotal + 0.3, -0.2, scan);

    const up = matPieza.userData.u;
    up.uCapa.value = cuanto;
    up.uRota.value = rota;
    matPieza.color.copy(OXIDO).lerp(GRIS, u < 2.95 ? tramo(u, 0.2, 0.5) : 0);
    corte.constant = u < 2.95 ? yScan : 10;
    corteInv.constant = u < 2.95 ? -yScan : 1;
    if (u >= 2.95) corteInv.constant = 10;

    const separado = tramo(u, 0.45, 0.95);
    trozo.visible = !!rota && u < 2.95;
    matTrozo.userData.u.uRota.value = rota;
    matTrozo.color.copy(matPieza.color);
    // El pedazo roto sale para afuera y queda apoyado al lado
    trozo.position.set(Math.cos(5.05 + giroPieza0) * separado * 0.75, 0, -Math.sin(5.05 + giroPieza0) * separado * 0.75);
    trozo.rotation.y = giroPieza0 + separado * 0.16;

    plano.visible = u > 2.1 && u < 4.1;
    matPlano.opacity = u < 2.95 ? 0.85 : 0.3 * (1 - tramo(u, 3.75, 3.95));
    haz.visible = scan > 0.001 && scan < 0.999;
    haz.position.y = yScan;

    const conCama = u < 1 ? 1 - tramo(u, 0.25, 0.7) : tramo(u, 2.95, 3.12) * (1 - tramo(u, 3.86, 4.05));
    cama.visible = conCama > 0.002;
    cama.position.y = (conCama - 1) * 6;

    const calor = u < 0.5 ? (imp < 1 ? 1 : 0) : imprimiendo3 && u > 3.1 ? 1 : 0;
    up.uCalor.value = calor * (cuanto < CAPAS + 1.5 ? 1.1 : 0);
    const listo = tramo(cuanto, CAPAS, CAPAS + 2);
    const alza = u < 1 ? listo : Math.max(1 - tramo(u, 3.0, 3.12), listo);
    boquilla.visible = (u < 0.6 && imp < 1.0) || (imprimiendo3 && alza < 0.999);
    const ang = (cuanto / 2 % 1) * VUELTA + giroPieza0;
    const rb = cuanto > CAPAS_CUERPO ? 0.6 : 1.95;
    boquilla.position.set(Math.cos(ang) * rb, Math.min(cuanto, CAPAS) * ALTO_CAPA + 0.02 + alza * 5, -Math.sin(ang) * rb);
    filamento.visible = !(angosta && u < 1); // taparía el texto
    brillo.intensity = calor * 5 * (1 - alza);

    // Final: el piñón entra de costado y las dos piezas engranan
    const final = tramo(u, 3.98, 4.32);
    const corrido = final * 1.25;
    pinon.visible = eje1.visible = eje2.visible = u > 3.96;
    pieza.position.x = -corrido;
    const px = R1 + R2 - corrido;
    pinon.position.set(px + (1 - final) * 5, 0, 0);
    eje1.position.set(-corrido, 0.62 + (1 - final) * 5, 0);
    eje2.position.set(px + (1 - final) * 5, 0.52, 0);
    pieza.rotation.y = giroPieza0 + vueltas + final * -giroPieza0;
    pinon.rotation.y = Math.PI + Math.PI / Z2 - (vueltas) * Z1 / Z2;
    plano.rotation.y = giroPieza0;
    eje1.rotation.y = pieza.rotation.y;

    const enMesa = u < 1.9 || u > 4;
    sombraPieza.visible = u < 2.05 || u > 3;
    sombraPieza.position.set(-corrido, 0.004, 0);
    sombraPieza.material.opacity = u < 2 ? 0.75 * (1 - scan) : 0.75;
    sombraPinon.visible = u > 3.96;
    sombraPinon.position.set(pinon.position.x, 0.003, 0);
    const conMoneda = enMesa && u < 2 ? tramo(u, 0.7, 1) * (1 - tramo(u, 1.86, 1.98)) : 0;
    moneda.visible = conMoneda > 0.01;
    moneda.position.set(2.45, 0.05 + (1 - conMoneda) * 5, 2.15);

    ubicarCamara(u, mx, my);
    renderer.render(scene, camara);
  }
  function tramo01(u, a, b) { return lim((u - a) / (b - a)); }

  /* ---------- Bucle: solo corre con la escena en pantalla y si algo cambió ---------- */
  let uDestino = 0, uVisto = 0, imp = 0, vueltas = 0, antes = 0, visible = true, pedido = 0;
  let mx = 0, my = 0, tmx = 0, tmy = 0;

  function medirScroll() {
    const r = relato.getBoundingClientRect();
    const recorrido = (r.height - H * 2) / 4; // alto de scroll de cada paso
    uDestino = -r.top < H ? lim(-r.top / H) : lim(1 + (-r.top - H) / recorrido, 1, 5);
  }
  function cuadro(t) {
    pedido = 0;
    const dt = Math.min(0.05, (t - antes) / 1000 || 0.016);
    antes = t;
    uVisto += (uDestino - uVisto) * (1 - Math.exp(-dt * 9));
    if (Math.abs(uDestino - uVisto) < 0.0004) uVisto = uDestino;
    mx += (tmx - mx) * (1 - Math.exp(-dt * 5));
    my += (tmy - my) * (1 - Math.exp(-dt * 5));
    if (!html.classList.contains("splash")) imp = Math.min(1, imp + dt / 7);
    if (uVisto > 0.4) imp = 1;
    const gira = tramo(uVisto, 4.3, 4.45);
    vueltas = gira > 0 ? vueltas + dt * 0.55 * gira : 0;
    componer(uVisto, imp, vueltas, mx, my);
    ponerTextos(uVisto);
    ponerCotas(uVisto);
    const quieto = uVisto === uDestino && imp === 1 && gira === 0 && Math.abs(tmx - mx) + Math.abs(tmy - my) < 0.002;
    if (!quieto) seguir();
  }
  function seguir() { if (!pedido && visible && !document.hidden) pedido = requestAnimationFrame(cuadro); }

  function ajustar() {
    const w = escena.clientWidth, h = escena.clientHeight;
    if (!w || !h) return;
    const nuevoDpr = Math.min(window.devicePixelRatio || 1, w < 800 ? 1.75 : 2);
    if (w !== W || h !== H || nuevoDpr !== dpr) {
      W = w; H = h; dpr = nuevoDpr;
      angosta = W < 900;
      renderer.setPixelRatio(dpr);
      renderer.setSize(W, H, false);
      camara.aspect = W / H;
      camara.updateProjectionMatrix();
    }
    const bajo = acciones.getBoundingClientRect().bottom - relato.getBoundingClientRect().top;
    yPortada = Math.min((bajo + W * 0.36) / H, 0.98) - 0.5;
    medirScroll();
    seguir();
  }

  new ResizeObserver(ajustar).observe(escena);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; if (visible) { antes = performance.now(); medirScroll(); seguir(); } }).observe(relato);
  window.addEventListener("scroll", () => { if (visible) { medirScroll(); seguir(); } }, { passive: true });
  document.addEventListener("visibilitychange", seguir);
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    window.addEventListener("pointermove", (e) => {
      if (!visible) return;
      tmx = e.clientX / window.innerWidth * 2 - 1;
      tmy = e.clientY / window.innerHeight * 2 - 1;
      seguir();
    }, { passive: true });
  }
  lienzo.addEventListener("webglcontextlost", () => html.classList.remove("con3d"));

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustar);
  ajustar();
  uVisto = uDestino;
  if (uVisto > 0.4) imp = 1;
  renderer.compile(scene, camara);
  escena.classList.add("lista");
  seguir();

  // Para revisar un momento puntual de la escena desde la consola
  window.DepthCoEscena = { ver(u, i = 1, g = 0) { visible = false; componer(u, i, g, 0, 0); ponerTextos(u); ponerCotas(u); } };
}
