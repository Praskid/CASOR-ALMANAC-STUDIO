"use strict";
/* Ten arrangements and a custom one, all on the same paper size. */
const PAGE_W = 641.52, PAGE_H = 844.02;
const TRIM = { x: 8.3, y: 8.4, w: 625, h: 827.6 };
/* The two spaces left free by the pictures and calendar. */
const UPPER = { x: 120, y: 473, w: 502, h: 172 };
const LOWER = { x: 36, y: 657, w: 348, h: 169 };
/* Custom blocks may not cover these: the top pictures and calendar, the two side pictures, and the guests. */
const FIXED = [
    { x: 0, y: 0, w: PAGE_W, h: 470 },
    { x: 0, y: 470, w: 116, h: 182 },
    { x: 390, y: 649, w: 252, h: 195 },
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
};
function originalRects() {
    return {
        programme: { x: 119, y: 473, w: 267, h: 193 },
        special: { x: 398, y: 490, w: 92, h: 146 },
        contact: { x: 496, y: 498, w: 100, h: 138 },
        message: { x: 37, y: 680, w: 244, h: 134 },
        account: { x: 287, y: 704, w: 98, h: 96 },
    };
}
/* Where every block goes for the chosen arrangement. */
function placements(s) {
    if (s.layout.preset === 'custom')
        return s.layout.custom;
    if (s.layout.preset === '1')
        return originalRects();
    const preset = PRESETS[s.layout.preset], out = originalRects(), gap = s.layout.gap + 4;
    [[preset.upper, UPPER], [preset.lower, LOWER]].forEach(([columns, zone]) => {
        const parts = columns.map(c => { const [id, share] = c.split(':'); return { id: id, share: s.layout.uniform ? 1 : Number(share) }; });
        const total = parts.reduce((sum, p) => sum + p.share, 0);
        const room = zone.w - gap * (parts.length - 1);
        let x = zone.x;
        for (const part of parts) {
            const w = room * part.share / total;
            out[part.id] = { x, y: zone.y, w, h: zone.h };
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
function paintBackground(p, w, h) {
    const g = p.g, b = p.s.background;
    if (b.mode === 'original') {
        g.drawImage(images.get(p.s.layout.preset === '1' ? ASSETS.backgroundPanels : ASSETS.background), 0, 0, w, h);
        return;
    }
    if (b.mode === 'solid') {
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
    else {
        g.fillStyle = b.c2;
        g.fillRect(0, 0, w, h);
        if (b.image) {
            const im = images.get(b.image);
            const scale = Math.max(w / im.width, h / im.height);
            g.drawImage(im, (w - im.width * scale) / 2, (h - im.height * scale) / 2, im.width * scale, im.height * scale);
            p.box(0, 0, w, h, '#000000', 0, b.dim / 100);
        }
    }
    if (p.s.layout.preset === '1') {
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
    header(p);
    originalLeaders(p);
    calendar(p);
    officials(p);
    const rects = placements(s);
    if (s.layout.preset === '1')
        originalText(p);
    else
        for (const id of Object.keys(BLOCKS)) {
            const r = rects[id];
            g.save();
            g.translate(r.x, r.y);
            BLOCKS[id].draw(p, r.w, r.h);
            g.restore();
        }
    if (guides && s.layout.preset === 'custom') {
        for (const id of Object.keys(BLOCKS)) {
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
