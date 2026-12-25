/*
 * DepthCo — portadas que rotan. Cada una es una película (pelicula.js) con la misma historia de cuatro pasos.
 * Se carga en <head>, antes que el resto: elige cuál toca hoy y la pone mientras se arma la página, así no parpadea.
 *
 * Cuál toca (fechas y días en config.js: PORTADAS y PORTADA_ROTA_DIAS, editables en el panel):
 *   - Es la misma para todos y cambia por fecha, a la medianoche de Argentina.
 *   - La más nueva se estrena en su fecha y dura PORTADA_ROTA_DIAS. Después sigue la más vieja, y así en orden.
 *   - Sin fecha, la portada está apagada. Si no queda ninguna, se ve la que está escrita en index.html (el torno).
 *
 * credito es para los modelos 3D de otros con licencia CC BY: se muestra al lado de "Render 3D ilustrativo". No sacarlo.
 * En cada una: fondo aclara el lado del texto, sombra (0 a 1) lo oscurece en los pasos de noche y piso es el color de abajo en el celular.
 *
 * Para verla antes de su fecha: index.html?portada=tocadiscos
 * Para sumar una: los tres archivos en peliculas/ (ver README), una entrada acá y su fecha en config.js.
 */
var DepthCoPortadas = {
  LISTA: {
    torno: {
      nombre: "Torno",
      peli: "peliculas/torno", tramos: "0,72,120,168,216,287", fondo: "#cbc0b1",
      piso: "0 CBC0B1,2.08 CBC0B1,2.17 99836E,2.32 4B2A19,3 4F3123,3.15 2A2521,4.12 26221D,4.26 CBC0B1",
      alt: "Torno de taller con la palanca de velocidades partida",
      final: "Y la máquina vuelve a andar"
    },
    tocadiscos: {
      nombre: "Tocadiscos",
      peli: "peliculas/tocadiscos", tramos: "0,72,120,168,216,311", fondo: "#d8cdbf",
      piso: "0 C4AC92,2.05 BFA88F,2.2 5E4733,2.9 5A4430,3.1 54432D,3.92 4F3F2A,4.03 6B543A,4.2 C0A88E,5 C4AC92",
      sombra: 0.5,
      alt: "Tocadiscos con la bisagra de la tapa partida",
      final: "Y el disco vuelve a girar"
    },
    aspiradora: {
      nombre: "Aspiradora",
      peli: "peliculas/aspiradora", tramos: "0,72,120,168,216,311", fondo: "#c8bfb2",
      piso: "0 B7A896,2.05 B0A18F,2.25 352F28,2.8 3B332A,3.1 55442F,3.92 55442F,4.03 5C4B38,4.22 A39483,5 B7A896",
      sombra: 0.5,
      alt: "Aspiradora de taller con la traba de la tapa partida",
      final: "Y vuelve a aspirar"
    },
    avion: {
      nombre: "Avión",
      peli: "peliculas/avion", tramos: "0,72,120,168,216,311", fondo: "#cdbcab",
      piso: "0 C6B4A5,.5 B8A493,1.6 B6A18F,1.96 C0AE9D,2.08 907963,2.29 3C3228,2.83 3E3429,3 322618,3.33 473625,3.96 423322,4.03 836E5B,4.13 B6A290,4.3 C6B4A4,5 C8B7A9",
      sombra: 0.5,
      alt: "Avión de papel hecho de plástico con un ala partida",
      final: "Y vuelve a volar"
    },
    licuadora: {
      nombre: "Licuadora",
      peli: "peliculas/licuadora", tramos: "0,72,120,168,216,311", fondo: "#d3bfa8",
      piso: "0 C9B196,.6 C0A888,.9 C6AE93,1.92 C8B196,2.08 967A58,2.25 3D3223,2.83 3B2D1C,3 362718,3.33 4A3825,3.96 483622,4.06 94754F,4.2 C0A482,5 C9AF90",
      sombra: 0.5,
      alt: "Licuadora con el acople del motor sin dientes",
      final: "Y vuelve a licuar"
    },
    aluminio: {
      nombre: "Aluminio",
      peli: "peliculas/aluminio", tramos: "0,72,120,168,216,311", fondo: "#cdc5bb",
      piso: "0 BDB7AE,1.94 CAB5A4,2 B9A291,2.06 6B4936,2.1 4E2F1E,2.23 28170E,2.38 20120B,2.79 29180D,3.04 573C19,4 4B321C,4.21 655D4E,4.25 AFA99D,4.27 BDB7AC,4.52 D6B18D,4.69 BEB9AE,5 BEB8AD",
      sombra: 0.5,
      alt: "Brazo robot parado con un dedo de aluminio de la pinza partido",
      final: "Y la línea vuelve a andar"
    },
    batidora: {
      nombre: "Batidora",
      peli: "peliculas/batidora", tramos: "0,72,120,168,216,311", fondo: "#d2c1ae",
      piso: "0 C7B4A3,1.94 C7B6A6,2 B3A090,2.08 482A19,2.21 26150B,2.38 1F1109,3.23 43311E,3.98 422B1A,4.06 572C17,4.21 7C5445,4.25 B7A799,4.27 C3B6A9,5 CDB3A0",
      sombra: 0.5,
      alt: "Batidora de cocina con el engranaje de nylon sin dientes",
      final: "Y vuelve a amasar"
    },
    auto: {
      nombre: "Auto",
      peli: "peliculas/auto", tramos: "0,72,120,168,216,311", fondo: "#cbc7bd",
      piso: "0 BCB8AA,1.94 CCB4A0,2 BDA490,2.06 78533C,2.1 5A3723,2.23 2F1B0F,2.38 26150C,3.21 563D24,4.02 513620,4.15 35201D,4.21 463230,4.25 AEA29A,4.27 C1B7AD,5 C2B7AD",
      sombra: 0.5,
      alt: "Auto con el vidrio caído porque se partió la grampa que lo sostiene",
      final: "Y el vidrio vuelve a subir",
      credito: "Auto: “Volvo S90 Recharge (Free)” de lazercar (Sketchfab)"
    },
    motor: {
      nombre: "Motor",
      peli: "peliculas/motor", tramos: "0,72,120,168,216,311", fondo: "#cbc3b9",
      piso: "0 BDB6AC,1.94 C5B6A8,2 B4A395,2.08 503727,2.25 2A1910,2.77 2C1B11,3.17 523D27,4.01 553D29,4.19 0D0A07,4.22 2A2520,4.25 A69F95,4.27 C0B8AD,5 C0BAB0",
      sombra: 0.5,
      alt: "Motor con el soporte de los cables doblado por el calor",
      final: "Y aguanta el calor",
      credito: "Motor: “Internal combustion engine” de grandFX (Sketchfab)"
    },
    mate: {
      nombre: "Mate",
      peli: "peliculas/mate", tramos: "0,72,120,168,216,311", fondo: "#d0bdac",
      piso: "0 C8B5A4,1.96 C7B4A4,2 B6A290,2.06 63432E,2.1 472815,2.38 231005,3.12 492D15,3.88 38220F,4.19 5D2908,4.22 71401F,4.25 BBA28D,4.27 CAB6A4,5 C6B4A4",
      sombra: 0.5,
      alt: "Mate que se hunde en una base ablandada por el agua caliente",
      final: "Y el mate queda firme"
    },
    silla: {
      nombre: "Silla",
      peli: "peliculas/silla", tramos: "0,72,120,168,216,311", fondo: "#d2c2ae",
      piso: "0 CAB59F,1.96 C6B5A1,2 B6A28D,2.08 5B3A1C,2.31 3D2510,3.81 452D16,4.07 5E3B1B,4.21 7A522F,4.25 BAA58F,4.27 C6B4A1,5 C7B6A3",
      sombra: 0.5,
      alt: "Silla con el regatón partido que raya el piso",
      final: "Y no raya más el piso"
    },
    autito: {
      nombre: "Autito",
      peli: "peliculas/autito", tramos: "0,72,120,168,216,311", fondo: "#cdb9a4",
      piso: "0 D0B394,1.96 CFB296,2 C6A88A,2.08 865C36,2.17 5C3C1E,2.94 442E18,4.06 563D25,4.13 AC794B,4.21 AB794B,4.25 C8AA8C,4.27 CEB397,5 D0B395",
      sombra: 0.5,
      alt: "Autito a control remoto con una rueda caída porque se partió el brazo de la suspensión",
      final: "Y el autito vuelve a saltar",
      credito: "Autito: “RC car” de MolnarMihalyRobert (Sketchfab)"
    },
    control: {
      nombre: "Control remoto",
      peli: "peliculas/control", tramos: "0,72,120,168,216,311", fondo: "#cdb9a6",
      piso: "0 C9B5A3,1.96 C7B4A4,2 B9A594,2.08 674732,2.33 472E1F,4.01 563D2A,4.07 563F2E,4.13 825F45,4.21 7C5438,4.25 BBA592,4.27 C6B5A3,5 C6B5A4",
      sombra: 0.5,
      alt: "Control remoto con la tapa de las pilas sostenida con cinta porque se partió la traba",
      final: "Y la tapa no se sale más"
    }
  },

  // Días desde 1970 de una fecha "AAAA-MM-DD"; null si no es una fecha
  dia: function (f) {
    var t = /^\d{4}-\d{2}-\d{2}$/.test(f || "") ? Date.parse(f + "T00:00:00Z") : NaN;
    return isNaN(t) ? null : t / 864e5;
  },
  // Qué portada toca en un momento dado (ms). Argentina es UTC-3 todo el año.
  elegir: function (portadas, rota, ahora) {
    var hoy = Math.floor((ahora - 3 * 36e5) / 864e5), lista = this.LISTA, dia = this.dia;
    var van = (portadas || []).filter(function (p) {
      var d = dia(p.desde);
      return Object.prototype.hasOwnProperty.call(lista, p.id) && d !== null && d <= hoy;
    }).sort(function (a, b) { return dia(a.desde) - dia(b.desde); });
    if (!van.length) return null;
    var vueltas = Math.floor((hoy - dia(van[van.length - 1].desde)) / Math.max(1, Math.round(rota) || 7));
    return van[(van.length - 1 + vueltas) % van.length].id;
  }
};

