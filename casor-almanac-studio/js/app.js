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
function animate(node, name) {
    node.classList.remove(name);
    void node.offsetWidth;
    node.classList.add(name);
}
function say(message) { $('status').textContent = message; animate($('status'), 'pop'); }
/* A ripple that spreads from where a button was pressed. */
document.addEventListener('pointerdown', e => {
    const target = e.target.closest('button, .button, .upload');
    if (!target || target.disabled)
        return;
    const box = target.getBoundingClientRect(), ink = document.createElement('i');
    ink.className = 'ripple';
    ink.style.left = e.clientX - box.left + 'px';
    ink.style.top = e.clientY - box.top + 'px';
    target.appendChild(ink);
    window.setTimeout(() => ink.remove(), 600);
});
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
function check(parent, label, value, set) {
    const wrap = el('label', parent, '', 'check');
    const input = el('input', wrap);
    input.type = 'checkbox';
    input.checked = value;
    el('span', wrap, label);
    input.addEventListener('change', () => { set(input.checked); changed(); });
}
/* Smaller and larger buttons that change a section's writing by the same amount everywhere. */
function sizeControl(parent, key, label) {
    const row = el('div', parent, '', 'sizer');
    el('span', row, label);
    const value = el('output', row);
    const update = () => { value.textContent = state.text[key] + '%'; };
    const step = (by) => { state.text[key] = Math.min(140, Math.max(60, state.text[key] + by)); update(); changed(); };
    button(row, 'A−', () => step(-5)).setAttribute('aria-label', `${label}: smaller`);
    button(row, 'A+', () => step(5)).setAttribute('aria-label', `${label}: larger`);
    update();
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
            state.photos[index] = { ...defaultPhoto(), src, shape: state.photos[index].shape, scale: state.photos[index].scale };
            show('photos');
            changed();
        });
        select(panel, 'Frame for this person', ph.shape, [['', 'Same as everyone'], ...SHAPES], v => ph.shape = v);
        slider(panel, 'Frame size of this person (%)', ph.scale, 60, 125, 1, v => ph.scale = v);
        el('h2', panel, 'Frame size by group');
        [['top', 'Top five'], ['rows', 'Middle rows'], ['side', 'Two side pictures'], ['guests', 'Six guests']]
            .forEach(([k, l]) => slider(panel, `${l} (%)`, state.sizes[k], 60, 120, 1, v => state.sizes[k] = v));
        el('h2', panel, 'This picture');
        slider(panel, 'Zoom inside the frame', ph.zoom, 1, 3, 0.01, v => ph.zoom = v);
        slider(panel, 'Move left or right', ph.x, -150, 150, 1, v => ph.x = v);
        slider(panel, 'Move up or down', ph.y, -150, 150, 1, v => ph.y = v);
        slider(panel, 'Brightness', ph.bright, 60, 150, 1, v => ph.bright = v);
        slider(panel, 'Contrast', ph.contrast, 60, 150, 1, v => ph.contrast = v);
        slider(panel, 'Remove plain backdrop (new pictures)', ph.cutout, 0, 80, 1, v => ph.cutout = v);
        button(panel, 'Put back the original picture', () => { state.photos[selected] = defaultPhoto(); show('photos'); changed(); });
        el('p', panel, 'Tip: tap any face on the almanac to select it. A head and shoulders photo on a plain wall blends best.', 'hint');
    },
    words() {
        sizeControl(panel, 'all', 'All writing');
        select(panel, 'Lettering style', state.font, [['Almanac', 'Poppins (original)'], ['Georgia', 'Georgia'], ['"Trebuchet MS"', 'Trebuchet'], ['"Times New Roman"', 'Times New Roman']], v => state.font = v);
        const sizes = group('sizes', 'Writing size by section');
        [['heading', 'Heading'], ['names', 'Name plates'], ['table', 'Table'], ['calendar', 'Calendar'], ['special', 'Special programmes'], ['contact', 'Days and address'], ['message', 'Pastor’s desk'], ['account', 'Account']]
            .forEach(([k, l]) => sizeControl(sizes, k, l));
        const shown = group('shown', 'Show or hide sections');
        [['heading', 'Heading'], ['calendar', 'Calendar'], ['side', 'Two side pictures'], ['guests', 'Six guests'], ['programme', 'Table'], ['special', 'Special programmes'], ['contact', 'Days and address'], ['message', 'Pastor’s desk'], ['account', 'Account']]
            .forEach(([k, l]) => check(shown, l, !state.hidden[k], v => state.hidden[k] = !v));
        const names = group('calendar-words', 'Month names, weekdays and icons');
        field(names, 'Months, one per line', state.content.months.join('\n'), v => { const list = v.split('\n'); if (list.length === 12)
            state.content.months = list; }, 'area');
        field(names, 'Weekdays, separated by commas', state.content.weekdays.join(', '), v => { const list = v.split(',').map(x => x.trim()); if (list.length === 7)
            state.content.weekdays = list; });
        state.content.icons.forEach((icon, i) => field(names, `Social icon ${i + 1}`, icon, v => state.content.icons[i] = v));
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
        const rows = state.content.rows, style = state.table;
        sizeControl(panel, 'table', 'Writing size in the table');
        const look = group('align', 'Alignment and column widths');
        const sides = [['left', 'Left'], ['center', 'Centre'], ['right', 'Right']];
        button(look, 'All left', () => setAll('left'));
        button(look, 'All centre', () => setAll('center'));
        button(look, 'All right', () => setAll('right'));
        function setAll(a) { style.align = style.align.map(() => a); style.bannerAlign = a; show('programme'); changed(); }
        state.content.columns.forEach((title, i) => {
            select(look, `${title}: alignment`, style.align[i], sides, v => style.align[i] = v);
            slider(look, `${title}: width`, style.widths[i], 20, 90, 0.5, v => style.widths[i] = v);
        });
        select(look, 'Full-width titles', style.bannerAlign, sides, v => style.bannerAlign = v);
        check(look, 'Lines between columns', style.dividers, v => style.dividers = v);
        field(look, 'Line colour', style.dividerColor, v => style.dividerColor = v, 'color');
        button(look, 'Reset the table style', () => { state.table = defaultState().table; show('programme'); changed(); });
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
                Object.assign(state.background, set.bg, { c4: set.colors.bullet });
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
    effects() {
        const fx = state.effects;
        slider(panel, 'Shadow under picture frames', fx.shadow, 0, 100, 1, v => fx.shadow = v);
        slider(panel, 'Glow around picture frames', fx.glow, 0, 100, 1, v => fx.glow = v);
        slider(panel, 'Shadow behind writing', fx.textShadow, 0, 100, 1, v => fx.textShadow = v);
        slider(panel, 'Darkened page edges', fx.vignette, 0, 80, 1, v => fx.vignette = v);
        button(panel, 'Remove all effects', () => { state.effects = defaultState().effects; show('effects'); changed(); });
    },
    extras() {
        el('h2', panel, 'Logos');
        ['left', 'right'].forEach(side => filePicker(panel, side === 'left' ? 'Replace the university logo' : 'Replace the CASOR logo', 'image/*', async (f) => {
            state.logos[side] = await readPicture(f, 300);
            changed();
        }));
        button(panel, 'Put back the original logos', () => { state.logos = { left: null, right: null }; changed(); });
        el('h2', panel, 'Your own words and pictures');
        const add = (extra) => { state.extras.push(extra); show('extras', 'extra-' + (state.extras.length - 1)); changed(); };
        button(panel, 'Add words', () => add({ text: 'New words', image: null, x: 240, y: 90, size: 10, color: state.colors.title }));
        filePicker(panel, 'Add a picture or sticker', 'image/*', async (f) => add({ text: '', image: await readPicture(f, 900), x: 250, y: 300, size: 25, color: '#ffffff' }));
        state.extras.forEach((e, i) => {
            const g = group('extra-' + i, e.image ? `Picture ${i + 1}` : e.text.split('\n')[0] || `Words ${i + 1}`);
            if (!e.image) {
                field(g, 'Words', e.text, v => e.text = v, 'area');
                field(g, 'Colour', e.color, v => e.color = v, 'color');
            }
            slider(g, 'Size', e.size, 3, 100, 0.5, v => e.size = v);
            slider(g, 'From the left', e.x, 0, 620, 1, v => e.x = v);
            slider(g, 'From the top', e.y, 0, 830, 1, v => e.y = v);
            button(g, 'Remove', () => { state.extras.splice(i, 1); show('extras'); changed(); }, 'danger');
        });
    },
    background() {
        const b = state.background;
        select(panel, 'Background style', b.mode, [['original', 'Original artwork'], ['gradient', 'Gradient'], ['solid', 'One colour'], ...PATTERNS, ['image', 'My own picture']], v => { b.mode = v; show('background'); });
        if (PATTERNS.some(([id]) => id === b.mode)) {
            if (b.mode === 'radial')
                field(panel, 'Light colour', b.c1, v => b.c1 = v, 'color');
            else
                field(panel, 'Pattern colour', b.c4, v => b.c4 = v, 'color');
            field(panel, 'Edge colour', b.c2, v => b.c2 = v, 'color');
            field(panel, 'Centre colour', b.c3, v => b.c3 = v, 'color');
            if (b.mode !== 'radial')
                slider(panel, 'Pattern strength', b.strength, 3, 60, 1, v => b.strength = v);
        }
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
        el('p', panel, 'The paper size stays the same. In arrangements 1 to 16 the pictures and calendar stay where they are.', 'hint');
        const list = el('div', panel, '', 'presets');
        const choose = (id) => { l.preset = id; show('arrange'); changed(); animate(preview, 'swap'); };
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
    const switched = tab !== name;
    const opened = new Set(Array.from(panel.querySelectorAll('details[open]')).map(d => d.id));
    tab = name;
    refresh();
    panel.innerHTML = '';
    tabs[name]();
    if (switched)
        animate(panel, 'enter');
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
    const id = Object.keys(BLOCKS).reverse().find(k => !state.hidden[k] && inside(state.layout.custom[k]));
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
