"use strict";
/* Ten arrangements and a custom one, all on the same paper size. */
const PAGE_W = 641.52, PAGE_H = 844.02;
const TRIM = { x: 8.3, y: 8.4, w: 625, h: 827.6 };
/* The two spaces left free by the pictures and calendar. */
const UPPER = { x: 120, y: 473, w: 502, h: 172 };
const LOWER = { x: 36, y: 657, w: 348, h: 169 };
/* Custom blocks may not cover these: the top pictures and the calendar. */
const FIXED = [
    { x: 0, y: 0, w: PAGE_W, h: 470 },
];
/* Columns from left to right. A number after the colon is the column's share of the width. */
const PRESETS = {
    '1': { name: 'Original', upper: [], lower: [] },
    '2': { name: 'Mirrored', upper: ['contact:1.15', 'special:1.1', 'programme:2.7'], lower: ['account:1', 'message:2.5'] },
    '3': { name: 'Table in the middle', upper: ['special:1.1', 'programme:2.7', 'contact:1.15'], lower: ['message:2.5', 'account:1'] },
    '4': { name: 'Message on top', upper: ['message:2.6', 'special:1.1', 'contact:1.1'], lower: ['programme:2.6', 'account:1'] },
    '5': { name: 'Message on the right', upper: ['special:1.1', 'contact:1.1', 'message:2.6'], lower: ['programme:2.6', 'account:1'] },
    '6': { name: 'Message beside table', upper: ['message:2.3', 'programme:2.7'], lower: ['special:1.2', 'contact:1.2', 'account:1'] },
    '7': { name: 'Table then message', upper: ['programme:2.7', 'message:2.3'], lower: ['account:1', 'special:1.2', 'contact:1.2'] },
    '8': { name: 'Account beside table', upper: ['programme:2.7', 'account:1', 'special:1.1'], lower: ['message:2.5', 'contact:1'] },
    '9': { name: 'Account first', upper: ['account:1', 'programme:2.7', 'contact:1.1'], lower: ['special:1.1', 'message:2.4'] },
    '10': { name: 'Details below', upper: ['message:2.2', 'programme:2.8'], lower: ['contact:2', 'account:1', 'special:1.2'] },
    '11': { name: 'Full-width message', upper: ['special+account:1.3', 'programme:2.7', 'contact:1.1'], lower: ['message:1'] },
    '12': { name: 'Stacked details', upper: ['programme:2.7', 'special+contact:2'], lower: ['message:2.5', 'account:1'] },
    '13': { name: 'Message and details', upper: ['message:2.7', 'special+contact:2'], lower: ['programme:2.6', 'account:1'] },
    '14': { name: 'Table below', upper: ['contact+account:1.3', 'message:2.7'], lower: ['programme:2.6', 'special:1'] },
    '15': { name: 'Details on the right', upper: ['special:1.1', 'programme:2.7', 'contact+account:1.3'], lower: ['message:1'] },
    '16': { name: 'Wide table below', upper: ['special:1.1', 'contact:1.1', 'message:2.2', 'account:1'], lower: ['programme:1'] },
};
function originalRects() {
    return {
        programme: { x: 119, y: 473, w: 267, h: 193 },
        special: { x: 398, y: 490, w: 92, h: 146 },
        contact: { x: 496, y: 498, w: 100, h: 138 },
        message: { x: 37, y: 680, w: 244, h: 134 },
        account: { x: 287, y: 704, w: 98, h: 96 },
        side: { x: 35, y: 470, w: 80, h: 180 },
        guests: { x: 397, y: 650, w: 227, h: 163 },
    };
}
/* Where every block goes for the chosen arrangement. */
function placements(s) {
    if (s.layout.preset === 'custom')
        return s.layout.custom;
    if (s.layout.preset === '1')
        return originalRects();
    const preset = PRESETS[s.layout.preset], out = originalRects(), gap = s.layout.gap + 4;
    if (!preset)
        return out;
    [[preset.upper, UPPER], [preset.lower, LOWER]].forEach(([columns, zone]) => {
        const parts = columns.map(c => { const [id, share] = c.split(':'); return { id, share: s.layout.uniform ? 1 : Number(share) }; });
        const total = parts.reduce((sum, p) => sum + p.share, 0);
        const room = zone.w - gap * (parts.length - 1);
        let x = zone.x;
        for (const part of parts) {
            const w = room * part.share / total;
            /* Ids joined with + share one column, one above the other. */
            const stack = part.id.split('+');
            const h = (zone.h - gap * (stack.length - 1)) / stack.length;
            stack.forEach((id, n) => { out[id] = { x, y: zone.y + n * (h + gap), w, h }; });
            x += w + gap;
        }
    });
    return out;
}
function overlaps(a, b) {
    return a.x < b.x + b.w - 0.5 && a.x + a.w > b.x + 0.5 && a.y < b.y + b.h - 0.5 && a.y + a.h > b.y + 0.5;
}
/* True when a block stays on the paper and clear of the fixed pictures and calendar. */
function allowed(r) {
    return r.w >= 60 && r.h >= 40 && r.x >= TRIM.x + 4 && r.y >= TRIM.y && r.x + r.w <= TRIM.x + TRIM.w - 4 && r.y + r.h <= TRIM.y + TRIM.h - 4
        && !FIXED.some(f => overlaps(r, f));
}
const PATTERNS = [['radial', 'Spotlight'], ['rays', 'Sun rays'], ['stripes', 'Diagonal stripes'], ['waves', 'Waves'], ['dots', 'Dots'],
    ['bokeh', 'Soft lights'], ['diamonds', 'Diamond lattice'], ['split', 'Diagonal split'], ['arches', 'Arches'], ['rings', 'Rings'], ['grid', 'Fine grid']];
