(() => {
  "use strict";

  function surface(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return canvas;
  }

  function traced(polygons) {
    const path = new Path2D();
    for (const polygon of polygons) {
      path.moveTo(polygon[0].x, polygon[0].y);
      for (let i = 1; i < polygon.length; i++) path.lineTo(polygon[i].x, polygon[i].y);
      path.closePath();
    }
    return path;
  }

  // E = I cos(theta) / r². The glass globe has a small finite radius.
  function incident(lamp, x, y, z, nx, ny, nz) {
    const dx = lamp.x - x, dy = lamp.y - y, dz = lamp.z - z;
    const r2 = dx * dx + dy * dy + dz * dz + 144;
    const cosine = Math.abs(dx * nx + dy * ny + dz * nz) / Math.sqrt(r2);
    return Math.min(1, cosine * (lamp.z * lamp.z + 144) / r2);
  }

  function floorLight(lamp, x, y) {
    const dx = lamp.x - x, dy = lamp.y - y;
    const h2 = lamp.z * lamp.z + 144;
    const falloff = h2 / (h2 + dx * dx + dy * dy);
    return falloff * Math.sqrt(falloff);
  }

  function makeAmbient(backdrop, options) {
    const ambient = surface(1280, 720);
    const base = ambient.getContext("2d");
    base.drawImage(backdrop, 0, 0, 1280, 720);
    if (options.ambientPool === false) return ambient;
    const patch = surface(1280, 720);
    const wash = patch.getContext("2d");
    // Recover the stone's night-time exposure under the stationary pool
    // painted into the background plate. The warm window remains a local fill.
    wash.filter = "brightness(.63) saturate(.58)";
    wash.drawImage(ambient, 0, 0);
    wash.filter = "none";
    wash.globalCompositeOperation = "multiply";
    wash.fillStyle = "#d0dcf5";
    wash.fillRect(0, 0, 1280, 720);
    wash.globalCompositeOperation = "destination-in";
    wash.translate(268, 502);
    wash.scale(1, .57);
    const oldPool = wash.createRadialGradient(0, 0, 0, 0, 0, 255);
    oldPool.addColorStop(0, "#fffffffa");
    oldPool.addColorStop(.30, "#fffffff0");
    oldPool.addColorStop(.70, "#ffffff85");
    oldPool.addColorStop(1, "#ffffff00");
    wash.fillStyle = oldPool;
    wash.fillRect(-1300, -1400, 2600, 2800);
    base.drawImage(patch, 0, 0);
    return ambient;
  }

  // Invert the bilinear map of each painted roof once. This puts every
  // lighting sample on the same world surface as the lamp, cloth and paws.
  function floorLookup(roof, project) {
    const z = project(roof);
    const a = project({ x: roof.x + roof.w, y: roof.y });
    const b = project({ x: roof.x, y: roof.y + roof.h });
    const c = project({ x: roof.x + roof.w, y: roof.y + roof.h });
    const ax = a.x - z.x, ay = a.y - z.y, bx = b.x - z.x, by = b.y - z.y;
    const cx = c.x - a.x - bx, cy = c.y - a.y - by;
    return function worldAt(x, y) {
      let u = .5, v = .5;
      for (let i = 0; i < 4; i++) {
        const ex = z.x + ax * u + bx * v + cx * u * v - x;
        const ey = z.y + ay * u + by * v + cy * u * v - y;
        const ux = ax + cx * v, uy = ay + cy * v, vx = bx + cx * u, vy = by + cy * u;
        const det = ux * vy - uy * vx;
        u -= (ex * vy - ey * vx) / det;
        v -= (ux * ey - uy * ex) / det;
      }
      if (u < -.025 || u > 1.025 || v < -.025 || v > 1.025) return null;
      return { x: roof.x + u * roof.w, y: roof.y + v * roof.h };
    };
  }

  function createRoofLighting(backdrop, roofs, boundaries, project, options = {}) {
    const ambient = makeAmbient(backdrop, options);
    const edges = boundaries.flat();
    const left = Math.floor(Math.min(...edges.map(p => p.x))) - 2;
    const top = Math.floor(Math.min(...edges.map(p => p.y))) - 2;
    const w = Math.ceil(Math.max(...edges.map(p => p.x))) - left + 2;
    const h = Math.ceil(Math.max(...edges.map(p => p.y))) - top + 2;
    const stone = surface(w, h);
    const material = stone.getContext("2d");
    material.filter = "brightness(1.65) saturate(.83)";
    material.drawImage(ambient, -left, -top);
    material.filter = "none";
    material.globalCompositeOperation = "multiply";
    material.fillStyle = "#ffbd81";
    material.fillRect(0, 0, w, h);
    material.globalCompositeOperation = "screen";
    material.fillStyle = "rgba(238,153,71,.24)";
    material.fillRect(0, 0, w, h);

    const step = 6;
    const mask = surface(Math.ceil(w / step), Math.ceil(h / step));
    const buffer = mask.getContext("2d");
    const pixels = buffer.createImageData(mask.width, mask.height);
    const locations = [];
    const lookup = roofs.map(roof => floorLookup(roof, project));
    for (let j = 0; j < mask.height; j++) for (let i = 0; i < mask.width; i++) {
      const x = left + (i + .5) * step, y = top + (j + .5) * step;
      let world;
      for (const worldAt of lookup) {
        world = worldAt(x, y);
        if (world) break;
      }
      if (world) {
        // The playable edge at the left continues into pots and the house
        // facade in the painting. Feather the reflected spill at that seam.
        const t = Math.max(0, Math.min(1, (world.x - roofs[0].x) / 74));
        locations.push({ ...world, edge: t * t * (3 - 2 * t), alpha: (j * mask.width + i) * 4 + 3 });
      }
    }
    const lit = surface(w, h);
    const ctx = lit.getContext("2d");
    const footprint = traced(boundaries);
    const back = roofs[0];
    const end = { x: back.x + back.w, y: back.y };
    const lip = traced([[project(back), project(end), project(end, 19), project(back, 19)]]);
    let previousLamp, reflectedOnLip;

    function draw(target, lamp, occlusion) {
      if (!previousLamp || lamp.x !== previousLamp.x || lamp.y !== previousLamp.y || lamp.z !== previousLamp.z) {
        previousLamp = lamp;
        for (const point of locations) {
          pixels.data[point.alpha] = Math.round(255 * point.edge * floorLight(lamp, point.x, point.y));
        }
        buffer.putImageData(pixels, 0, 0);
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(stone, 0, 0);
        ctx.save();
        ctx.globalCompositeOperation = "destination-in";
        ctx.drawImage(mask, 0, 0, mask.width * step, mask.height * step);
        ctx.translate(-left, -top);
        ctx.globalCompositeOperation = "destination-out";
        ctx.drawImage(occlusion, 0, 0, ambient.width, ambient.height);
        ctx.restore();
        const a = project(back), b = project(end);
        reflectedOnLip = target.createLinearGradient(a.x, a.y, b.x, b.y);
        for (let i = 0; i <= 24; i++) {
          const amount = incident(lamp, back.x + back.w * i / 24, back.y, 9.5, 0, 1, 0);
          reflectedOnLip.addColorStop(i / 24, `rgba(255,173,100,${.53 * amount})`);
        }
      }
      target.save();
      target.clip(footprint);
      target.globalCompositeOperation = "screen";
      target.drawImage(lit, left, top);
      target.restore();
      target.save();
      target.globalCompositeOperation = "screen";
      target.fillStyle = reflectedOnLip;
      target.fill(lip);
      target.restore();
    }
    return { ambient, draw, footprint };
  }

  globalThis.WarmWindowLight = Object.freeze({ createRoofLighting, incident, floorLight });
  if (typeof module !== "undefined" && module.exports) module.exports = WarmWindowLight;
})();
