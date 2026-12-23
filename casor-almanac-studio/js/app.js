"use strict";
/* The editing interface. */
let state = defaultState();
let tab = 'photos';
let selected = 0;
const SHAPES = [["circle", "Circle"], ["square", "Square"], ["rounded", "Rounded square"], ["portrait", "Tall rectangle"], ["imported", "My imported frame"]];
let frameRequested = false;
let saveTimer = 0;
const $ = (id) => document.getElementById(id);
const panel = $('panel');
const preview = $('preview');
function say(message) { $('status').textContent = message; }
function refresh() {
    if (!frameRequested) {
        frameRequested = true;
        requestAnimationFrame(() => {
            frameRequested = false;
            const box = preview.parentElement, pad = parseFloat(getComputedStyle(box).paddingLeft) * 2;
            const css = (box.clientWidth - pad) * Number($('zoom').value) / 100;
            preview.style.width = css + 'px';
            preview.style.touchAction = state.layout.preset === 'custom' && tab === 'arrange' ? 'none' : 'auto';
            paint(preview, state, Math.min(css * (window.devicePixelRatio || 1), 2600), tab === 'arrange');
        });
    }
}
function changed() {
    refresh();
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
        saveProject(state).then(() => say('Saved on this device'))
            .catch(() => say('Could not save here. Use “Save project file” to keep your work.'));
    }, 500);
}
/* ---------- small form builders ---------- */
function el(tag, parent, text = '', cls = '') {
    const node = document.createElement(tag);
    if (text)
        node.textContent = text;
    if (cls)
        node.className = cls;
    parent.appendChild(node);
    return node;
}
function field(parent, label, value, set, type = 'text') {
    const wrap = el('label', parent, label, 'field');
    const input = type === 'area' ? el('textarea', wrap) : el('input', wrap);
    if (input instanceof HTMLInputElement)
        input.type = type;
    else
        input.rows = 5;
    input.value = value;
    input.addEventListener('input', () => { set(input.value); changed(); });
    return input;
}
function slider(parent, label, value, min, max, step, set) {
    field(parent, label, '', v => set(Number(v)), 'range');
    const input = parent.lastElementChild.querySelector('input');
    input.min = String(min);
    input.max = String(max);
    input.step = String(step);
    input.value = String(value);
}
function select(parent, label, value, options, set) {
    const wrap = el('label', parent, label, 'field');
    const input = el('select', wrap);
    options.forEach(([v, t]) => { el('option', input, t).value = v; });
    input.value = value;
    input.addEventListener('change', () => { set(input.value); changed(); });
}
function button(parent, label, run, cls = '') {
    const b = el('button', parent, label, cls);
    b.type = 'button';
    b.addEventListener('click', run);
    return b;
}
function group(id, title) {
    const d = el('details', panel);
    d.id = 'g-' + id;
    el('summary', d, title);
    return d;
}
/* Reads a chosen file and shrinks it so that saving stays fast. */
async function readPicture(file, max) {
    const url = URL.createObjectURL(file);
    try {
        const im = await loadImage(url);
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const [c, g] = makeCanvas(Math.round(im.width * k), Math.round(im.height * k));
        g.drawImage(im, 0, 0, c.width, c.height);
        const out = c.toDataURL(file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', 0.92);
        await loadImage(out);
        return out;
    }
    finally {
        images.delete(url);
        URL.revokeObjectURL(url);
    }
}
function filePicker(parent, label, accept, run) {
    const wrap = el('label', parent, label, 'upload');
    const input = el('input', wrap);
    input.type = 'file';
    input.accept = accept;
    input.addEventListener('change', () => {
        const f = input.files && input.files[0];
        if (f)
            run(f).catch(e => say(e.message));
        input.value = '';
    });
}
/* ---------- tabs ---------- */
const tabs = {
    photos() {
        const c = state.content, ph = state.photos[selected];
        select(panel, 'Whose picture', String(selected), c.people.map((p, i) => [String(i), p.name]), v => { selected = Number(v); show('photos'); });
        filePicker(panel, 'Choose a new picture', 'image/*', async (f) => {
            const index = selected;
            const src = await readPicture(f, 900);
            state.photos[index] = { ...defaultPhoto(), src, shape: state.photos[index].shape };
            show('photos');
            changed();
        });
        select(panel, 'Frame for this person', ph.shape, [['', 'Same as everyone'], ...SHAPES], v => ph.shape = v);
        slider(panel, 'Size', ph.zoom, 1, 3, 0.01, v => ph.zoom = v);
        slider(panel, 'Move left or right', ph.x, -150, 150, 1, v => ph.x = v);
        slider(panel, 'Move up or down', ph.y, -150, 150, 1, v => ph.y = v);
        slider(panel, 'Brightness', ph.bright, 60, 150, 1, v => ph.bright = v);
        slider(panel, 'Contrast', ph.contrast, 60, 150, 1, v => ph.contrast = v);
        slider(panel, 'Remove plain backdrop (new pictures)', ph.cutout, 0, 80, 1, v => ph.cutout = v);
        button(panel, 'Put back the original picture', () => { state.photos[selected] = defaultPhoto(); show('photos'); changed(); });
        el('p', panel, 'Tip: tap any face on the almanac to select it. A head and shoulders photo on a plain wall blends best.', 'hint');
    },
    words() {
        const c = state.content;
        const plain = (parent, key, label, type = 'text') => field(parent, label, c[key], v => c[key] = v, type);
        const h = group('header', 'Heading');
        ([['org', 'Short name'], ['orgFull', 'Full name'], ['motto', 'Motto'], ['seasonLead', 'Season line'], ['seasonTitle', 'Season title'], ['verse', 'Bible verse']]).forEach(([k, l]) => plain(h, k, l));
        const m = group('message', 'Pastor’s desk');
        plain(m, 'messageTitle', 'Heading');
        plain(m, 'message', 'Message', 'area');
        plain(m, 'welcome', 'Closing line');
        plain(m, 'handle', 'Social handle');
        const sp = group('special', 'Special programmes');
        plain(sp, 'specialTitle', 'Heading');
        field(sp, 'One programme per line', state.content.special.join('\n'), v => state.content.special = v.split('\n').filter(x => x.trim()), 'area');
        const d = group('days', 'Days of service');
        plain(d, 'daysTitle', 'Heading');
        state.content.days.forEach((x, i) => { field(d, `Day ${i + 1}`, x.day, v => x.day = v); field(d, 'Service and time', x.detail, v => x.detail = v); });
        const a = group('address', 'Address');
        plain(a, 'addressTitle', 'Heading');
        plain(a, 'emailLabel', 'Email label');
        plain(a, 'email', 'Email');
        plain(a, 'addressLabel', 'Address label');
        plain(a, 'address', 'Address', 'area');
        const ac = group('account', 'Account details');
        plain(ac, 'accountTitle', 'Heading');
        state.content.account.forEach(x => { field(ac, 'Label', x.label, v => x.label = v); field(ac, x.label, x.value, v => x.value = v); });
        el('h2', panel, 'Names and offices');
        state.content.people.forEach((p, i) => {
            const g = group('person-' + i, p.name);
            field(g, 'Name', p.name, v => p.name = v);
            field(g, 'Office and phone', p.role, v => p.role = v);
        });
    },
    programme() {
        const rows = state.content.rows;
        const head = group('columns', 'Column headings');
        state.content.columns.forEach((t, i) => field(head, `Column ${i + 1}`, t, v => state.content.columns[i] = v));
        rows.forEach((row, i) => {
            const g = group('row-' + i, `${row.date || 'No date'}: ${row.banner || row.topic || 'New row'}`);
            field(g, 'Date', row.date, v => row.date = v, 'date');
            field(g, 'Full-width title (leave empty for a normal row)', row.banner, v => row.banner = v);
            field(g, 'Topic', row.topic, v => row.topic = v);
            field(g, 'Minister', row.minister, v => row.minister = v);
            field(g, 'Charge', row.charge, v => row.charge = v);
            field(g, 'Moderator', row.moderator, v => row.moderator = v);
            field(g, 'Incense of worship', row.incense, v => row.incense = v);
            button(g, 'Remove this row', () => { rows.splice(i, 1); show('programme'); changed(); }, 'danger');
        });
        button(panel, 'Add a row', () => {
            rows.push({ date: '', banner: '', topic: '', minister: '', charge: '', moderator: '', incense: '' });
            show('programme', 'row-' + (rows.length - 1));
            changed();
        });
        button(panel, 'Sort rows by date', () => { rows.sort((a, b) => a.date.localeCompare(b.date)); show('programme'); changed(); });
    },
    calendar() {
        const c = state.content;
        field(panel, 'First month', c.calStart, v => { if (/^\d{4}-\d{2}$/.test(v))
            c.calStart = v; }, 'month');
        select(panel, 'How many months', String(c.calMonths), [3, 4, 5, 6].map(n => [String(n), String(n)]), v => c.calMonths = Number(v));
        el('p', panel, 'The days of each month are worked out for you.', 'hint');
    },
    colours() {
        el('h2', panel, 'Ready-made colour sets');
        const sets = el('div', panel, '', 'swatches');
        Object.entries(PALETTES).forEach(([name, set]) => {
            const b = button(sets, name, () => {
                state.colors = { ...set.colors };
                Object.assign(state.background, set.bg);
                show('colours');
                changed();
            });
            b.style.setProperty('--a', set.bg.c1);
            b.style.setProperty('--b', set.colors.title);
        });
        el('h2', panel, 'Fine-tune');
        const names = [['title', 'Titles'], ['text', 'Writing'], ['plate', 'Name plates and headings'], ['panel', 'Side panels'], ['band', 'Table bands'], ['bullet', 'Bullet points']];
        names.forEach(([k, l]) => field(panel, l, state.colors[k], v => state.colors[k] = v, 'color'));
        field(panel, 'Picture frames', state.colors.frame || '#c59a52', v => state.colors.frame = v, 'color');
        button(panel, 'Use the original gold frames', () => { state.colors.frame = ''; show('colours'); changed(); });
    },
    background() {
        const b = state.background;
        select(panel, 'Background style', b.mode, [['original', 'Original artwork'], ['gradient', 'Gradient'], ['solid', 'One colour'], ['image', 'My own picture']], v => { b.mode = v; show('background'); });
        if (b.mode === 'solid')
            field(panel, 'Colour', b.c1, v => b.c1 = v, 'color');
        if (b.mode === 'gradient') {
            field(panel, 'First colour', b.c1, v => b.c1 = v, 'color');
            field(panel, 'Middle colour', b.c2, v => b.c2 = v, 'color');
            field(panel, 'Last colour', b.c3, v => b.c3 = v, 'color');
            slider(panel, 'Direction', b.angle, 0, 360, 1, v => b.angle = v);
        }
        if (b.mode === 'image') {
            filePicker(panel, 'Choose a background picture', 'image/*', async (f) => {
                b.image = await readPicture(f, 2000);
                changed();
            });
            slider(panel, 'Darken so writing stays readable', b.dim, 0, 85, 1, v => b.dim = v);
        }
    },
    frames() {
        const f = state.frame;
        select(panel, 'Frame shape for everyone', f.shape, SHAPES, v => { f.shape = v; show('frames'); });
        filePicker(panel, 'Import your own frame', 'image/png,image/webp,image/jpeg', async (file) => {
            const src = await readPicture(file, 800);
            analyseFrame(src);
            f.image = src;
            f.shape = 'imported';
            show('frames');
            changed();
            say('Frame added');
        });
        slider(panel, 'Frame size (%)', f.size, 80, 104, 1, v => f.size = v);
        field(panel, 'Frame colour (circle, square and tall)', state.colors.frame || '#c59a52', v => state.colors.frame = v, 'color');
        button(panel, 'Use the original gold', () => { state.colors.frame = ''; show('frames'); changed(); });
        button(panel, 'Reset every frame', () => { state.frame = defaultState().frame; state.photos.forEach(p => p.shape = ''); show('frames'); changed(); });
        el('p', panel, 'An imported frame works best as a PNG with a transparent centre. A frame with a plain solid centre also works.', 'hint');
    },
    arrange() {
        const l = state.layout;
        el('p', panel, 'The paper size, every picture and the calendar stay where they are.', 'hint');
        const list = el('div', panel, '', 'presets');
        const choose = (id) => { l.preset = id; show('arrange'); changed(); };
        Object.entries(PRESETS).forEach(([id, preset]) => {
            button(list, `${id}. ${preset.name}`, () => choose(id)).setAttribute('aria-pressed', String(l.preset === id));
        });
        button(list, 'Custom', () => {
            if (l.preset !== 'custom') {
                const from = placements(state);
                l.custom = JSON.parse(JSON.stringify(from));
            }
            choose('custom');
        }).setAttribute('aria-pressed', String(l.preset === 'custom'));
        select(panel, 'Heading', l.header, [['standard', 'CASOR on the left'], ['swap', 'CASOR on the right']], v => l.header = v);
        if (l.preset !== 'custom') {
            if (l.preset === '1')
                return;
            select(panel, 'Column widths', String(l.uniform), [['false', 'Fitted to the content'], ['true', 'Uniform (equal widths)']], v => l.uniform = v === 'true');
            slider(panel, 'Space between blocks', l.gap, 0, 12, 1, v => l.gap = v);
            return;
        }
        el('p', panel, 'Drag a block on the almanac to move it. Drag its bottom right corner to resize it. You can also type exact values below.', 'hint');
        Object.keys(BLOCKS).forEach(id => {
            const g = group('block-' + id, BLOCKS[id].name);
            [['x', 'From the left'], ['y', 'From the top'], ['w', 'Width'], ['h', 'Height']].forEach(([key, label]) => {
                const input = field(g, label, String(Math.round(l.custom[id][key])), v => {
                    const next = { ...l.custom[id], [key]: Number(v) };
                    if (allowed(next)) {
                        l.custom[id] = next;
                        say(overlapNote());
                    }
                    else
                        say('That would leave the paper or cover a picture or the calendar.');
                }, 'number');
                input.addEventListener('change', () => { input.value = String(Math.round(l.custom[id][key])); });
            });
        });
        button(panel, 'Line up to a neat grid', () => {
            Object.keys(BLOCKS).forEach(id => {
                const r = l.custom[id], snap = (v) => Math.round(v / 6) * 6;
                const next = { x: snap(r.x), y: snap(r.y), w: snap(r.w), h: snap(r.h) };
                if (allowed(next))
                    l.custom[id] = next;
            });
            show('arrange');
            changed();
        });
    },
};
function show(name, open) {
    const keep = tab === name ? panel.scrollTop : 0;
    const opened = new Set(Array.from(panel.querySelectorAll('details[open]')).map(d => d.id));
    tab = name;
    refresh();
    panel.innerHTML = '';
    tabs[name]();
    opened.forEach(id => { const d = $(id); if (d)
        d.open = true; });
    panel.scrollTop = keep;
    document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === name)));
    if (open) {
        const d = $('g-' + open);
        if (d) {
            d.open = true;
            d.scrollIntoView({ block: 'nearest' });
        }
    }
}
preview.addEventListener('click', e => {
    if (tab === 'arrange' && state.layout.preset === 'custom')
        return;
    const r = preview.getBoundingClientRect();
    const x = (e.clientX - r.left) * preview.width / r.width, y = (e.clientY - r.top) * preview.height / r.height;
    const found = [...hits].reverse().find(h => x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (!found)
        return;
    if (found.tab === 'photos') {
        selected = Number(found.id);
        show('photos');
    }
    else
        show(found.tab, found.id);
});
/* Moving and resizing blocks in the custom arrangement. */
let drag = null;
function overlapNote() {
    const ids = Object.keys(BLOCKS), r = state.layout.custom;
    const clash = ids.some((a, i) => ids.slice(i + 1).some(b => overlaps(r[a], r[b])));
    return clash ? 'Two blocks overlap. Move or shrink one.' : '';
}
function paperPoint(e) {
    const b = preview.getBoundingClientRect();
    return [TRIM.x + (e.clientX - b.left) / b.width * TRIM.w, TRIM.y + (e.clientY - b.top) / b.height * TRIM.h];
}
preview.addEventListener('pointerdown', e => {
    if (tab !== 'arrange' || state.layout.preset !== 'custom')
        return;
    const [x, y] = paperPoint(e);
    const inside = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const id = Object.keys(BLOCKS).reverse().find(k => inside(state.layout.custom[k]));
    if (!id)
        return;
    const r = state.layout.custom[id];
    drag = { id, resize: x > r.x + r.w - 20 && y > r.y + r.h - 20, x, y, start: { ...r } };
    preview.setPointerCapture(e.pointerId);
});
preview.addEventListener('pointermove', e => {
    if (!drag)
        return;
    const [x, y] = paperPoint(e), dx = x - drag.x, dy = y - drag.y, s = drag.start;
    const now = state.layout.custom[drag.id];
    /* Try both directions together, then one at a time, so a block slides along a picture. */
    const tries = drag.resize
        ? [{ ...now, w: s.w + dx, h: s.h + dy }, { ...now, w: s.w + dx }, { ...now, h: s.h + dy }]
        : [{ ...now, x: s.x + dx, y: s.y + dy }, { ...now, x: s.x + dx }, { ...now, y: s.y + dy }];
    const next = tries.find(allowed);
    if (next) {
        state.layout.custom[drag.id] = next;
        refresh();
    }
});
const endDrag = () => { if (drag) {
    drag = null;
    say(overlapNote());
    show('arrange');
    changed();
} };
preview.addEventListener('pointerup', endDrag);
preview.addEventListener('pointercancel', endDrag);
document.querySelectorAll('nav button').forEach(b => b.addEventListener('click', () => show(b.dataset.tab)));
$('zoom').addEventListener('input', refresh);
window.addEventListener('resize', refresh);
const fail = (e) => say('Download failed: ' + e.message);
$('png').addEventListener('click', () => { say('Preparing picture…'); exportPng(state, 2600).then(() => say('Picture downloaded')).catch(fail); });
$('pdf').addEventListener('click', () => { say('Preparing PDF…'); exportPdf(state).then(() => say('PDF downloaded')).catch(fail); });
$('save').addEventListener('click', () => download(new Blob([JSON.stringify(state)], { type: 'application/json' }), 'casor-almanac-project.json'));
$('open').addEventListener('change', async (e) => {
    const input = e.target;
    try {
        const next = normalise(JSON.parse(await input.files[0].text()));
        await preload(next);
        state = next;
        selected = 0;
        show(tab);
        changed();
    }
    catch (err) {
        say('Could not open that file: ' + err.message);
    }
    input.value = '';
});
$('reset').addEventListener('click', () => {
    if (confirm('Remove all your changes and go back to the original almanac?')) {
        state = defaultState();
        selected = 0;
        show(tab);
        changed();
    }
});
async function start() {
    try {
        const saved = await loadProject();
        if (saved)
            state = normalise(saved);
    }
    catch {
        say('Saved work could not be read on this device.');
    }
    await Promise.all([300, 400, 500, 600, 700, 800].map(w => document.fonts.load(`${w} 12px Almanac`)));
    await preload(state);
    show('photos');
    refresh();
}
start().catch(e => say('The almanac could not load: ' + e.message));