/* Patterned styles are drawn from the three background colours, so every colour set works. */
function paintPattern(g, b, w, h) {
    const glow = g.createRadialGradient(w / 2, h * 0.3, 0, w / 2, h * 0.3, h * 0.85);
    glow.addColorStop(0, b.mode === 'radial' ? b.c1 : b.c3);
    glow.addColorStop(1, b.c2);
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);
    if (b.mode === 'radial')
        return;
    g.save();
    g.fillStyle = b.c4;
    g.strokeStyle = b.c4;
    g.globalAlpha = b.strength / 100;
    const circle = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); };
    const poly = (points) => {
        g.beginPath();
        g.moveTo(points[0], points[1]);
        for (let i = 2; i < points.length; i += 2)
            g.lineTo(points[i], points[i + 1]);
        g.closePath();
    };
    switch (b.mode) {
        case 'rays':
            for (let i = 0; i < 24; i += 2) {
                const a = i * Math.PI / 12, c = (i + 1) * Math.PI / 12;
                poly([w / 2, h * 0.2, w / 2 + Math.cos(a) * h, h * 0.2 + Math.sin(a) * h, w / 2 + Math.cos(c) * h, h * 0.2 + Math.sin(c) * h]);
                g.fill();
            }
            break;
        case 'stripes':
            for (let x = -h; x < w; x += 48) {
                poly([x, h, x + 22, h, x + h + 22, 0, x + h, 0]);
                g.fill();
            }
            break;
        case 'waves':
            g.lineWidth = 7;
            for (let y = 0; y < h + 30; y += 34) {
                g.beginPath();
                for (let x = 0; x <= w; x += 6)
                    g.lineTo(x, y + Math.sin(x / 38) * 11);
                g.stroke();
            }
            break;
        case 'dots':
            for (let y = 8; y < h; y += 17)
                for (let x = 8 + (Math.round(y / 17) % 2) * 8; x < w; x += 17) {
                    circle(x, y, 2.2);
                    g.fill();
                }
            break;
        case 'bokeh':
            /* Fixed pseudo-random positions, so downloads match the screen. */
            for (let i = 1; i <= 46; i++) {
                const r = (n) => { const v = Math.sin(i * n) * 43758.5453; return v - Math.floor(v); };
                g.globalAlpha = b.strength / 100 * (0.3 + r(3.1) * 0.7);
                circle(r(12.9) * w, r(78.2) * h, 6 + r(37.7) * 34);
                g.fill();
            }
            break;
        case 'diamonds':
            g.lineWidth = 1;
            for (let x = -h; x < w + h; x += 30) {
                g.beginPath();
                g.moveTo(x, 0);
                g.lineTo(x + h, h);
                g.moveTo(x, 0);
                g.lineTo(x - h, h);
                g.stroke();
            }
            break;
        case 'split':
            poly([0, 0, w, 0, 0, h * 0.62]);
            g.fill();
            g.globalAlpha *= 0.6;
            poly([w, h, 0, h, w, h * 0.55]);
            g.fill();
            break;
        case 'arches':
            g.lineWidth = 2;
            for (let y = 0; y < h + 40; y += 30)
                for (let x = (y / 30 % 2) * 30; x <= w + 30; x += 60)
                    for (const r of [30, 22, 14]) {
                        g.beginPath();
                        g.arc(x, y, r, Math.PI, Math.PI * 2);
                        g.stroke();
                    }
            break;
        case 'rings':
            g.lineWidth = 9;
            for (let r = 50; r < h; r += 38) {
                circle(w, 0, r);
                g.stroke();
                circle(0, h, r);
                g.stroke();
            }
            break;
        case 'grid':
            g.lineWidth = 0.6;
            g.beginPath();
            for (let x = 0; x < w; x += 20) {
                g.moveTo(x, 0);
                g.lineTo(x, h);
            }
            for (let y = 0; y < h; y += 20) {
                g.moveTo(0, y);
                g.lineTo(w, y);
            }
            g.stroke();
            break;
    }
    g.restore();
}
function paintBackground(p, w, h) {
    const g = p.g, b = p.s.background;
    if (b.mode === 'original') {
        g.drawImage(images.get(p.s.layout.preset === '1' ? ASSETS.backgroundPanels : ASSETS.background), 0, 0, w, h);
    }
    else if (b.mode === 'solid') {
        g.fillStyle = b.c1;
        g.fillRect(0, 0, w, h);
    }
    else if (b.mode === 'gradient') {
        const a = b.angle * Math.PI / 180, len = (Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))) / 2;
        const fill = g.createLinearGradient(w / 2 - Math.cos(a) * len, h / 2 - Math.sin(a) * len, w / 2 + Math.cos(a) * len, h / 2 + Math.sin(a) * len);
        fill.addColorStop(0, b.c1);
        fill.addColorStop(0.55, b.c2);
        fill.addColorStop(1, b.c3);
        g.fillStyle = fill;
        g.fillRect(0, 0, w, h);
    }
    else if (b.mode === 'image') {
        g.fillStyle = b.c2;
        g.fillRect(0, 0, w, h);
        if (b.image) {
            const im = images.get(b.image);
            const scale = Math.max(w / im.width, h / im.height);
            g.drawImage(im, (w - im.width * scale) / 2, (h - im.height * scale) / 2, im.width * scale, im.height * scale);
            p.box(0, 0, w, h, '#000000', 0, b.dim / 100);
        }
    }
    else {
        paintPattern(g, b, w, h);
    }
    if (p.s.effects.vignette) {
        const edge = g.createRadialGradient(w / 2, h / 2, w * 0.35, w / 2, h / 2, h * 0.68);
        edge.addColorStop(0, 'rgba(0,0,0,0)');
        edge.addColorStop(1, `rgba(0,0,0,${p.s.effects.vignette / 100})`);
        g.fillStyle = edge;
        g.fillRect(0, 0, w, h);
    }
    if (p.s.layout.preset === '1' && b.mode !== 'original') {
        p.box(378.6, 466.2, 245.4, 361.8, p.s.colors.panel, 0, 0.4);
        p.box(0, 680.1, 379, 140, p.s.colors.band, 0, 0.45);
    }
}
/* Paints onto `canvas` at `width` pixels wide. Guides are only for the screen, never for downloads. */
function paint(canvas, s, width, guides = false) {
    const k = width / TRIM.w;
    canvas.width = Math.round(width);
    canvas.height = Math.round(TRIM.h * k);
    const g = canvas.getContext('2d');
    g.setTransform(k, 0, 0, k, 0, 0);
    hits = [];
    const p = new Painter(g, s);
    paintBackground(p, TRIM.w, TRIM.h);
    g.translate(-TRIM.x, -TRIM.y);
    if (!s.hidden.heading)
        p.sized('heading', () => header(p));
    originalLeaders(p);
    if (!s.hidden.calendar)
        p.sized('calendar', () => calendar(p));
    const rects = placements(s);
    const custom = s.layout.preset === 'custom';
    if (!custom) {
        if (!s.hidden.side)
            for (const i of [23, 24]) {
                const slot = ASSETS.slots[i];
                p.portrait(i, slot.cx, slot.cy);
                p.plate(i, slot.cx, i === 23 ? 546 : 637.4, 70);
            }
        if (!s.hidden.guests)
            officials(p);
    }
    if (s.layout.preset === '1')
        originalText(p);
    for (const id of Object.keys(BLOCKS)) {
        const picture = id === 'side' || id === 'guests';
        if (s.hidden[id] || (picture ? !custom : s.layout.preset === '1'))
            continue;
        const r = rects[id];
        g.save();
        g.translate(r.x, r.y);
        if (picture)
            BLOCKS[id].draw(p, r.w, r.h);
        else
            p.sized(id === 'programme' ? 'table' : id, () => BLOCKS[id].draw(p, r.w, r.h));
        g.restore();
    }
    s.extras.forEach((e, i) => {
        if (e.image) {
            const im = images.get(e.image), w = e.size * 4, h = w * im.height / im.width;
            g.drawImage(im, e.x, e.y, w, h);
            p.hit(e.x, e.y, w, h, 'extras', 'extra-' + i);
        }
        else {
            p.font(e.size, 700);
            e.text.split('\n').forEach((line, n) => p.text(line, e.x, e.y + e.size + n * e.size * 1.25, e.size, 700, e.color));
            const width = Math.max(10, ...e.text.split('\n').map(line => g.measureText(line).width));
            p.hit(e.x, e.y, width, e.size * 1.3 * e.text.split('\n').length, 'extras', 'extra-' + i);
        }
    });
    if (guides && custom) {
        for (const id of Object.keys(BLOCKS)) {
            if (s.hidden[id])
                continue;
            const r = rects[id];
            g.setLineDash([4, 3]);
            g.lineWidth = 0.9;
            g.strokeStyle = s.colors.title;
            g.strokeRect(r.x, r.y, r.w, r.h);
            g.setLineDash([]);
            g.fillStyle = s.colors.title;
            g.fillRect(r.x + r.w - 9, r.y + r.h - 9, 9, 9);
        }
    }
}
