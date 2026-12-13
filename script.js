// Lens bench: a thin lens of focal length 20 cm (1/v - 1/u = 1/f, with u = -d)
(function () {
  var svg = document.getElementById("rays");
  var slider = document.getElementById("distance");
  var chips = document.querySelectorAll(".chip");
  var lens = "convex";
  var F = 20, SCALE = 4.5, CX = 300, AXIS = 150, H = 30;

  function line(x1, y1, x2, y2, color, width, dashed) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 +
      '" stroke="' + color + '" stroke-width="' + width + '"' +
      (dashed ? ' stroke-dasharray="6 6"' : "") + ' stroke-linecap="round"/>';
  }
  function label(x, y, text, color) {
    return '<text x="' + x + '" y="' + y + '" fill="' + color + '" text-anchor="middle">' + text + "</text>";
  }
  function arrow(x, tipY, color) {
    var dir = tipY < AXIS ? 1 : -1;
    return line(x, AXIS, x, tipY, color, 4) +
      '<path d="M' + (x - 7) + " " + (tipY + 10 * dir) + "L" + x + " " + tipY + "L" + (x + 7) + " " + (tipY + 10 * dir) + 'Z" fill="' + color + '"/>';
  }

  function draw() {
    var d = Number(slider.value);
    var f = lens === "convex" ? F : -F;
    var atInfinity = d === f;
    var v = atInfinity ? Infinity : (f * d) / (d - f); // + right of lens, - left
    var m = atInfinity ? Infinity : -v / d;

    var ox = CX - d * SCALE;
    var tipY = AXIS - H;
    var out = "";

    out += line(0, AXIS, 600, AXIS, "#3a3a3e", 2);
    [-2, -1, 1, 2].forEach(function (k) {
      var x = CX + k * F * SCALE;
      out += line(x, AXIS - 6, x, AXIS + 6, "#8e8e93", 2);
      out += label(x, AXIS + 24, (Math.abs(k) === 2 ? "2F" : "F"), "#8e8e93");
    });

    var shape = lens === "convex"
      ? "M300 30 Q330 150 300 270 Q270 150 300 30Z"
      : "M282 30 L318 30 Q298 150 318 270 L282 270 Q302 150 282 30Z";
    out += '<path d="' + shape + '" fill="rgba(90,157,255,.22)" stroke="#6fb0ff" stroke-width="2"/>';

    // Ray 1: parallel to the axis, then bent through (or away from) the focus
    var slope1 = H / (f * SCALE); // change in y per unit of x after the lens
    out += line(ox, tipY, CX, tipY, "#ffb547", 2.5);
    out += line(CX, tipY, 600, tipY + slope1 * 300, "#ffb547", 2.5);
    // Ray 2: straight through the centre of the lens
    var slope2 = H / (d * SCALE);
    out += line(ox, tipY, 600, AXIS + slope2 * 300, "#ffb547", 2.5);

    var text = { distance: "At infinity", size: "No image", kind: "Rays stay parallel" };
    if (!atInfinity) {
      var ix = CX + v * SCALE;
      var iy = AXIS - m * H;
      if (v < 0) { // virtual image: trace the rays backwards
        out += line(CX, tipY, ix, iy, "#ffb547", 1.5, true);
        out += line(ox, tipY, ix, iy, "#ffb547", 1.5, true);
      }
      if (ix >= 10 && ix <= 590) {
        out += arrow(ix, iy, "#a98bff");
        var labelY = v < 0 && Math.abs(m) < 1 ? AXIS + 52 : iy < AXIS ? iy - 10 : iy + 26;
        out += label(Math.min(Math.max(ix, 36), 562), labelY, "image", "#a98bff");
      } else {
        out += label(ix > CX ? 505 : 95, 285, "image off screen", "#a98bff");
      }
      var size = Math.round(Math.abs(m) * 100) / 100;
      text = {
        distance: Math.round(Math.abs(v) * 10) / 10 + " cm",
        size: size + "× object",
        kind: v > 0 ? "Real, inverted" : "Virtual, upright"
      };
    }

    out += arrow(ox, tipY, "#5a9dff");
    out += label(ox, tipY - 10, "object", "#5a9dff");
    svg.innerHTML = out;

    document.getElementById("distance-out").textContent = d + " cm";
    document.getElementById("r-distance").textContent = text.distance;
    document.getElementById("r-size").textContent = text.size;
    document.getElementById("r-kind").textContent = text.kind;
    slider.style.setProperty("--fill", ((d - slider.min) / (slider.max - slider.min)) * 100 + "%");
  }

  slider.addEventListener("input", draw);
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      lens = chip.dataset.lens;
      chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });
      draw();
    });
  });
  draw();
})();

// Screenshot arrows
(function () {
  var strip = document.getElementById("shots");
  var prev = document.getElementById("prev");
  var next = document.getElementById("next");
  function move(dir) { strip.scrollBy({ left: dir * strip.clientWidth * 0.7, behavior: "smooth" }); }
  function update() {
    prev.disabled = strip.scrollLeft < 8;
    next.disabled = strip.scrollLeft + strip.clientWidth > strip.scrollWidth - 8;
  }
  prev.addEventListener("click", function () { move(-1); });
  next.addEventListener("click", function () { move(1); });
  strip.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  update();
})();

document.getElementById("year").textContent = new Date().getFullYear();
