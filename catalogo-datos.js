/*
 * DepthCo — carga del catálogo (data/catalogo.json).
 * El archivo se edita desde admin.html o a mano. Las páginas lo leen al abrir.
 */
var DepthCoDatos = {
  RUTA: "data/catalogo.json",
  cargar: function () {
    return fetch(this.RUTA, { cache: "no-cache" }).then(function (r) {
      if (!r.ok) throw new Error("No se pudo leer el catálogo (" + r.status + ")");
      return r.json();
    });
  },
  pesos: function (n) {
    return "$" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  },
  esc: function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  },
  // Solo se aceptan fotos propias (img/…) o links https; cualquier otra cosa se descarta
  url: function (u, soloHttps) {
    u = String(u || "").trim();
    if (/^https:\/\/[^\s"'<>]+$/i.test(u)) return u;
    if (!soloHttps && /^img\/[\w\-./]+\.(jpe?g|png|webp|avif)$/i.test(u) && u.indexOf("..") === -1) return u;
    return "";
  },
  // Precio por unidad de un llavero según los tramos de cantidad
  tramo: function (precios, cantidad) {
    var t = precios[0];
    precios.forEach(function (p) { if (cantidad >= p.desde) t = p; });
    return t;
  },
  // Total por una cantidad de llaveros. Los tramos son puntos fijos y en el medio el total sube parejo de uno a otro:
  // así el precio por unidad baja con cada llavero y nunca sale más barato pedir más cantidad.
  totalLlaveros: function (precios, cantidad) {
    var t = this.tramo(precios, cantidad), sig = precios[precios.indexOf(t) + 1], total = t.unitario * cantidad;
    if (sig) {
      var a = t.unitario * t.desde, b = sig.unitario * sig.desde;
      total = a + (b - a) * (cantidad - t.desde) / (sig.desde - t.desde);
    }
    return Math.round(total / 100) * 100;
  }
};

if (typeof module !== "undefined") module.exports = DepthCoDatos;
