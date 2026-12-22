/*
 * DepthCo — apertura: el símbolo se imprime capa por capa, se arma el logo entero, vuela hasta el menú
 * y el telón se abre en nueve capas. Una vez por sesión, en la primera página que se abre.
 *
 * Todo se dibuja en un solo lienzo según el reloj (dibujar(t)), así se ve igual en cualquier navegador.
 * Un toque, el scroll o una tecla la adelantan. motion.js decide si corresponde (clase .splash);
 * el telón de color que tapa la página hasta el primer cuadro está en pelicula.css.
 */
(function () {
  var html = document.documentElement;
  if (!html.classList.contains("splash")) return;

  // Logo en las mismas medidas que img/logo.svg (389 × 108)
  var LETRAS = [
    "M46 0V-116H138V-584H46V-700H334Q475 -700 548.5 -628.5Q622 -557 622 -416V-284Q622 -143 548.5 -71.5Q475 0 334 0ZM270 -120H336Q416 -120 453.0 -162.0Q490 -204 490 -280V-420Q490 -497 453.0 -538.5Q416 -580 336 -580H270Z",
    "M962 14Q888 14 831.5 -17.5Q775 -49 743.5 -106.5Q712 -164 712 -242V-254Q712 -332 743.0 -389.5Q774 -447 830.0 -478.5Q886 -510 960 -510Q1033 -510 1087.0 -477.5Q1141 -445 1171.0 -387.5Q1201 -330 1201 -254V-211H840Q842 -160 878.0 -128.0Q914 -96 966 -96Q1019 -96 1044.0 -119.0Q1069 -142 1082 -170L1185 -116Q1171 -90 1144.5 -59.5Q1118 -29 1074.0 -7.5Q1030 14 962 14ZM841 -305H1073Q1069 -348 1038.5 -374.0Q1008 -400 959 -400Q908 -400 878.0 -374.0Q848 -348 841 -305Z",
    "M1313 200V-496H1437V-436H1455Q1472 -465 1508.0 -487.5Q1544 -510 1611 -510Q1671 -510 1722.0 -480.5Q1773 -451 1804.0 -394.0Q1835 -337 1835 -256V-240Q1835 -159 1804.0 -102.0Q1773 -45 1722.0 -15.5Q1671 14 1611 14Q1566 14 1535.5 3.5Q1505 -7 1486.5 -23.5Q1468 -40 1457 -57H1439V200ZM1573 -96Q1632 -96 1670.5 -133.5Q1709 -171 1709 -243V-253Q1709 -325 1670.0 -362.5Q1631 -400 1573 -400Q1515 -400 1476.0 -362.5Q1437 -325 1437 -253V-243Q1437 -171 1476.0 -133.5Q1515 -96 1573 -96Z",
    "M2141 0Q2092 0 2061.5 -30.5Q2031 -61 2031 -112V-392H1907V-496H2031V-650H2157V-496H2293V-392H2157V-134Q2157 -104 2185 -104H2281V0Z",
    "M2407 0V-700H2533V-435H2551Q2559 -451 2576.0 -467.0Q2593 -483 2621.5 -493.5Q2650 -504 2694 -504Q2752 -504 2795.5 -477.5Q2839 -451 2863.0 -404.5Q2887 -358 2887 -296V0H2761V-286Q2761 -342 2733.5 -370.0Q2706 -398 2655 -398Q2597 -398 2565.0 -359.5Q2533 -321 2533 -252V0Z"
  ];
  var ANCHO = 389, ALTO = 108;
  var SIM = { x: 312, y: 12, s: 0.14341, w: 456, h: 516 };
  var CAPAS = [[0, 51], [66, 108], [123, 165], [180, 222], [237, 279], [294, 336], [351, 393], [408, 450], [465, 516]];

  var HUESO = [237, 230, 218], NOGAL = [91, 58, 41], OXIDO = [164, 82, 47], CALIENTE = [255, 196, 150], ANILLO = [233, 164, 127];

  // Tiempos (ms)
  var T_CAPA = 90, PASO = 98, DURA = 200;      // cada capa empieza PASO después de la anterior
  var T_ANILLO = 860, T_LOGO = 1230, T_ABRE = 2150, T_FIN = 3150;

  var letras = LETRAS.map(function (d) { return new Path2D(d); });
  var ce = new Path2D("M258 0A258 258 0 1 0 258 516A258 258 0 1 0 258 0ZM258 100A158 158 0 1 1 258 416A158 158 0 1 1 258 100Z");
  var cunia = new Path2D("M-900 -900H2000V-900L1024 -384.8L258 258L1024 900.8L2000 1400H-900Z");

  var lienzo = document.createElement("canvas"), c = lienzo.getContext("2d");
  if (!c) { html.classList.remove("splash"); return; }
  lienzo.setAttribute("aria-hidden", "true");
  lienzo.style.cssText = "position:fixed;left:0;top:0;width:100vw;height:100vh;height:100lvh;z-index:200;touch-action:none";

  var W, H, dpr, destino = null, marca = null, oscura = false, abierta = false, fin = false, inicio = null, salto = 0;

  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = lienzo.clientWidth || window.innerWidth; H = lienzo.clientHeight || window.innerHeight;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
  }

  function lim(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sale(v) { return 1 - Math.pow(1 - lim(v), 4); }
  function va(v) { v = lim(v); return v < 0.5 ? 8 * v * v * v * v : 1 - Math.pow(-2 * v + 2, 4) / 2; }
  function mezcla(a, b, k) { return a + (b - a) * k; }
  function color(a, b, k, alfa) {
    return "rgba(" + Math.round(mezcla(a[0], b[0], k)) + "," + Math.round(mezcla(a[1], b[1], k)) + "," + Math.round(mezcla(a[2], b[2], k)) + "," + (alfa === undefined ? 1 : alfa) + ")";
  }

  // Dónde va el logo en cada momento: símbolo solo y grande > logo entero al centro > menú
  function lugar(t) {
    var alto = Math.min(window.innerHeight * 0.34, W * 0.5, 330), cy = window.innerHeight / 2;
    var s1 = alto / (SIM.h * SIM.s);
    var a = { s: s1, x: W / 2 - (SIM.x + 258 * SIM.s) * s1, y: cy - (SIM.y + 258 * SIM.s) * s1 };
    var s2 = Math.min(W * 0.74, 640) / ANCHO;
    var b = { s: s2, x: W / 2 - ANCHO * s2 / 2, y: cy - ALTO * s2 * 0.48 };
    var k = va((t - T_LOGO) / 620), r = {};
    ["s", "x", "y"].forEach(function (p) { r[p] = mezcla(a[p], b[p], k); });
    if (t > T_ABRE && destino) {
      var v = va((t - T_ABRE) / 860);
      r = { s: mezcla(r.s, destino.s, v), x: mezcla(r.x, destino.x, v), y: mezcla(r.y, destino.y, v) };
    }
    return r;
  }

  // Telón: nueve franjas con la punta redonda, como un cordón de filamento, que se van a los costados
  function telon(t) {
    var n = CAPAS.length, h = H / n, r = h / 2;
    for (var i = 0; i < n; i++) {
      var k = va((t - T_ABRE - i * 38) / 660);
      if (k >= 1) continue;
      var lado = i % 2 ? 1 : -1, dx = lado * k * (W + h * 1.4);
      var x = -r + dx, w = W + h, y = i * h;
      if (k > 0) {
        c.fillStyle = color(OXIDO, OXIDO, 0);
        c.beginPath(); capsula(x - lado * h * 0.16, y, w, h + 0.6, r); c.fill();
      }
      c.fillStyle = color(NOGAL, NOGAL, 0);
      c.beginPath();
      if (k > 0) capsula(x, y, w, h + 0.6, r); else c.rect(0, y - 0.5, W, h + 1);
      c.fill();
    }
  }
  function capsula(x, y, w, h, r) {
    r = Math.min(r, h / 2);
    c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
    c.lineTo(x + r, y + h); c.arc(x + r, y + h - r, r, Math.PI / 2, Math.PI * 1.5); c.closePath();
  }

  function dibujar(t) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    telon(t);

    var L = lugar(t), n = CAPAS.length;
    var esc = L.s * SIM.s, sx = L.x + SIM.x * L.s, sy = L.y + SIM.y * L.s;

    // Boquilla: imprime de abajo hacia arriba, una capa de ida y otra de vuelta
    var q = (t - T_CAPA) / PASO, activa = Math.floor(q);
    var luz = lim(t / 160) * (1 - lim((t - T_CAPA - n * PASO - 60) / 420));
    if (luz > 0 && t < T_ABRE) {
      var i0 = Math.min(n - 1, Math.max(0, activa)), f = lim(q - i0), par = i0 % 2;
      var bx = sx + (par ? 1 - f : f) * SIM.w * esc;
      var by = sy + (CAPAS[n - 1 - i0][0] + 26) * esc - (f > 0.8 && i0 < n - 1 ? (f - 0.8) * 5 * 57 * esc : 0);
      var R = 300 * esc * 1.5, g = c.createRadialGradient(bx, by, 0, bx, by, R);
      g.addColorStop(0, color(CALIENTE, CALIENTE, 0, 0.34 * luz));
      g.addColorStop(0.25, color(OXIDO, OXIDO, 0, 0.3 * luz));
      g.addColorStop(1, color(OXIDO, OXIDO, 0, 0));
      c.fillStyle = g; c.fillRect(bx - R, by - R, 2 * R, 2 * R);
    }

    // Al llegar al menú toma el color del logo que está ahí
    var tinta = oscura ? lim((t - T_ABRE - 330) / 330) : 0;

    // Símbolo
    c.save();
    c.translate(sx, sy); c.scale(esc, esc);
    c.save();
    c.clip(cunia);
    for (var i = 0; i < n; i++) {
      var capa = CAPAS[n - 1 - i], tc = t - T_CAPA - i * PASO;
      if (tc <= 0) continue;
      var av = lim(tc / DURA); av = av * (2 - av);
      var calor = 1 - lim((tc - 60) / 620);
      c.save();
      c.beginPath();
      if (i % 2) c.rect(SIM.w * (1 - av), capa[0], SIM.w * av, capa[1] - capa[0]);
      else c.rect(0, capa[0], SIM.w * av, capa[1] - capa[0]);
      c.clip();
      c.fillStyle = tinta ? color(HUESO, NOGAL, tinta) : color(HUESO, CALIENTE, calor);
      c.fill(ce, "evenodd");
      c.restore();
    }
    c.restore();

    // La "o": un cordón que da la vuelta entera
    var ta = t - T_ANILLO;
    if (ta > 0) {
      var vuelta = va(ta / 520), pop = 1 + 0.16 * Math.sin(Math.PI * lim((ta - 380) / 340));
      c.beginPath();
      c.arc(268, 258, 56.5 * pop, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * vuelta);
      c.lineWidth = 37; c.lineCap = vuelta < 1 ? "round" : "butt";
      c.strokeStyle = tinta ? color(ANILLO, OXIDO, tinta) : color(ANILLO, CALIENTE, 1 - lim((ta - 200) / 600));
      c.stroke();
    }
    c.restore();

    // "Depth": cada letra baja dentro de su renglón, de la C hacia afuera
    if (t > T_LOGO + 120) {
      c.save();
      c.translate(L.x, L.y); c.scale(L.s, L.s);
      c.beginPath(); c.rect(0, 11.5, 306, 96.5); c.clip();
      c.fillStyle = color(HUESO, NOGAL, tinta);
      for (var j = 0; j < letras.length; j++) {
        var b = sale((t - T_LOGO - 150 - (letras.length - 1 - j) * 55) / 620);
        if (b <= 0) continue;
        c.save();
        c.translate(12 + (1 - b) * 26, 84 - (1 - b) * 100); c.scale(0.1, 0.1);
        c.fill(letras[j]);
        c.restore();
      }
      c.restore();
    }
  }

  function abrir() {
    abierta = true;
    // El logo del menú: hacia ahí vuela el de la apertura
    marca = document.querySelector("[data-nav] img");
    if (marca) {
      var r = marca.getBoundingClientRect();
      if (r.width > 20) {
        oscura = !/claro/.test(marca.getAttribute("src"));
        destino = { s: r.height / ALTO, x: r.left + (r.width - ANCHO * r.height / ALTO) / 2, y: r.top };
        marca.style.visibility = "hidden";
      } else marca = null;
    }
    html.classList.remove("splash");
    html.classList.add("splash-done");
    lienzo.style.pointerEvents = "none";
    document.dispatchEvent(new CustomEvent("depthco:abre"));
  }

  function terminar() {
    fin = true;
    if (marca) marca.style.visibility = "";
    lienzo.remove();
    ["pointerdown", "wheel", "keydown", "touchmove"].forEach(function (e) { window.removeEventListener(e, adelantar); });
    window.removeEventListener("resize", medir);
  }

  function adelantar() {
    if (inicio === null || abierta) return;
    var t = performance.now() - inicio + salto;
    if (t < T_ABRE) salto += T_ABRE - t;
  }

  function cuadro(ahora) {
    if (fin) return;
    if (inicio === null) { inicio = ahora; html.classList.add("splash-lienzo"); }
    var t = Math.max(0, ahora - inicio + salto);
    if (t >= T_ABRE && !abierta) abrir();
    if (marca && marca.style.visibility && t > T_ABRE + 870) marca.style.visibility = "";
    if (t >= T_FIN) { terminar(); return; }
    dibujar(t);
    requestAnimationFrame(cuadro);
  }

  function empezar() {
    document.body.appendChild(lienzo);
    medir();
    window.addEventListener("resize", medir);
    ["pointerdown", "wheel", "keydown", "touchmove"].forEach(function (e) { window.addEventListener(e, adelantar, { passive: true }); });
    requestAnimationFrame(cuadro);
    // Red de seguridad: pase lo que pase, la página queda libre
    setTimeout(function () { if (!fin && document.visibilityState === "visible") { if (!abierta) abrir(); terminar(); } }, 6000);
  }

  if (document.body) empezar();
  else {
    var mo = new MutationObserver(function () { if (document.body) { mo.disconnect(); empezar(); } });
    mo.observe(html, { childList: true });
  }
})();