if (typeof module !== "undefined") module.exports = DepthCoPortadas;
else (function () {
  var P = DepthCoPortadas, cfg = window.DEPTHCO_CONFIG || {};
  var pedida = (location.search.match(/[?&]portada=([a-z0-9-]+)/) || [])[1];
  var id = pedida && Object.prototype.hasOwnProperty.call(P.LISTA, pedida) ? pedida : P.elegir(cfg.PORTADAS, cfg.PORTADA_ROTA_DIAS, Date.now());
  var d = id && P.LISTA[id];
  if (!d) return;

  // La página se va armando de arriba hacia abajo: se cambia cada parte apenas aparece
  function poner() {
    var s = document.querySelector("[data-hero].peli");
    if (!s) return false;
    if (s.dataset.portada !== id) {
      s.dataset.portada = id;
      s.dataset.peli = d.peli; s.dataset.tramos = d.tramos; s.dataset.piso = d.piso;
      s.style.setProperty("--peli-fondo", d.fondo);
      s.style.setProperty("--peli-sombra", d.sombra || 0);
    }
    var img = s.querySelector(".peli__quieta"), fin = s.querySelector("[data-portada-final]");
    if (img && img.getAttribute("src") !== d.peli + ".webp") { img.src = d.peli + ".webp"; img.alt = d.alt; }
    if (fin && fin.textContent !== d.final) fin.textContent = d.final;
    // El pie es lo último de la portada: cuando aparece, ya está todo
    var pie = s.querySelector(".peli__pie");
    if (pie && d.credito && !pie.querySelector("a")) {
      var a = document.createElement("a");
      a.href = "https://creativecommons.org/licenses/by/4.0/deed.es"; a.target = "_blank"; a.rel = "noopener license"; a.textContent = "CC BY 4.0";
      pie.classList.add("peli__pie--credito");
      pie.append(". " + d.credito + ", modificado, ", a);
    }
    return !!pie;
  }
  if (poner()) return;
  var ob = new MutationObserver(function () { if (poner()) ob.disconnect(); });
  ob.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", function () { poner(); ob.disconnect(); });
})();
