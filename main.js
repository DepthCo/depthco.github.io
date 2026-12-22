/* DepthCo — interacción general de la página (menú, animaciones, contenido desde config.js). */
(function () {
  var cfg = window.DEPTHCO_CONFIG;

  function pesos(n) {
    return "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Mail armado en el navegador: los bots que juntan direcciones para spam no lo encuentran en el código
  document.querySelectorAll(".js-mail").forEach(function (a) {
    var dir = a.getAttribute("data-u") + "@" + a.getAttribute("data-d");
    a.href = "mailto:" + dir;
    a.textContent = dir;
  });

  // Menú mobile
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("nav");
  toggle.addEventListener("click", function () {
    var open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    toggle.setAttribute("aria-label", open ? "Abrir menú" : "Cerrar menú");
    nav.classList.toggle("is-open", !open);
    document.documentElement.classList.toggle("menu-open", !open);
  });
  nav.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menú");
      nav.classList.remove("is-open");
      document.documentElement.classList.remove("menu-open");
    }
  });

  // Llaveros en la barra de arriba: el precio más bajo por unidad (comprando por cantidad), del catálogo
  if (window.DepthCoDatos && document.querySelector("[data-prod-precio]")) {
    window.DepthCoDatos.cargar().then(function (cat) {
      var tramos = cat.llaveros.precios.slice().sort(function (a, b) { return a.unitario - b.unitario; });
      if (tramos.length) {
        document.querySelector("[data-prod-precio]").textContent = pesos(tramos[0].unitario);
      }
    }).catch(function () { /* sin catálogo quedan los textos por defecto */ });
  }

  // Niveles de diseño en Servicios
  var niveles = document.getElementById("niveles-servicio");
  if (niveles) {
    niveles.innerHTML = Object.keys(cfg.NIVELES_DISENO).map(function (k) {
      var n = cfg.NIVELES_DISENO[k];
      var extra = n.incluye ? "Incluye " + n.incluye + "." : "";
      if (n.nota) extra += n.nota.charAt(0).toUpperCase() + n.nota.slice(1) + ".";
      return '<a class="nivel build" href="#cotizador" data-tab="foto" data-nivel="' + esc(k) + '">' +
        '<h3>' + esc(n.nombre) + '</h3>' +
        '<p class="nivel__que">' + esc(n.ejemplos.charAt(0).toUpperCase() + n.ejemplos.slice(1)) + '.' +
        (extra ? ' <span>' + esc(extra) + '</span>' : "") + '</p>' +
        '<p class="nivel__plazo">' + esc(n.plazo) + '</p>' +
        '<p class="nivel__precio"><small>desde</small> ' + pesos(n.desde) + '</p></a>';
    }).join("");
  }
  var bonif = document.getElementById("regla-bonificado");
  if (bonif) {
    bonif.textContent = "Desde " + cfg.DISENO_BONIFICADO_DESDE + " unidades de la misma pieza, el diseño simple va bonificado.";
  }

  // Oferta: la segunda unidad igual (config.js, SEGUNDA_UNIDAD). El ejemplo se calcula con el mismo cotizador
  (function () {
    var desc = cfg.SEGUNDA_UNIDAD || 0, P = window.DepthCoPricing, sec = document.getElementById("oferta");
    if (!desc || !P || !sec) return;
    function $(id) { return document.getElementById(id); }
    var pct = Math.round(desc * 100), mitad = pct === 50;
    var op = { gramos: cfg.GRAMOS_RELEVAMIENTO, material: cfg.MATERIAL_RECOMENDADO, cantidad: 1 };
    var uno = P.cotizarImpresion(cfg, op).total;
    op.cantidad = 2;
    var dos = P.cotizarImpresion(cfg, op).total;
    $("of-titulo").textContent = mitad ? "El segundo repuesto, a mitad de precio." : "El segundo repuesto, con " + pct + "% menos.";
    $("of-barra").textContent = mitad ? "El segundo repuesto, a mitad de precio" : "Segundo repuesto: " + pct + "% menos";
    $("of-barra").hidden = false;
    var CAPAS = 12, llenas = Math.round(CAPAS * (1 - desc));
    function pila(n) {
      var h = "";
      for (var i = 0; i < CAPAS; i++) h += '<i style="--n:' + i + '"' + (i < CAPAS - n ? ' class="vacia"' : "") + "></i>";
      return '<div class="pila" aria-hidden="true">' + h + "</div>";
    }
    $("of-pilas").innerHTML =
      '<div class="ofp build">' + pila(CAPAS) + "<p>El que ponés hoy</p><strong>" + pesos(uno) + "</strong></div>" +
      '<div class="ofp ofp--dos build">' + pila(llenas) + "<p>El que guardás</p><strong>+ " + pesos(dos - uno) + "</strong></div>";
    var ej = "Ejemplo de impresión con una pieza de " + cfg.GRAMOS_RELEVAMIENTO + " g en " + P.material(cfg, cfg.MATERIAL_RECOMENDADO).nombre + "; el primero incluye la preparación del trabajo.";
    var regla = "Vale para dos o más piezas iguales en el mismo pedido y se descuenta de la impresión. El diseño se paga una sola vez.";
    $("of-fina").textContent = ej + " " + regla;
    var faq = $("faq-segunda");
    faq.querySelector("p").textContent = "Si pedís dos o más piezas iguales juntas, la impresión de la segunda sale " + (mitad ? "la mitad" : pct + "% menos") + ". El diseño se paga una sola vez, y no se suma al descuento por cantidad: te aplicamos el que más te conviene.";
    faq.hidden = false;
    sec.hidden = false;
    $("of-cta").addEventListener("click", function () {
      ["foto-cantidad"].forEach(function (id) {
        var inp = $(id);
        if (inp && Number(inp.value) < 2) { inp.value = 2; inp.dispatchEvent(new Event("input", { bubbles: true })); }
      });
    });
  })();

  // Materiales: se elige uno y se ve cuándo conviene
  var lista = document.getElementById("lista-materiales");
  if (lista) {
    var grupos = [["Estándar", "Estándar"], ["Técnico", "Técnicos"]];
    lista.innerHTML = '<div class="materiales__lista">' + grupos.map(function (g) {
      return '<fieldset><legend>' + g[1] + '</legend>' +
        cfg.MATERIALES.filter(function (m) { return m.grupo === g[0]; }).map(function (m) {
          return '<label class="mat"><input type="radio" name="ver-material" value="' + esc(m.id) + '"' +
            (m.id === cfg.MATERIAL_RECOMENDADO ? " checked" : "") + '><span>' + esc(m.nombre) + '</span></label>';
        }).join("") + '</fieldset>';
    }).join("") + '</div><div class="ficha" aria-live="polite"></div>';
    var ficha = lista.querySelector(".ficha");
    var verMaterial = function (id) {
      var m = cfg.MATERIALES.find(function (x) { return x.id === id; });
      if (!m) return;
      ficha.innerHTML = '<div class="ficha__in"><h3>' + esc(m.nombre) + '</h3>' +
        '<p class="ficha__uso">' + esc(m.uso) + '</p><p>' + esc(m.cuando) + '</p>' +
        '<a class="btn btn--claro" href="#cotizador" data-tab="foto" data-material="' + esc(m.id) + '">Cotizar en ' + esc(m.nombre) + '</a></div>';
    };
    lista.addEventListener("change", function (e) { verMaterial(e.target.value); });
    verMaterial(cfg.MATERIAL_RECOMENDADO);
  }

  // Símbolo de la marca en capas (cierre de la página): motion.js las acomoda con el scroll
  document.querySelectorAll("[data-capas]").forEach(function (caja) {
    for (var i = 0; i < 9; i++) {
      var c = document.createElement("i");
      c.style.setProperty("--n", i);
      caja.appendChild(c);
    }
  });

  // Pestañas del cotizador (accesibles con teclado)
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tabs [role="tab"]'));
  function activar(tab, foco) {
    tabs.forEach(function (t) {
      var sel = t === tab;
      t.setAttribute("aria-selected", String(sel));
      t.tabIndex = sel ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !sel;
    });
    if (foco) tab.focus();
    document.dispatchEvent(new CustomEvent("depthco:tab", { detail: tab.id }));
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { activar(t); });
    t.addEventListener("keydown", function (e) {
      var j = null;
      if (e.key === "ArrowRight") j = (i + 1) % tabs.length;
      if (e.key === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (e.key === "Home") j = 0;
      if (e.key === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); activar(tabs[j], true); }
    });
  });
  // Links al cotizador: abren la pestaña y, si corresponde, dejan elegido el nivel o el material
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-tab]");
    if (!a) return;
    var t = document.getElementById("tab-" + a.getAttribute("data-tab"));
    if (t) activar(t);
    var form = document.getElementById("form-foto");
    if (a.hasAttribute("data-nivel")) form.nivel.value = a.getAttribute("data-nivel");
    if (a.hasAttribute("data-material")) form.material.value = a.getAttribute("data-material");
    if (a.hasAttribute("data-nivel") || a.hasAttribute("data-material")) form.dispatchEvent(new Event("change"));
  });

  // Cuando cambia un precio, el número nuevo baja a su lugar
  if (window.MutationObserver && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    ["foto-diseno", "foto-impresion", "archivo-total"].forEach(function (id) {
      var n = document.getElementById(id), antes = n.textContent;
      new MutationObserver(function () {
        if (n.textContent === antes) return;
        antes = n.textContent;
        n.animate([{ opacity: 0, transform: "translate3d(0,-14px,0)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
      }).observe(n, { childList: true, characterData: true, subtree: true });
    });
  }
})();
