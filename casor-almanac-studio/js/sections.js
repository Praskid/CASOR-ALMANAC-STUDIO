"use strict";
/* What is drawn on the almanac. Pictures and calendar stay put; text blocks fit any rectangle. */
function header(p) {
    const s = p.s, c = s.content;
    const swap = s.layout.header === 'swap';
    const img = (src, x, y, w, h) => p.g.drawImage(images.get(src), x, y, w, h);
    p.g.save();
    p.g.translate(swap ? 358 : 0, 0);
    img(s.logos.left || ASSETS.logoUnizik, 58, 41, 20, 20);
    p.text(c.org, 82, 59.5, 28, 800, s.colors.title, 100);
    img(s.logos.right || ASSETS.logoCasor, 184.6, 37.8, 25.7, 25.7);
    p.text(c.orgFull, 58, 69.5, 6.8, 700, s.colors.title, 190);
    p.text(c.motto, 57, 77.5, 5.1, 800, s.colors.text, 190);
    p.hit(55, 30, 190, 50, 'words', 'header');
    p.g.restore();
    p.g.save();
    p.g.translate(swap ? -315 : 0, 0);
    p.g.letterSpacing = '5.6px';
    p.text(c.seasonLead, 373, 51, 10.4, 600, s.colors.text, 130);
    p.g.letterSpacing = '0px';
    p.text(c.verse, 588, 51, 6.7, 700, s.colors.title, 75, 'right');
    p.text(c.seasonTitle, 588, 72.8, 21.8, 800, s.colors.title, 217, 'right');
    p.hit(370, 40, 220, 36, 'words', 'header');
    p.g.restore();
}
/* The exact positions used by the printed almanac. */
function originalLeaders(p) {
    const plateY = (i) => i < 5 ? 188.4 : i < 11 ? 277 : i < 17 ? 364 : i < 23 ? 454.8 : i === 23 ? 546 : 637.4;
    for (let i = 0; i < 23; i++) {
        const slot = ASSETS.slots[i];
        p.portrait(i, slot.cx, slot.cy);
        p.plate(i, slot.cx, plateY(i), i < 5 ? (i === 2 ? 94 : 84) : 70);
    }
}
function month(p, year, m, cx, top) {
    const colors = p.s.colors;
    p.text(p.s.content.months[m], cx, top + 8, 8, 600, colors.text, 90, 'center');
    const col = (i) => cx + (i - 3) * 9.35;
    p.s.content.weekdays.slice(0, 7).forEach((d, i) => p.text(d, col(i), top + 16.5, 3.4, 700, colors.text, 9, 'center'));
    const first = new Date(year, m, 1).getDay();
    const count = new Date(year, m + 1, 0).getDate();
    for (let d = 1; d <= count; d++) {
        const at = first + d - 1;
        p.text(String(d), col(at % 7), top + 24 + Math.floor(at / 7) * 7.1, 4, 700, colors.text, 9, 'center');
    }
    p.hit(cx - 36, top, 72, 62, 'calendar', 'calendar');
}
function calendar(p) {
    const s = p.s, [year, start] = s.content.calStart.split('-').map(Number), n = s.content.calMonths;
    p.box(500.4, 99.6, 100, 364, s.colors.panel, 8, 0.72);
    const cell = Math.min(67.6, 347 / n);
    for (let i = 0; i < n; i++) {
        const date = new Date(year, start - 1 + i, 1);
        month(p, date.getFullYear(), date.getMonth(), 550.4, 114.6 + i * cell);
    }
}
function ordinal(day) {
    if (day % 100 > 10 && day % 100 < 14)
        return 'TH';
    return ['TH', 'ST', 'ND', 'RD'][day % 10] || 'TH';
}
function dateCell(p, iso, left, width, align, y) {
    const [yr, m, d] = iso.split('-').map(Number);
    if (!d)
        return;
    const day = String(d), suffix = ordinal(d), rest = ` ${p.s.content.months[m - 1].slice(0, 3).toUpperCase()}. ${yr}`;
    p.font(3.4, 500);
    const a = p.g.measureText(day).width, c = p.g.measureText(rest).width;
    p.font(2.1, 500);
    const b = p.g.measureText(suffix).width;
    const total = a + b + c;
    /* Shrink the date rather than let it run into the next column. */
    if (total > width - 3) {
        const before = p.zoom;
        p.zoom *= (width - 3) / total;
        dateCell(p, iso, left, width, align, y);
        p.zoom = before;
        return;
    }
    let x = align === 'left' ? left + 1.5 : align === 'right' ? left + width - total - 1.5 : left + (width - total) / 2;
    p.text(day, x, y, 3.4, 500);
    x += a;
    p.text(suffix, x, y - 1.2, 2.1, 500);
    x += b;
    p.text(rest, x, y, 3.4, 500);
}
/* The programme table. All body writing shares one size, and long entries wrap. */
function table(p, rows, width, height) {
    const s = p.s, style = s.table;
    const total = style.widths.reduce((a, b) => a + b, 0);
    const widths = style.widths.map(w => w / total * width);
    const lefts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
    const anchor = (i) => style.align[i] === 'left' ? lefts[i] + 2.2 : style.align[i] === 'right' ? lefts[i] + widths[i] - 2.2 : lefts[i] + widths[i] / 2;
    const zoom = s.text.all / 100 * s.text.table / 100;
    const cells = (r) => [r.topic, r.minister, r.charge, r.moderator, r.incense];
    const headH = Math.max(8, 6 * zoom + 2);
    const room = height - headH - 2;
    p.zoom = 1;
    /* Find the largest size, up to the one asked for, at which every row fits. */
    let size = 3.3 * zoom, lines = [], weights = [], unit = 0;
    for (;;) {
        lines = rows.map(r => r.banner ? [] : cells(r).map((t, k) => {
            p.font(size, k ? 500 : 700);
            return p.g.measureText(t).width <= (widths[k + 1] - 3) * 1.06 ? [t] : p.wrap(t, widths[k + 1] - 3);
        }));
        weights = lines.map(row => Math.max(1, Math.max(1, ...row.map(c => c.length)) * 0.68));
        unit = Math.min(13 * Math.max(1, zoom), room / Math.max(1, weights.reduce((a, b) => a + b, 0)));
        const fits = size <= unit * 0.62 && lines.every((row, i) => row.every(c => c.length * size * 1.08 <= unit * weights[i]));
        if (fits || size < 1.6)
            break;
        size -= 0.1;
    }
    const headSize = Math.min(3.7 * zoom, headH * 0.65);
    p.box(0, 0, width, headH, s.colors.plate, 0, 0.9);
    s.content.columns.forEach((t, i) => p.text(t, anchor(i), headH / 2 + headSize * 0.36, headSize, 500, s.colors.text, widths[i] - 3, style.align[i]));
    p.hit(0, 0, width, headH, 'programme', 'columns');
    const divider = (i, y, h) => {
        if (style.dividers)
            p.box(lefts[i] - 0.45, y + h * 0.16, 0.9, h * 0.68, style.dividerColor);
    };
    for (let i = 1; i < 6; i++)
        divider(i, 0, headH);
    let y = headH + 2;
    rows.forEach((row, i) => {
        const h = unit * weights[i], mid = y + h / 2;
        const dateSize = Math.min(3.4 * zoom, unit * 0.62);
        p.box(0, y, width, h - 1.1, row.banner ? s.colors.band : s.colors.plate, 0, row.banner ? 0.85 : 0.4);
        p.zoom = dateSize / 3.4;
        dateCell(p, row.date, 0, widths[0], style.align[0], mid - 0.55 + dateSize * 0.36);
        p.zoom = 1;
        divider(1, y, h - 1.1);
        if (row.banner) {
            const inner = width - widths[0] - 8;
            const at = style.bannerAlign === 'left' ? widths[0] + 4 : style.bannerAlign === 'right' ? width - 4 : widths[0] + (width - widths[0]) / 2;
            const bannerSize = Math.min(3.6 * zoom, h * 0.62);
            p.g.letterSpacing = '2.1px';
            p.text(row.banner, at, mid - 0.55 + bannerSize * 0.36, bannerSize, 600, s.colors.text, inner, style.bannerAlign);
            p.g.letterSpacing = '0px';
        }
        else {
            for (let k = 2; k < 6; k++)
                divider(k, y, h - 1.1);
            lines[i].forEach((cell, k) => cell.forEach((line, n) => p.text(line, anchor(k + 1), mid - 0.55 + (n - (cell.length - 1) / 2) * size * 1.08 + size * 0.36, size, k ? 500 : 700, s.colors.text, widths[k + 1] - 3, style.align[k + 1])));
        }
        p.hit(0, y, width, h, 'programme', 'row-' + i);
        y += h;
    });
}
/* The six guests and advisers keep their printed places. */
function officials(p) {
    for (let k = 0; k < 6; k++) {
        const i = 25 + k, cx = 434 + (k % 3) * 74, top = 650 + Math.floor(k / 3) * 80;
        p.portrait(i, cx, top + 32);
        p.plate(i, cx, top + 63, 66);
    }
}
/* ---------- Text blocks. Each one draws from 0,0 into a space w wide and h high. ---------- */
/* Scales a fixed design into the space, using whichever version ends up largest. */
function fitDesign(p, w, h, versions) {
    const scaleOf = (v) => Math.min(w / v.w, h / v.h, 1.7);
    const best = versions.reduce((a, b) => scaleOf(b) > scaleOf(a) ? b : a);
    const k = scaleOf(best);
    p.g.save();
    p.g.translate((w - best.w * k) / 2, 0);
    p.g.scale(k, k);
    best.draw();
    p.g.restore();
}
function headBar(p, t, w, size = 5.4) {
    p.box(0, 0, w, size * 2, p.s.colors.plate, 0.5, 0.85);
    p.text(t, w / 2, size * 1.38, size, 500, p.s.colors.text, w - 4, 'center');
}
function programmeBlock(p, w, h) {
    const k = Math.max(0.3, Math.min(w / 267, h / 193, 1.3));
    p.g.save();
    p.g.scale(k, k);
    table(p, p.s.content.rows, w / k, h / k);
    p.g.restore();
}
function specialBlock(p, w, h) {
    const c = p.s.content, n = Math.max(c.special.length, 1);
    const cols = w > h && w > 140 ? 2 : 1;
    const rows = Math.ceil(n / cols);
    headBar(p, c.specialTitle, Math.min(w, 110));
    const pitch = Math.min(13, (h - 18) / rows);
    const size = Math.min(5.6, pitch * 0.66) * Math.min(1, p.zoom) * (p.zoom > 1 ? Math.min(p.zoom, pitch * 0.85 / Math.min(5.6, pitch * 0.66)) : 1) / p.zoom;
    c.special.forEach((item, i) => {
        const x = Math.floor(i / rows) * (w / cols), y = 20 + (i % rows) * pitch;
        p.dot(x + 3, y - size * 0.35);
        p.text(item, x + 8, y, size, 400, p.s.colors.text, w / cols - 10);
    });
    p.hit(0, 0, w, h, 'words', 'special');
}
function contactBlock(p, w, h) {
    const c = p.s.content, colors = p.s.colors;
    const days = () => {
        headBar(p, c.daysTitle, 96);
        c.days.slice(0, 3).forEach((d, i) => {
            const y = 21 + i * 17;
            p.dot(3, y - 1.7);
            p.text(d.day, 7, y, 5, 700, colors.text, 89);
            p.text(d.detail, 0, y + 7.2, 4.2, 500, colors.text, 98);
        });
        p.hit(0, 0, 98, 66, 'words', 'days');
    };
    const address = () => {
        headBar(p, c.addressTitle, 96);
        p.dot(3, 19);
        p.text(c.emailLabel, 7, 20.5, 5, 600, colors.title, 89);
        p.text(c.email, 0, 28.5, 4.4, 400, colors.text, 98);
        p.dot(3, 39);
        p.text(c.addressLabel, 7, 40.5, 5, 600, colors.title, 89);
        c.address.split('\n').slice(0, 3).forEach((l, i) => p.text(l, 0, 49 + i * 7, 4.4, 400, colors.text, 98));
        p.hit(0, 0, 98, 66, 'words', 'address');
    };
    const pair = (dx, dy) => () => { days(); p.g.save(); p.g.translate(dx, dy); address(); p.g.restore(); };
    fitDesign(p, w, h, [{ w: 98, h: 138, draw: pair(0, 73) }, { w: 208, h: 66, draw: pair(110, 0) }]);
}
function messageBlock(p, w, h) {
    const c = p.s.content, colors = p.s.colors;
    const head = Math.max(4.5, Math.min(7.6, w / 34));
    headBar(p, c.messageTitle, Math.min(w, head * 16), head);
    const top = head * 2 + 4, room = h - top - 22;
    const zoom = p.zoom;
    p.zoom = 1;
    let size = 7.2 * Math.max(1, zoom), body = [];
    do {
        size -= 0.1;
        p.font(size, 500);
        body = p.wrap(c.message, w);
    } while (body.length * size * 1.34 > room && size > 2);
    if (zoom < 1) {
        size *= zoom;
        p.font(size, 500);
        body = p.wrap(c.message, w);
    }
    body.forEach((l, i) => p.text(l, 0, top + size + i * size * 1.34, size, 500, colors.text, w));
    p.zoom = zoom;
    p.text(c.welcome, 0, h - 11, 5.6, 700, colors.text, w);
    c.icons.slice(0, 3).forEach((icon, i) => {
        p.g.strokeStyle = colors.text;
        p.g.lineWidth = 0.6;
        p.g.beginPath();
        p.g.arc(3 + i * 7, h - 3.5, 2.9, 0, 7);
        p.g.stroke();
        p.text(icon, 3 + i * 7, h - 2, 4, 700, colors.text, 5, 'center');
    });
    p.text(c.handle, 23, h - 2, 4.4, 500, colors.text, w - 25);
    p.hit(0, 0, w, h, 'words', 'message');
}
function accountBlock(p, w, h) {
    const c = p.s.content, colors = p.s.colors;
    const draw = (perColumn, width) => () => {
        headBar(p, c.accountTitle, width, 4.9);
        c.account.slice(0, 4).forEach((a, i) => {
            const x = Math.floor(i / perColumn) * 100, y = 23 + (i % perColumn) * 18;
            p.dot(x + 4, y - 1.7);
            p.text(a.label, x + 8.5, y, 5.3, 700, colors.title, 88);
            p.text(a.value, x + 2, y + (i === 2 ? 9.5 : 7), i === 2 ? 7.3 : 4.3, 400, colors.text, 95);
        });
        p.hit(0, 0, width, 10 + perColumn * 18, 'words', 'account');
    };
    fitDesign(p, w, h, [{ w: 97, h: 90, draw: draw(4, 96) }, { w: 198, h: 54, draw: draw(2, 196) }]);
}
/* The two pictures beside the table, and the six guests, as blocks for the custom arrangement. */
function pictureBlock(p, w, h, people, shapes) {
    const cellW = 74, cellH = 81;
    const scaleOf = (s) => Math.min(w / (s[0] * cellW), h / (s[1] * cellH), 1.6);
    const [cols, rows] = shapes.reduce((a, b) => scaleOf(b) > scaleOf(a) ? b : a);
    const k = scaleOf([cols, rows]);
    p.g.save();
    p.g.translate((w - cols * cellW * k) / 2, 0);
    p.g.scale(k, k);
    people.forEach((i, n) => {
        const cx = cellW / 2 + (n % cols) * cellW, top = Math.floor(n / cols) * cellH;
        p.portrait(i, cx, top + 33);
        p.plate(i, cx, top + 65, 68);
    });
    p.g.restore();
}
const BLOCKS = {
    programme: { name: 'Programme table', draw: programmeBlock },
    special: { name: 'Special programmes', draw: specialBlock },
    contact: { name: 'Service days and address', draw: contactBlock },
    message: { name: 'Pastor’s desk', draw: messageBlock },
    account: { name: 'Account details', draw: accountBlock },
    side: { name: 'Two side pictures', draw: (p, w, h) => pictureBlock(p, w, h, [23, 24], [[1, 2], [2, 1]]) },
    guests: { name: 'Six guest pictures', draw: (p, w, h) => pictureBlock(p, w, h, [25, 26, 27, 28, 29, 30], [[3, 2], [6, 1], [2, 3]]) },
};
/* ---------- The printed design, kept exactly as arrangement 1. ---------- */
function originalText(p) {
    const s = p.s, c = s.content;
    const show = (id, draw) => { if (!s.hidden[id])
        p.sized(id === 'programme' ? 'table' : id, draw); };
    show('programme', () => { p.g.save(); p.g.translate(119.1, 473.5); table(p, c.rows, 266.5, 193); p.g.restore(); });
    const head = (t, x, y, w) => {
        p.box(x, y, w, 11, s.colors.plate, 0.5, 0.8);
        p.text(t, x + w / 2, y + 7.8, 5.4, 500, s.colors.text, w - 6, 'center');
    };
    show('special', () => {
        head(c.specialTitle, 403, 492, 83);
        const gap = Math.min(11, 118 / Math.max(c.special.length, 1));
        c.special.forEach((item, i) => {
            const y = 517 + i * gap;
            p.dot(408, y - 1.6);
            p.text(item, 413, y, 4.5, 400, s.colors.text, 80);
        });
        p.hit(400, 490, 90, 145, 'words', 'special');
    });
    show('contact', () => {
        head(c.daysTitle, 497, 500, 70);
        c.days.slice(0, 3).forEach((d, i) => {
            const at = 520 + i * 17.5;
            p.dot(502, at - 1.7);
            p.text(d.day, 505.5, at, 5, 700, s.colors.text, 85);
            p.text(d.detail, 500, at + 7.2, 4, 500, s.colors.text, 96);
        });
        p.hit(497, 498, 98, 68, 'words', 'days');
        head(c.addressTitle, 500, 575.5, 68);
        p.dot(502, 593.5);
        p.text(c.emailLabel, 505.5, 595, 5, 600, s.colors.title, 85);
        p.text(c.email, 500, 603, 4.2, 400, s.colors.text, 96);
        p.dot(502, 614.5);
        p.text(c.addressLabel, 505.5, 616, 5, 600, s.colors.title, 85);
        c.address.split('\n').slice(0, 3).forEach((l, i) => p.text(l, 500, 624 + i * 7, 4.2, 400, s.colors.text, 96));
        p.hit(497, 574, 98, 62, 'words', 'address');
    });
    show('message', () => {
        p.box(39.4, 682, 111, 15.6, s.colors.plate, 0.5, 0.8);
        p.text(c.messageTitle, 95, 693, 7.2, 700, s.colors.text, 104, 'center');
        const zoom = p.zoom;
        p.zoom = 1;
        let size = 5.5 * Math.max(1, zoom), lines = [];
        do {
            size -= 0.1;
            p.font(size, 500);
            lines = p.wrap(c.message, 244);
        } while (lines.length * size * 1.33 > 83 && size > 2);
        if (zoom < 1) {
            size *= zoom;
            p.font(size, 500);
            lines = p.wrap(c.message, 244);
        }
        lines.forEach((l, i) => p.text(l, 39, 711 + i * size * 1.33, size, 500, s.colors.text, 244));
        p.zoom = zoom;
        p.text(c.welcome, 39, 799.5, 5.4, 700, s.colors.text, 244);
        c.icons.slice(0, 3).forEach((icon, i) => {
            p.g.strokeStyle = s.colors.text;
            p.g.lineWidth = 0.6;
            p.g.beginPath();
            p.g.arc(42 + i * 7, 807.5, 2.9, 0, 7);
            p.g.stroke();
            p.text(icon, 42 + i * 7, 809, 4, 700, s.colors.text, 5, 'center');
        });
        p.text(c.handle, 62, 809, 4.4, 500, s.colors.text, 150);
        p.hit(39, 682, 245, 130, 'words', 'message');
    });
    show('account', () => {
        p.box(287.6, 706, 86, 15.6, s.colors.plate, 0.5, 0.8);
        p.text(c.accountTitle, 330.6, 716, 4.9, 700, s.colors.text, 80, 'center');
        c.account.slice(0, 4).forEach((a, i) => {
            const y = [733, 750, 767, 787][i];
            p.dot(292.5, y - 1.7);
            p.text(a.label, 297, y, 5.3, 700, s.colors.title, 85);
            p.text(a.value, 290, y + (i === 2 ? 10 : 7), i === 2 ? 7.3 : 4.2, 400, s.colors.text, 95);
        });
        p.hit(287, 704, 95, 93, 'words', 'account');
    });
}
