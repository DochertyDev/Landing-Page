window.projectDemos = function (canvas) {
  const c = canvas.getContext("2d");
  if (!c) return;
  const TAU = Math.PI * 2,
    { cos, sin, pow, sqrt, abs } = Math,
    cream = "#faf8ed",
    dark = "#242321",
    sea = "#00766b",
    amber = "#bd571c",
    blue = "#29598d";
  const unit = (x) => x - Math.floor(x),
    smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const fade = (x) => smooth(x * 6) * smooth((1 - x) * 6);
  function disk(x, y, r, color, a = 1) {
    c.globalAlpha = a;
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, TAU);
    c.fill();
  }
  function glow(x, y, r, color, a = 1) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color + "00");
    disk(x, y, r, g, a);
  }
  function label(s, x, y, z, color = dark, bold = 600, opacity = 1) {
    c.globalAlpha = opacity;
    c.fillStyle = color;
    c.font = bold + " " + z + "px Arial";
    c.textAlign = "center";
    c.fillText(s, x, y);
  }
  function line(fn, color, w, a) {
    c.globalAlpha = a;
    c.beginPath();
    for (let i = 0; i <= 72; i++) {
      let [x, y] = fn(i / 72);
      c.lineTo(x, y);
    }
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function spark(fn, t, color, scale = 1) {
    let [x, y] = fn(t),
      a = fade(t);
    for (let k = 1; k < 21; k++) {
      let [u, v] = fn(Math.max(0, t - k * 0.004));
      disk(u, v, (4 - k * 0.17) * scale, color, a * (1 - k / 21) * 0.5);
    }
    glow(x, y, 24 * scale, color, 0.45 * a);
    disk(x, y, 6 * scale, color, a);
    disk(x, y, 3 * scale, "#ffffff", a);
  }
  function glyph(x, y, i, col, a, s) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    glow(0, 0, 49, col, 0.22 * a);
    disk(0, 0, 27, cream, a);
    c.strokeStyle = col;
    c.globalAlpha = a;
    c.lineWidth = 1.5;
    c.stroke();
    c.lineWidth = 3;
    c.lineJoin = "round";
    c.stroke(
      new Path2D(
        [
          "M-3 -4l7 -7a6 6 0 0 1 9 9l-6 6M3 4l-7 7a6 6 0 0 1-9-9l6-6M-6 6L6 -6",
          "M-11 -13H4L11 -6V13H-11ZM3 -13V-5H10M-5 1H5M-5 7H2",
          "M-14 -11H14V11H-14ZM-14 7L-5 -2L0 3L5 -1L14 8",
        ][i],
      ),
    );
    if (i === 2) disk(5, -5, 2, col, a);
    c.restore();
  }
  function inbox(t) {
    let ph = TAU * t,
      cy = 357 + 4 * sin(ph);
    glow(362, 290, 201, "#65cfbc", 0.14);
    c.save();
    c.translate(360, 383);
    c.scale(1, 0.14);
    glow(0, 0, 267, "#233943", 0.24);
    c.restore();
    // A curved sheet in perspective. The spine stays fixed as the leaf turns.
    function page(u, v, angle, h) {
      let x = cos(angle) * u * (218 + 40 * v),
        z = sin(angle) * u * 133;
      return [
        360 + x + z * 0.13,
        cy -
          124 * (1 - v) -
          66 * sin(u * 2.34) -
          14 * u +
          11 * u * sin(ph + u * 2 + v) -
          z * 0.9 +
          h * u,
      ];
    }
    for (let sign of [-1, 1]) {
      let ang = sign < 0 ? Math.PI : 0;
      for (let k = 8; k >= 0; k--) {
        let h = k * 3.5;
        line(
          (u) => page(u, 1, ang, h),
          sign === 1 ? sea : blue,
          k === 8 ? 2 : 1,
          0.32,
        );
        line((v) => page(1, v, ang, h), sign === 1 ? sea : blue, 1, 0.24);
      }
    }
    function sheet(angle, turn) {
      let side = cos(angle),
        lift = sin(angle);
      for (let j = 0; j <= 24; j++) {
        let v = j / 24;
        for (let i = 0; i <= 45; i++) {
          let u = i / 45,
            [x, y] = page(u, v, angle, 0);
          let light = 0.5 + 0.5 * cos(6 * u - 2 * v + ph),
            edge = i === 45 || j === 24 || j === 0;
          let tone = turn
            ? amber
            : side < 0
              ? i < 12
                ? sea
                : blue
              : i > 37
                ? blue
                : sea;
          if ((i * 19 + j * 13) % 47 === 1) tone = amber;
          disk(
            x,
            y,
            (edge ? 1.82 : 1.05 + light * 0.7) + turn * 0.15,
            tone,
            (edge ? 0.9 : 0.38 + light * 0.45) *
              (turn ? (0.2 + 0.8 * abs(side)) * fade(turn) : 1),
          );
        }
      }
    }
    sheet(Math.PI, 0);
    sheet(0, 0);
    let leaf = unit(t * 2 + 0.13);
    sheet(Math.PI * smooth(leaf), leaf);
    let colors = [blue, amber, sea];
    for (let i = 0; i < 3; i++) {
      let col = colors[i],
        d = i - 1,
        p = unit(t - i / 3 + 0.24);
      let track = (u) => [
        360 +
          d * (284 - 280 * pow(u, 1.85)) +
          sin(u * Math.PI) * (i === 1 ? -65 : -d * 26),
        106 -
          51 * (1 - abs(d)) +
          u * (cy - 107 + 51 * (1 - abs(d))) -
          sin(u * Math.PI) * (136 * abs(d) - 25),
      ];
      line(track, col, 1.45, 0.43);
      for (let k = 0; k < 3; k++) {
        let s = unit(p + k / 3);
        spark(track, s, col, 0.75);
      }
      let r = smooth((p - 0.35) / 0.55),
        [x, y] = track(r);
      glyph(
        x,
        y + 5 * sin(ph + i),
        i,
        col,
        smooth((1 - r) * 4) * smooth(p * 34),
        1.1 - 0.35 * r,
      );
      let wave = unit(3 * (t + 0.24) - 0.28);
      if (i === 0) {
        disk(360, cy, 8, sea);
        disk(360, cy, 4, cream);
        disk(360, cy, 10 + wave * 35, sea, 0.15 * (1 - wave));
      }
    }
  }
  function bank(t) {
    const ph = t * TAU;
    // Ten strands carry equal shares into one junction.
    const origin = [106, 220],
      fork = [301, 220],
      reserve = [520, 100],
      loan = [520, 319];
    function knot([x, y], r, col, k) {
      glow(x, y, r * 1.55, col, 0.18);
      for (let j = 0; j < 19; j++) {
        let f = (j + 1) / 19;
        for (let i = 0; i < 64; i++) {
          let a = (i * TAU) / 64 + (ph * (j % 2 ? 1 : -1)) / 4 + k + 0.28 * f;
          let h = f * (0.86 + 0.12 * sin(a * 6 + f * 5 + ph * 2)),
            z = sqrt(1 - h * h);
          disk(
            x + r * h * cos(a),
            y + r * h * sin(a) * 0.87,
            0.9 + 0.8 * z,
            col,
            0.26 + 0.66 * z,
          );
        }
      }
      disk(x, y, r * 0.34, cream, 0.95);
      disk(x, y, r * 0.25, col, 0.95);
      disk(x, y, r * 0.105, cream);
    }
    for (let j = 0; j < 10; j++) {
      let d = (j - 4.5) / 4.5,
        col = j === 0 ? amber : sea;
      let path = (u) => [
        106 + 195 * u,
        220 + sin(Math.PI * u) * (d * 52 + 18 * sin(ph + u * 4)),
      ];
      line(path, col, 1.3, 0.35);
      let tail = (u) => [
        301 + 219 * u,
        220 +
          (j ? 99 : -120) * smooth(u) +
          sin(u * Math.PI) * (j ? d * 42 + 11 * sin(ph - u * 4) : 0),
      ];
      line(tail, col, j ? 1.45 : 2.35, j ? 0.37 : 0.66);
      let p = unit(t * 2 - j * 0.022);
      if (p < 0.41) spark(path, p / 0.41, col, 0.86);
      else spark(tail, (p - 0.41) / 0.59, col, 0.92);
    }
    for (let i = -3; i <= 3; i++) {
      let fn = (u) => [
        520 + 215 * u,
        319 - (145 + 10 * i) * smooth(u) + i * 24 * sin(u * Math.PI),
      ];
      line(fn, sea, 1.3, 0.26);
      if (i % 2 === 0) spark(fn, unit(t * 2 - 0.12 + i * 0.035), sea, 0.82);
    }
    knot(origin, 71, blue, 1);
    knot(reserve, 43, amber, 2);
    knot(loan, 67, sea, 3);
    let p = unit(t * 2 - 0.41);
    glow(...fork, 47, sea, 0.25);
    disk(...fork, 27, cream);
    disk(...fork, 15 + 4 * sin(p * TAU), dark);
    disk(...fork, 6, cream);
    label("Deposit", 107, 107, 28, dark, 400);
    label("$1,000", 107, 148, 43);
    label("$100", 520, 52, 41, "#954019");
    label("Reserves", 520, 172, 28, dark, 400);
    label("Loan", 520, 239, 29, dark, 400);
    label("$900", 520, 428, 44, "#00675d");
    label("10%", 304, 167, 28, "#954019");
    label("90%", 304, 296, 28, "#00675d");
  }
  // Local QR modules for the synthetic asset ID A-024.
  const modules = [
    2083967, 1071425, 1530973, 1530973, 1531741, 1067585, 2086271, 512, 595541,
    1222834, 322373, 1818385, 846409, 17152, 333439, 1721921, 1135453, 699485,
    1370973, 1816641, 1371007,
  ];
  function scanner(t) {
    const phase = TAU * t;
    const scan = unit(t * 2),
      yScan = 87 + 271 * smooth(scan);
    glow(187, 222, 180, blue, 0.09);
    for (let row = 0; row < 21; row++)
      for (let col = 0; col < 21; col++) {
        if (!(modules[row] & (1 << col))) continue;
        const x = 187 + (col - 10) * 11.3,
          y = 222 + (row - 10) * 11.3;
        const hit = fade(scan) * Math.exp(-Math.pow((y - yScan) / 24, 2));
        disk(x, y, 4.85, blue, 0.85);
        disk(x, y, 4.85 + hit * 0.65, sea, hit);
      }
    for (let n = 0; n < 4; n++) {
      c.save();
      c.translate(187, 222);
      c.rotate((n * TAU) / 4);
      c.strokeStyle = dark;
      c.globalAlpha = 0.85;
      c.lineWidth = 3;
      c.stroke(new Path2D("M-132 -98V-117Q-132 -132 -117 -132H-98"));
      c.restore();
    }
    const beam = (u) => [56 + 262 * u, yScan];
    line(beam, sea, 16, 0.09 * fade(scan));
    line(beam, sea, 3, fade(scan));
    for (let i = -3; i <= 3; i++) {
      const cable = (u) => [
        310 + 216 * u,
        224 +
          i * 13 * sin(Math.PI * u) +
          25 * sin(phase + u * 5) * sin(Math.PI * u),
      ];
      line(cable, sea, 1, 0.29);
      spark(cable, unit(scan - 0.32 - 0.053 * i), sea, 0.85);
    }
    // Three planes of an isometric parcel.
    const cy = 219 + 6 * sin(phase),
      cx = 543;
    for (let k = 0; k < 3; k++) {
      const a = (TAU * k) / 3 + Math.PI / 2,
        b = a + TAU / 3;
      for (let i = 0; i <= 21; i++)
        for (let j = 0; j <= 21; j++) {
          const x = cx + 5.55 * (i * cos(a) + j * cos(b)),
            y = cy + 5.55 * (i * sin(a) + j * sin(b));
          const pulse = 0.5 + 0.5 * cos(0.21 * (i + j) - phase * 2);
          disk(
            x,
            y,
            1.5 + pulse * 0.75,
            [blue, sea, amber][k],
            i * j === 0 || i === 21 || j === 21 ? 1 : 0.4 + 0.45 * pulse,
          );
        }
    }
    glyph(cx, cy, 0, sea, 1, 1 + 0.09 * sin(phase * 2));
    label("Scan ID", 187, 410, 32);
    label("Asset A-024", 543, 410, 32);
  }

  function vault(t) {
    const ph = t * TAU;
    // Sweep the value into the gap between two dotted braces.
    label("Explain {topic}", 360, 70, 43);
    for (let side of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        const brace = (u) => [
          360 +
            side *
              (174 -
                44 * Math.pow(2 * u - 1, 10) +
                35 * Math.exp(-Math.pow((u - 0.5) / 0.065, 2)) +
                j * 4),
          120 + 198 * u,
        ];
        line(brace, blue, 1, 0.15);
        for (let k = 0; k < 46; k++) {
          let u = unit(k / 46 + t * side),
            [x, y] = brace(u);
          disk(
            x,
            y,
            1.7,
            side === 1 ? sea : blue,
            fade(u) * (0.6 + 0.4 * cos(ph + u * 8 + j * 0.3)),
          );
        }
      }
    }
    for (let i = 0; i < 23; i++) {
      const wave = (u) => [
        60 + 600 * u,
        221 + sin(u * Math.PI) * 79 * sin(TAU * u + ph + i * 0.12),
      ];
      for (let j = 0; j < 78; j++) {
        const u = unit(j / 78 + t),
          [x, y] = wave(u);
        disk(
          x,
          y,
          1.5,
          u > 0.5 ? sea : blue,
          fade(u) * smooth((abs(x - 360) - 65) / 83) * 0.65,
        );
      }
    }
    const cycle = unit(2 * t),
      choose = smooth((cycle - 0.1) / 0.19) * smooth((1 - cycle) / 0.19),
      topic = t < 0.5 ? "tides" : "orbits";
    const y = 220 + 5 * sin(ph);
    glow(360, y, 86, amber, 0.14);
    label(topic, 360, y + 15, 51, "#994416", 600, fade(cycle));
    for (let i = -2; i <= 2; i++) {
      const stream = (u) => [360 + i * 19 * sin(Math.PI * u), 259 + 99 * u];
      line(stream, amber, 1.2, 0.25);
      spark(stream, unit(t * 2 + i * 0.075), amber, 0.7);
    }
    label("Explain " + topic, 360, 408, 41, sea, 600, choose);
  }

  function redact(t) {
    const phase = TAU * t;
    // Opposite directions represent export and restoration with the same map.
    for (let side of [-1, 1]) {
      let color = side < 0 ? blue : sea;
      for (let i = -10; i <= 10; i++) {
        let arc = (u) => [
          360 + side * 197 * cos(u * Math.PI),
          228 +
            side * (112 + 3 * i) * sin(u * Math.PI) +
            sin(phase + u * TAU + i * 0.1) * 9 * sin(u * Math.PI),
        ];
        for (let j = 0; j < 76; j++) {
          let v = unit(j / 76 + t * 2),
            [x, y] = arc(v);
          disk(
            x,
            y,
            1.46,
            color,
            smooth((abs(y - 228) - 20) / 23) *
              fade(v) *
              (0.51 + 0.28 * sin(phase + v * TAU + i * 0.25)),
          );
        }
        if (i % 5 === 0) spark(arc, unit(t * 2 + i * 0.013), color, 0.78);
      }
    }
    label("Replace", 360, 60, 30, blue);
    label("Restore", 360, 418, 30, sea);
    label("Mira", 156, 239, 43);
    label("[NAME]", 557, 239, 42);
    // A woven index between the name and its illustrative token.
    for (let j = 0; j < 18; j++) {
      const a = phase + (j * TAU) / 18;
      for (let i = 0; i < 52; i++) {
        let b = (i * TAU) / 52;
        disk(
          360 + 70 * cos(b) * cos(a) - 21 * sin(b) * sin(a),
          226 + 70 * cos(b) * sin(a) + 21 * sin(b) * cos(a),
          1.6,
          amber,
          0.5 + 0.35 * cos(b),
        );
      }
    }
    disk(360, 226, 30, cream);
    c.strokeStyle = dark;
    c.globalAlpha = 1;
    c.lineWidth = 3;
    c.stroke(new Path2D("M343 220H377l-8 -8M377 232H343l8 8"));
  }
  return Object.fromEntries(
    Object.entries({ inbox, scanner, vault, bank, redact }).map(
      ([key, draw]) => [
        key,
        (t) => {
          c.setTransform(canvas.width / 720, 0, 0, canvas.height / 460, 0, 0);
          c.lineCap = "round";
          c.globalAlpha = 1;
          c.fillStyle = cream;
          c.fillRect(0, 0, 720, 460);
          draw(t);
        },
      ],
    ),
  );
};
