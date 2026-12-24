"use strict";
/* Drawing primitives. All coordinates are in the original almanac's PDF points. */
const images = new Map();
const processed = new Map();
let hits = [];
function loadImage(src) {
    const cached = images.get(src);
    if (cached && cached.complete && cached.naturalWidth)
        return Promise.resolve(cached);
    return new Promise((resolve, reject) => {
        const im = new Image();
        im.onload = () => { images.set(src, im); resolve(im); };
        im.onerror = () => reject(new Error('This picture could not be read. Use a JPG, PNG or WebP file.'));
        im.src = src;
    });
}
function preload(state) {
    const list = [...ASSETS.photos, ASSETS.thin, ASSETS.ornate, ASSETS.sun, ASSETS.logoCasor, ASSETS.logoUnizik, ASSETS.background, ASSETS.backgroundPanels];
    state.photos.forEach(p => { if (p.src)
        list.push(p.src); });
    if (state.frame.image)
        list.push(state.frame.image);
    ASSETS.full.forEach(f => list.push(f.src));
    [state.logos.left, state.logos.right, ...state.extras.map(e => e.image)].forEach(src => { if (src)
        list.push(src); });
    if (state.background.image)
        list.push(state.background.image);
    return Promise.all(list.map(loadImage));
}
function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return [c, c.getContext('2d', { willReadFrequently: true })];
}
/* Removes a plain backdrop by flood filling inwards from the top and side edges. */
function cutOut(src, tolerance) {
    const im = images.get(src);
    if (!tolerance)
        return im;
    const key = tolerance + ':' + src.length + ':' + src.slice(-80);
    const done = processed.get(key);
    if (done)
        return done;
    const [c, g] = makeCanvas(im.naturalWidth, im.naturalHeight);
    g.drawImage(im, 0, 0);
    const data = g.getImageData(0, 0, c.width, c.height);
    const d = data.data, W = c.width, H = c.height;
    const seen = new Uint8Array(W * H);
    const limit = tolerance * tolerance * 3;
    const stack = [];
    const seeds = [];
    for (let x = 0; x < W; x += 8)
        seeds.push(x);
    for (let y = 0; y < H * 0.6; y += 8)
        seeds.push(y * W, y * W + W - 1);
    for (const seed of seeds) {
        if (seen[seed])
            continue;
        const r = d[seed * 4], gr = d[seed * 4 + 1], b = d[seed * 4 + 2];
        stack.push(seed);
        while (stack.length) {
            const i = stack.pop();
            if (seen[i])
                continue;
            const dr = d[i * 4] - r, dg = d[i * 4 + 1] - gr, db = d[i * 4 + 2] - b;
            if (dr * dr + dg * dg + db * db > limit)
                continue;
            seen[i] = 1;
            d[i * 4 + 3] = 0;
            if (i % W)
                stack.push(i - 1);
            if (i % W < W - 1)
                stack.push(i + 1);
            if (i >= W)
                stack.push(i - W);
            if (i < W * (H - 1))
                stack.push(i + W);
        }
    }
    g.putImageData(data, 0, 0);
    if (processed.size > 40)
        processed.clear();
    processed.set(key, c);
    return c;
}
function frameImage(kind, tint) {
    const im = images.get(ASSETS[kind]);
    if (!tint)
        return im;
    const key = 'frame:' + kind + tint;
    let c = processed.get(key);
    if (!c) {
        const [cv, g] = makeCanvas(im.naturalWidth, im.naturalHeight);
        g.drawImage(im, 0, 0);
        g.globalCompositeOperation = 'color';
        g.fillStyle = tint;
        g.fillRect(0, 0, cv.width, cv.height);
        g.globalCompositeOperation = 'destination-in';
        g.drawImage(im, 0, 0);
        processed.set(key, cv);
        c = cv;
    }
    return c;
}
const RADIUS = { thin: 0.449, ornate: 0.446, sun: 0.405 };
/* Lightens (amount > 0) or darkens (amount < 0) a #rrggbb colour. */
function shade(hex, amount) {
    const n = parseInt(hex.slice(1), 16);
    const mix = (v) => Math.round(amount > 0 ? v + (255 - v) * amount : v * (1 + amount));
    return `rgb(${mix(n >> 16)}, ${mix((n >> 8) & 255)}, ${mix(n & 255)})`;
}
let importedCache = null;
function analyseFrame(src) {
    if (importedCache && importedCache.src === src)
        return importedCache.value;
    const im = images.get(src);
    const k = Math.min(1, 600 / Math.max(im.naturalWidth, im.naturalHeight));
    const W = Math.round(im.naturalWidth * k), H = Math.round(im.naturalHeight * k);
    const [frame, g] = makeCanvas(W, H);
    g.drawImage(im, 0, 0, W, H);
    const data = g.getImageData(0, 0, W, H), d = data.data;
    const start = Math.floor(H / 2) * W + Math.floor(W / 2);
    const seeThrough = d[start * 4 + 3] < 128;
    const base = [d[start * 4], d[start * 4 + 1], d[start * 4 + 2]];
    const inside = new Uint8Array(W * H);
    const stack = [start];
    let minX = W, minY = H, maxX = 0, maxY = 0, leaks = false;
    while (stack.length) {
        const i = stack.pop();
        if (inside[i])
            continue;
        const o = i * 4;
        const same = seeThrough ? d[o + 3] < 128
            : d[o + 3] >= 128 && Math.abs(d[o] - base[0]) + Math.abs(d[o + 1] - base[1]) + Math.abs(d[o + 2] - base[2]) < 48;
        if (!same)
            continue;
        inside[i] = 1;
        const x = i % W, y = (i - x) / W;
        if (x === 0 || y === 0 || x === W - 1 || y === H - 1)
            leaks = true;
        minX = Math.min(minX, x);
        maxX = Math.max(maxX, x);
        minY = Math.min(minY, y);
        maxY = Math.max(maxY, y);
        if (x > 0)
            stack.push(i - 1);
        if (x < W - 1)
            stack.push(i + 1);
        if (y > 0)
            stack.push(i - W);
        if (y < H - 1)
            stack.push(i + W);
    }
    if (leaks || maxX - minX < W * 0.2 || maxY - minY < H * 0.2) {
        throw new Error('No closed opening was found in the middle of this frame. Use a PNG with a transparent centre.');
    }
    const [mask, mg] = makeCanvas(W, H);
    const m = mg.createImageData(W, H);
    for (let i = 0; i < W * H; i++)
        if (inside[i]) {
            m.data[i * 4 + 3] = 255;
            if (!seeThrough)
                d[i * 4 + 3] = 0;
        }
    mg.putImageData(m, 0, 0);
    g.putImageData(data, 0, 0);
    /* Trim empty space around the artwork so that the frame fills its place. */
    let l = W, t = H, r = 0, b = 0;
    for (let i = 0; i < W * H; i++)
        if (d[i * 4 + 3] > 20) {
            const x = i % W, y = (i - x) / W;
            l = Math.min(l, x);
            r = Math.max(r, x);
            t = Math.min(t, y);
            b = Math.max(b, y);
        }
    const trim = (source) => {
        const [c, cg] = makeCanvas(r - l + 1, b - t + 1);
        cg.drawImage(source, -l, -t);
        return c;
    };
    const value = { frame: trim(frame), mask: trim(mask), box: { x: minX - l, y: minY - t, w: maxX - minX + 1, h: maxY - minY + 1 } };
    importedCache = { src, value };
    return value;
}
class Painter {
    g;
    s;
    /* Current writing size, where 1 is the printed size. */
    zoom = 1;
    constructor(g, s) {
        this.g = g;
        this.s = s;
    }
    /* Runs a drawing with one section's writing size. */
    sized(group, draw) {
        const before = this.zoom;
        this.zoom = this.s.text.all / 100 * this.s.text[group] / 100;
        draw();
        this.zoom = before;
    }
    hit(x, y, w, h, tab, id) {
        const m = this.g.getTransform();
        hits.push({ x: m.a * x + m.e, y: m.d * y + m.f, w: m.a * w, h: m.d * h, tab, id });
    }
    font(size, weight) { this.g.font = `${weight} ${size * this.zoom}px ${this.s.font}, Almanac, sans-serif`; }
    /* Draws one line and shrinks it when it is too long for its space. */
    text(t, x, y, size, weight = 400, color = this.s.colors.text, maxW = 999, align = 'left') {
        this.font(size, weight);
        const width = this.g.measureText(t).width;
        if (width > maxW)
            this.font(size * maxW / width, weight);
        const shadow = this.s.effects.textShadow / 100;
        this.g.save();
        if (shadow) {
            this.g.shadowColor = `rgba(0, 0, 0, ${shadow})`;
            this.g.shadowBlur = 3 * shadow * this.g.getTransform().a;
            this.g.shadowOffsetY = this.g.getTransform().a * shadow;
        }
        this.g.fillStyle = color;
        this.g.textAlign = align;
        this.g.fillText(t, x, y);
        this.g.restore();
    }
    wrap(t, maxW) {
        const out = [];
        for (const para of t.split('\n')) {
            let line = '';
            for (const word of para.split(/\s+/)) {
                const next = line ? line + ' ' + word : word;
                if (line && this.g.measureText(next).width > maxW) {
                    out.push(line);
                    line = word;
                }
                else
                    line = next;
            }
            out.push(line);
        }
        return out;
    }
    box(x, y, w, h, color, r = 0, alpha = 1) {
        const g = this.g;
        g.save();
        g.globalAlpha = alpha;
        g.fillStyle = color;
        g.beginPath();
        g.roundRect(x, y, w, h, r);
        g.fill();
        g.restore();
    }
    dot(x, y) {
        this.g.fillStyle = this.s.colors.bullet;
        this.g.beginPath();
        this.g.arc(x, y, 1.9, 0, 7);
        this.g.fill();
    }
    /* Draws person i so that the picture covers the given area. */
    photo(i, cx, cy, w, h, round) {
        const ph = this.s.photos[i], g = this.g;
        const size = Math.max(w, h);
        g.save();
        g.fillStyle = '#dce1ec';
        g.fillRect(cx - w / 2, cy - h / 2, w, h);
        g.filter = `brightness(${ph.bright}%) contrast(${ph.contrast}%)`;
        const dx = ph.x / 100 * size / 2, dy = ph.y / 100 * size / 2;
        if (ph.src || round) {
            const source = ph.src ? cutOut(ph.src, ph.cutout) : images.get(ASSETS.photos[i]);
            const scale = Math.max(w / source.width, h / source.height) * ph.zoom;
            g.drawImage(source, cx - source.width * scale / 2 + dx, cy - source.height * scale / 2 + dy, source.width * scale, source.height * scale);
        }
        else {
            /* Square and tall frames use the uncropped original, so shoulders are not cut in a curve. */
            const info = ASSETS.full[i], source = images.get(info.src);
            const scale = size / (info.d * source.width) * ph.zoom;
            const sw = source.width * scale, sh = source.height * scale;
            const keep = (v, half, total, centre) => total < half * 2 ? v : Math.min(centre - half, Math.max(centre + half - total, v));
            const x = keep(cx - info.cx * sw, w / 2, sw, cx) + dx;
            const y = keep(cy - info.cy * sh, h / 2, sh, cy) + dy;
            g.drawImage(source, x, y, sw, sh);
        }
        g.restore();
    }
    portrait(i, cx, cy) {
        const slot = ASSETS.slots[i], g = this.g, f = this.s.frame;
        let shape = this.s.photos[i].shape || f.shape;
        if (shape === 'imported' && !f.image)
            shape = 'circle';
        const group = i < 5 ? 'top' : i < 23 ? 'rows' : i < 25 ? 'side' : 'guests';
        const k = f.size / 100 * this.s.photos[i].scale / 100 * this.s.sizes[group] / 100;
        const full = slot.w * k;
        let hw = full / 2, hh = full / 2;
        const fx = this.s.effects;
        if (fx.shadow || fx.glow) {
            /* A soft shadow or glow drawn behind the frame. */
            const px = g.getTransform().a;
            g.save();
            g.shadowColor = fx.glow ? this.s.colors.title : '#000000';
            g.shadowBlur = (fx.glow || fx.shadow) / 100 * 18 * px;
            g.shadowOffsetY = fx.glow ? 0 : fx.shadow / 100 * 5 * px;
            g.fillStyle = this.s.colors.panel;
            g.beginPath();
            if (shape === 'circle' || shape === 'imported')
                g.arc(cx, cy, full * 0.45, 0, Math.PI * 2);
            else {
                const h = full * (shape === 'portrait' ? 0.97 : 0.9), w = shape === 'portrait' ? h * 0.8 : h;
                g.roundRect(cx - w / 2, cy - h / 2, w, h, shape === 'rounded' ? w * 0.18 : 0.8);
            }
            g.fill();
            g.restore();
        }
        g.save();
        if (shape === 'circle') {
            const r = full * RADIUS[slot.kind];
            g.beginPath();
            g.arc(cx, cy, r, 0, Math.PI * 2);
            g.clip();
            this.photo(i, cx, cy, r * 2, r * 2, true);
            g.restore();
            g.save();
            g.drawImage(frameImage(slot.kind, this.s.colors.frame), cx - full / 2, cy - slot.h * k / 2, full, slot.h * k);
        }
        else if (shape === 'imported') {
            const art = analyseFrame(f.image);
            const scale = full / Math.max(art.frame.width, art.frame.height);
            const fw = art.frame.width * scale, fh = art.frame.height * scale;
            const [layer, lg] = makeCanvas(art.frame.width, art.frame.height);
            const inner = new Painter(lg, this.s), b = art.box;
            inner.photo(i, b.x + b.w / 2, b.y + b.h / 2, b.w + 4, b.h + 4, false);
            lg.globalCompositeOperation = 'destination-in';
            lg.drawImage(art.mask, -1, -1, layer.width + 2, layer.height + 2);
            g.drawImage(layer, cx - fw / 2, cy - fh / 2, fw, fh);
            g.drawImage(art.frame, cx - fw / 2, cy - fh / 2, fw, fh);
            hw = fw / 2;
            hh = fh / 2;
        }
        else {
            const h = full * (shape === 'portrait' ? 0.97 : 0.9);
            const w = shape === 'portrait' ? h * 0.8 : h;
            const corner = shape === 'rounded' ? w * 0.18 : 0.8;
            const path = () => { g.beginPath(); g.roundRect(cx - w / 2, cy - h / 2, w, h, corner); };
            path();
            g.clip();
            this.photo(i, cx, cy, w, h, false);
            g.restore();
            g.save();
            const gold = this.s.colors.frame || '#b88a3e';
            const metal = g.createLinearGradient(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
            [[0, 0.55], [0.3, -0.15], [0.5, 0.35], [0.75, -0.35], [1, 0.25]].forEach(([at, amount]) => metal.addColorStop(at, shade(gold, amount)));
            path();
            g.strokeStyle = metal;
            g.lineWidth = full * 0.055;
            g.stroke();
            const inset = full * 0.04;
            g.beginPath();
            g.roundRect(cx - w / 2 + inset, cy - h / 2 + inset, w - inset * 2, h - inset * 2, Math.max(0.5, corner - inset));
            g.strokeStyle = shade(gold, 0.6);
            g.lineWidth = 0.35;
            g.stroke();
            hw = w / 2;
            hh = h / 2;
        }
        g.restore();
        this.hit(cx - hw, cy - hh, hw * 2, hh * 2, 'photos', String(i));
    }
    plate(i, cx, y, w) {
        const p = this.s.content.people[i];
        this.box(cx - w / 2, y, w, 11.2, this.s.colors.plate, 0.5, 0.85);
        this.sized('names', () => {
            this.text(p.name, cx, y + 4.9, 3.6, 700, this.s.colors.text, w - 3, 'center');
            this.text(p.role, cx, y + 9.3, 3.2, 600, this.s.colors.text, w - 3, 'center');
        });
        this.hit(cx - w / 2, y, w, 11.2, 'words', 'person-' + i);
    }
}
