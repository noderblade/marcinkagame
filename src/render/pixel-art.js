// Original 24-pixel stamps, used at the branch, in the basket and throughout the interface.
const Art = (() => {
  const cache = new Map();
  const urls = new Map();
  function make(name) {
    if (cache.has(name)) return cache.get(name);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 24;
    const g = canvas.getContext("2d");
    function rect(color, x, y, w, h) {
      g.fillStyle = color;
      g.fillRect(x, y, w, h);
    }
    function poly(color, coordinates) {
      g.fillStyle = color;
      g.beginPath();
      for (let i = 0; i < coordinates.length; i += 2) {
        if (i) g.lineTo(coordinates[i], coordinates[i + 1]);
        else g.moveTo(coordinates[i], coordinates[i + 1]);
      }
      g.closePath();
      g.fill();
    }
    const dark = "#313523",
      cream = "#f2e7bf",
      light = "#d5dfbd",
      stem = "#694b2d";
    function leaf(x, y, mirrored) {
      g.save();
      g.translate(x, y);
      if (mirrored) g.scale(-1, 1);
      poly("#34582f", [0, 0, 0, -3, 2, -5, 8, -5, 7, -2, 5, 0, 2, 1]);
      rect("#83ad50", 2, -3, 4, 1);
      g.restore();
    }
    function apple(type) {
      const colors =
        type === "gold"
          ? ["#765529", "#be812f", "#e9a440", "#ffce62", "#fff3a1"]
          : type === "ice"
            ? ["#334c67", "#607f9f", "#8fc9df", "#bce7ed", "#fff6de"]
            : ["#67362e", "#a33f35", "#d9563d", "#ef7950", "#ffce87"];
      rect(stem, 11, 4, 3, 5);
      rect("#936e3d", 13, 2, 2, 3);
      leaf(13, 5, false);
      poly(
        colors[0],
        [
          3, 9, 5, 7, 9, 6, 12, 8, 15, 6, 19, 7, 22, 10, 22, 15, 20, 19, 17, 22, 14, 22, 12, 21, 9, 22,
          6, 21, 3, 17, 2, 14, 2, 10
        ]
      );
      poly(
        colors[1],
        [
          4, 10, 6, 8, 9, 8, 12, 9, 16, 8, 19, 9, 21, 11, 20, 16, 17, 20, 14, 20, 12, 19, 9, 21, 6, 19,
          4, 16
        ]
      );
      poly(colors[2], [4, 11, 7, 8, 10, 8, 12, 10, 16, 8, 19, 10, 19, 15, 16, 18, 12, 19, 8, 18, 5, 16]);
      poly(colors[3], [5, 11, 7, 9, 10, 9, 10, 11, 8, 14, 5, 15]);
      rect(colors[4], 6, 10, 3, 2);
      rect(colors[4], 5, 12, 1, 2);
      if (type === "ice") {
        rect("#f2ffff", 14, 12, 5, 1);
        rect("#f2ffff", 16, 10, 1, 5);
      }
      if (type === "gold") {
        rect("#fff6b0", 16, 13, 4, 1);
        rect("#fff6b0", 17, 12, 1, 4);
      }
    }
    switch (name) {
      case "apple":
      case "gold":
      case "ice":
        apple(name);
        break;
      case "icicle":
        poly("#29455d", [5, 2, 17, 1, 20, 4, 19, 8, 16, 13, 13, 23, 11, 24, 9, 17, 7, 13, 5, 7]);
        poly("#78aecb", [6, 4, 17, 3, 18, 5, 17, 9, 14, 15, 12, 21, 10, 15, 8, 11]);
        poly("#c5f0f1", [7, 4, 12, 4, 12, 10, 11, 17, 9, 12]);
        poly("#f1ffff", [6, 3, 9, 1, 14, 2, 16, 1, 19, 3, 18, 5, 15, 5, 14, 7, 12, 5, 8, 6]);
        poly("#4f86aa", [16, 6, 18, 5, 16, 11, 13, 16]);
        rect("#efffff", 9, 7, 1, 4);
        break;
      case "bluecap":
        poly("#243a65", [9, 11, 15, 11, 16, 17, 18, 20, 16, 22, 8, 22, 7, 20, 9, 16]);
        poly("#a1d7ea", [10, 12, 14, 12, 14, 17, 16, 20, 9, 20, 10, 17]);
        rect("#e4f3ec", 11, 15, 2, 4);
        poly(
          "#273760",
          [1, 10, 4, 7, 6, 4, 10, 2, 15, 2, 19, 5, 21, 8, 23, 10, 23, 13, 20, 15, 5, 15, 1, 13]
        );
        poly("#5679c6", [2, 10, 6, 6, 9, 4, 15, 3, 18, 6, 21, 10, 20, 13, 5, 13, 2, 12]);
        poly("#75a8f0", [3, 10, 7, 6, 10, 4, 14, 4, 16, 6, 12, 8, 10, 11, 4, 12]);
        rect("#d9f4fd", 8, 6, 3, 2);
        rect("#b9e9ff", 5, 9, 2, 2);
        rect("#d2efff", 14, 5, 2, 2);
        rect("#accffe", 16, 9, 3, 2);
        rect("#8897cc", 5, 13, 15, 1);
        break;
      case "pear":
        rect(stem, 11, 2, 2, 5);
        leaf(13, 5, false);
        poly(
          "#514c2c",
          [9, 5, 14, 5, 16, 8, 16, 11, 20, 15, 20, 19, 17, 22, 8, 22, 4, 19, 4, 15, 8, 10]
        );
        poly("#89a340", [10, 7, 14, 7, 15, 12, 18, 15, 19, 18, 16, 20, 9, 21, 6, 18, 6, 15, 9, 11]);
        poly("#e1c958", [10, 8, 13, 7, 14, 13, 17, 16, 16, 19, 11, 20, 7, 18, 7, 15]);
        rect("#fff295", 9, 13, 2, 4);
        rect("#fff295", 11, 9, 2, 3);
        rect("#b4a34d", 14, 18, 1, 1);
        break;
      case "plum":
        leaf(13, 6, false);
        rect(stem, 11, 4, 2, 5);
        poly(
          "#452f4b",
          [6, 7, 11, 6, 13, 7, 17, 6, 20, 10, 20, 16, 17, 20, 13, 22, 9, 21, 5, 17, 4, 12]
        );
        poly("#78568d", [6, 10, 9, 8, 13, 9, 17, 8, 19, 11, 17, 17, 13, 20, 10, 20, 7, 17]);
        poly("#a87bb3", [7, 11, 9, 9, 12, 9, 13, 12, 11, 16, 8, 17, 7, 15]);
        rect("#dac4d0", 8, 11, 2, 3);
        rect("#65477f", 14, 13, 1, 5);
        break;
      case "cherry":
        poly(
          "#526337",
          [5, 14, 7, 13, 12, 4, 15, 2, 18, 2, 17, 4, 16, 5, 18, 13, 16, 14, 14, 6, 13, 7, 9, 14]
        );
        leaf(15, 5, true);
        poly("#6f3540", [2, 14, 5, 12, 8, 12, 11, 14, 11, 18, 8, 21, 5, 21, 2, 19, 1, 17]);
        poly("#d45250", [3, 15, 5, 13, 8, 13, 10, 15, 9, 18, 7, 20, 4, 19, 2, 17]);
        rect("#ffad85", 4, 14, 3, 2);
        poly("#72303b", [11, 14, 14, 11, 18, 11, 22, 14, 22, 18, 19, 21, 15, 22, 11, 19]);
        poly("#d44448", [12, 15, 15, 13, 18, 12, 21, 15, 20, 18, 17, 20, 14, 19]);
        rect("#ffab81", 14, 14, 3, 2);
        break;
      case "apricot":
        leaf(12, 6, false);
        rect(stem, 10, 4, 2, 5);
        poly("#73452e", [4, 9, 8, 6, 12, 7, 16, 6, 20, 9, 22, 14, 20, 19, 15, 22, 10, 22, 5, 19, 2, 14]);
        poly(
          "#ed9650",
          [4, 11, 8, 8, 12, 9, 16, 8, 19, 10, 20, 15, 18, 18, 14, 20, 9, 20, 6, 17, 4, 15]
        );
        poly("#ffc36b", [6, 11, 9, 9, 13, 10, 13, 14, 11, 18, 8, 18, 6, 15]);
        rect("#ffe29b", 7, 11, 3, 2);
        rect("#d77744", 14, 12, 1, 6);
        break;
      case "waterDrop":
        poly(
          "#205369",
          [11, 1, 14, 2, 15, 6, 19, 12, 21, 16, 19, 20, 16, 22, 8, 22, 4, 19, 3, 15, 6, 9]
        );
        poly("#4fc5d7", [12, 4, 14, 8, 18, 13, 19, 16, 16, 20, 9, 20, 5, 17, 6, 13, 9, 9]);
        rect("#baf5f0", 7, 13, 2, 4);
        break;
      case "waterCan":
        poly(
          "#274b54",
          [
            6, 9, 8, 4, 11, 2, 16, 2, 19, 5, 19, 9, 21, 10, 20, 20, 17, 22, 7, 22, 5, 19, 6, 15, 2, 12,
            0, 8, 2, 6, 5, 9, 7, 12
          ]
        );
        poly("#88c8cf", [8, 9, 9, 6, 12, 4, 15, 4, 17, 6, 17, 9, 15, 9, 15, 6, 12, 6, 11, 7, 10, 9]);
        poly("#5ca6b1", [2, 8, 6, 11, 9, 14, 8, 16, 4, 13, 1, 10]);
        poly("#67b7c8", [7, 10, 19, 10, 18, 19, 16, 20, 9, 20, 7, 18]);
        rect("#c6f0e5", 8, 11, 10, 2);
        rect("#98d4db", 9, 14, 2, 4);
        rect("#418796", 14, 17, 4, 2);
        break;
      case "basket":
        poly(
          "#644530",
          [
            4, 12, 4, 7, 7, 3, 10, 2, 14, 2, 17, 4, 20, 8, 20, 12, 17, 12, 17, 8, 15, 6, 13, 5, 10, 5, 7,
            7, 7, 12
          ]
        );
        poly(
          "#d79c53",
          [
            5, 11, 5, 8, 8, 4, 11, 3, 14, 3, 17, 5, 19, 8, 19, 11, 18, 11, 17, 8, 15, 6, 13, 4, 10, 4, 7,
            6, 6, 9, 6, 11
          ]
        );
        poly("#573d2c", [2, 10, 22, 10, 21, 15, 19, 21, 5, 21, 3, 16]);
        poly("#c68949", [4, 12, 20, 12, 18, 19, 6, 19]);
        rect("#f1bf72", 2, 10, 20, 3);
        rect("#a3663a", 5, 15, 14, 1);
        rect("#f1b35e", 7, 16, 2, 3);
        rect("#f1b35e", 12, 16, 2, 3);
        rect("#a3663a", 10, 13, 2, 2);
        rect("#a3663a", 15, 13, 2, 2);
        break;
      case "acorn":
        poly("#dbab61", [6, 9, 17, 9, 18, 14, 16, 18, 12, 22, 9, 21, 6, 18, 5, 14]);
        poly("#be7c43", [13, 11, 18, 11, 17, 16, 15, 19, 12, 21, 10, 20, 13, 17]);
        rect("#fadc94", 7, 12, 2, 4);
        poly("#774d31", [3, 10, 5, 7, 8, 5, 14, 5, 17, 7, 20, 9, 19, 12, 4, 12]);
        poly("#bb8c4d", [5, 9, 7, 7, 15, 7, 18, 9, 18, 10, 5, 10]);
        rect("#e4ad63", 7, 7, 3, 1);
        rect("#e4ad63", 11, 9, 3, 1);
        rect("#b99560", 10, 3, 2, 4);
        leaf(12, 6, false);
        break;
      case "spring":
        rect("#8baf5e", 11, 12, 2, 10);
        leaf(13, 20, false);
        leaf(11, 19, true);
        for (const [x, y] of [
          [9, 1],
          [14, 4],
          [14, 9],
          [9, 12],
          [4, 9],
          [4, 4]
        ]) {
          rect("#ce8392", x, y + 1, 5, 4);
          rect("#ffe3db", x + 1, y, 3, 3);
          rect("#f5b5bf", x, y + 2, 2, 2);
        }
        rect("#c88946", 8, 6, 7, 6);
        rect("#ffd36c", 9, 6, 5, 4);
        rect("#ffeeb1", 10, 6, 2, 2);
        break;
      case "summer":
        for (const [x, y, w, h] of [
          [11, 0, 2, 4],
          [11, 20, 2, 4],
          [0, 11, 4, 2],
          [20, 11, 4, 2],
          [3, 3, 3, 2],
          [5, 5, 2, 2],
          [18, 3, 3, 2],
          [17, 5, 2, 2],
          [3, 19, 3, 2],
          [5, 17, 2, 2],
          [18, 18, 3, 2],
          [17, 17, 2, 2]
        ])
          rect("#f3b75b", x, y, w, h);
        poly("#e1a050", [5, 9, 7, 6, 10, 5, 15, 5, 19, 9, 19, 15, 15, 19, 9, 19, 5, 15]);
        poly("#ffcd69", [6, 10, 9, 7, 14, 6, 17, 8, 18, 12, 16, 16, 13, 17, 9, 16, 6, 14]);
        rect("#ffed9a", 8, 9, 3, 2);
        break;
      case "autumn":
        poly(
          "#9f603c",
          [
            3, 3, 8, 5, 10, 3, 14, 7, 16, 5, 19, 11, 18, 13, 22, 14, 17, 19, 12, 20, 7, 18, 4, 15, 3, 11,
            5, 10
          ]
        );
        poly(
          "#ec9653",
          [
            4, 4, 8, 7, 10, 5, 14, 9, 16, 7, 17, 12, 16, 14, 20, 15, 17, 17, 12, 18, 8, 16, 5, 13, 5, 11,
            7, 11
          ]
        );
        poly("#ffbc64", [5, 5, 11, 10, 15, 15, 13, 15, 9, 13, 7, 9]);
        poly("#b67a45", [7, 8, 10, 10, 12, 13, 15, 15, 21, 21, 20, 23, 15, 18, 10, 14]);
        break;
      case "winter":
        rect("#89c6e1", 10, 1, 3, 22);
        rect("#a5dded", 1, 10, 22, 3);
        for (let i = 0; i < 7; i++) {
          rect("#b9e7f0", 4 + i, 4 + i, 2, 2);
          rect("#93cfe6", 17 - i, 4 + i, 2, 2);
          rect("#93cfe6", 4 + i, 18 - i, 2, 2);
          rect("#b9e7f0", 17 - i, 18 - i, 2, 2);
        }
        for (const [x, y] of [
          [7, 3],
          [13, 3],
          [7, 18],
          [13, 18],
          [3, 7],
          [3, 13],
          [18, 7],
          [18, 13]
        ])
          rect("#bceaf1", x, y, 3, 2);
        rect("#e5fbfa", 10, 9, 3, 5);
        rect("#e5fbfa", 9, 10, 5, 3);
        break;
      case "heart":
      case "emptyheart":
      case "halfheart": {
        const on = name !== "emptyheart";
        poly(
          on ? "#b96655" : "#516354",
          [1, 5, 4, 2, 8, 2, 12, 6, 16, 2, 20, 2, 23, 5, 23, 11, 12, 22, 1, 11]
        );
        poly(
          on ? "#f18a73" : "#354b3b",
          [3, 6, 5, 4, 8, 4, 12, 8, 16, 4, 19, 4, 21, 6, 21, 10, 12, 19, 3, 10]
        );
        if (on) rect("#ffd1a1", 5, 5, 4, 2);
        if (name === "halfheart") {
          g.save();
          g.beginPath();
          g.rect(12, 0, 12, 24);
          g.clip();
          g.drawImage(make("emptyheart"), 0, 0);
          g.restore();
        }
        break;
      }
      case "twig":
        rect("#adad70", 7, 13, 2, 7);
        rect("#adad70", 9, 10, 2, 5);
        rect("#adad70", 11, 9, 3, 3);
        leaf(11, 10, false);
        leaf(10, 15, true);
        rect("#dcd591", 20, 3, 2, 2);
        break;
      case "wreath":
        for (const [x, y] of [
          [2, 9],
          [3, 14],
          [6, 17],
          [15, 17],
          [18, 14],
          [19, 9]
        ]) {
          rect("#a4b17b", x, y, 3, 4);
          rect("#ced296", x, y, 2, 2);
        }
        poly("#e3b963", [12, 2, 14, 6, 18, 6, 15, 10, 16, 14, 12, 12, 8, 14, 9, 10, 6, 7, 10, 6]);
        rect("#9ca476", 8, 20, 8, 2);
        break;
      case "spark":
        poly(
          "#ffd272",
          [12, 1, 14, 8, 18, 11, 23, 12, 16, 14, 13, 18, 12, 23, 10, 16, 7, 14, 1, 12, 8, 10, 10, 7]
        );
        rect("#ffefac", 11, 10, 3, 4);
        break;
      case "music":
      case "musicOff": {
        const color = name === "music" ? "#f6d188" : "#9da997";
        poly(
          color,
          [
            7, 5, 20, 2, 20, 16, 18, 19, 14, 19, 12, 17, 13, 14, 17, 13, 17, 7, 9, 9, 9, 18, 7, 21, 3,
            21, 1, 19, 2, 16, 6, 15, 6, 6
          ]
        );
        if (name === "musicOff") {
          poly("#354638", [1, 2, 4, 1, 23, 21, 21, 24]);
          poly("#d99e83", [1, 3, 3, 2, 22, 21, 20, 22]);
        }
        break;
      }
      case "sound":
      case "mute":
        poly(light, [2, 9, 6, 9, 12, 4, 14, 4, 14, 20, 12, 20, 6, 15, 2, 15]);
        if (name === "sound") {
          rect(light, 16, 8, 2, 8);
          rect(light, 18, 10, 1, 4);
          rect(light, 19, 5, 2, 3);
          rect(light, 21, 8, 2, 8);
          rect(light, 19, 16, 2, 3);
        } else {
          for (let i = 0; i < 6; i++) {
            rect("#d9a382", 16 + i, 9 + i, 2, 2);
            rect("#d9a382", 21 - i, 9 + i, 2, 2);
          }
        }
        break;
      case "full":
      case "shrink":
        for (let i = 0; i < 4; i++) {
          g.save();
          g.translate(12, 12);
          g.rotate((Math.PI * i) / 2);
          if (name === "full") {
            rect(light, -10, -10, 8, 3);
            rect(light, -10, -10, 3, 8);
          } else {
            rect(light, -7, -4, 6, 2);
            rect(light, -3, -8, 2, 6);
          }
          g.restore();
        }
        break;
      case "mixer":
        for (const [y, x] of [
          [5, 8],
          [11, 16],
          [17, 11]
        ]) {
          rect(light, 2, y, 20, 2);
          rect("#e6b467", x - 2, y - 2, 5, 6);
          rect(cream, x - 1, y - 2, 2, 5);
        }
        break;
      case "pause":
        rect(cream, 5, 4, 5, 16);
        rect(cream, 14, 4, 5, 16);
        break;
      case "play":
        poly(
          "#39412b",
          [
            5, 3, 8, 3, 8, 5, 11, 5, 11, 7, 14, 7, 14, 9, 17, 9, 17, 11, 20, 11, 20, 13, 17, 13, 17, 15,
            14, 15, 14, 17, 11, 17, 11, 19, 8, 19, 8, 21, 5, 21
          ]
        );
        break;
      case "book":
        poly(light, [1, 4, 7, 3, 12, 6, 17, 3, 23, 4, 23, 19, 17, 18, 12, 21, 7, 18, 1, 19]);
        poly("#34483a", [3, 6, 7, 5, 11, 7, 11, 17, 7, 15, 3, 16]);
        poly("#34483a", [13, 7, 17, 5, 21, 6, 21, 16, 17, 15, 13, 17]);
        break;
      case "mouse":
        poly(light, [7, 2, 16, 2, 19, 5, 19, 18, 16, 22, 8, 22, 5, 18, 5, 6]);
        poly("#334638", [8, 4, 15, 4, 17, 6, 17, 17, 15, 20, 9, 20, 7, 17, 7, 6]);
        rect(light, 11, 4, 2, 6);
        break;
      case "arrows":
        poly(light, [1, 12, 8, 5, 8, 9, 11, 9, 11, 15, 8, 15, 8, 19]);
        poly("#efc370", [23, 12, 16, 5, 16, 9, 13, 9, 13, 15, 16, 15, 16, 19]);
        break;
      case "close":
        for (let i = 0; i < 13; i++) {
          rect(light, 5 + i, 5 + i, 3, 3);
          rect(light, 17 - i, 5 + i, 3, 3);
        }
        break;
      default:
        rect(cream, 10, 10, 4, 4);
    }
    cache.set(name, canvas);
    return canvas;
  }
  function url(name) {
    if (mediaFiles.has(name)) return assetURL(name);
    if (!urls.has(name)) urls.set(name, make(name).toDataURL());
    return urls.get(name);
  }
  function markup(name) {
    return '<img class="pix" alt="" src="' + url(name) + '">';
  }
  function assign(el, name) {
    el.src = url(name);
  }
  return {
    get(name) {
      return pictures[name] || make(name);
    },
    url,
    markup,
    assign
  };
})();
