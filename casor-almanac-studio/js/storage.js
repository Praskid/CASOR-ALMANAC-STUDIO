"use strict";
/* Saves the project in the visitor's own browser. Nothing is sent to a server. */
function database() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open('casor-almanac', 1);
        req.onupgradeneeded = () => { req.result.createObjectStore('project'); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}
async function saveProject(s) {
    const db = await database();
    await new Promise((resolve, reject) => {
        const tx = db.transaction('project', 'readwrite');
        tx.objectStore('project').put(s, 'current');
        tx.oncomplete = () => resolve();
        tx.onerror = tx.onabort = () => reject(tx.error);
    });
    db.close();
}
async function loadProject() {
    const db = await database();
    return new Promise((resolve, reject) => {
        const req = db.transaction('project').objectStore('project').get('current');
        req.onsuccess = () => { db.close(); resolve(req.result || null); };
        req.onerror = () => { db.close(); reject(req.error); };
    });
}
/* Fills any missing fields from the defaults and rejects files that are not almanac projects. */
function normalise(raw) {
    if (!raw || raw.version !== 1 || !raw.content || !Array.isArray(raw.content.people) || !Array.isArray(raw.content.rows)) {
        throw new Error('This file is not a saved almanac project.');
    }
    const d = defaultState();
    return {
        version: 1,
        content: { ...d.content, ...raw.content },
        colors: { ...d.colors, ...raw.colors },
        background: { ...d.background, ...raw.background },
        layout: {
            ...d.layout, ...raw.layout,
            preset: raw.layout && (raw.layout.preset === 'custom' || PRESETS[raw.layout.preset]) ? raw.layout.preset : '1',
            header: raw.layout && raw.layout.header === 'swap' ? 'swap' : 'standard',
            custom: { ...d.layout.custom, ...(raw.layout || {}).custom },
        },
        frame: { ...d.frame, ...raw.frame },
        table: { ...d.table, ...raw.table },
        text: { ...d.text, ...raw.text },
        sizes: { ...d.sizes, ...raw.sizes },
        effects: { ...d.effects, ...raw.effects },
        font: raw.font || d.font,
        logos: { ...d.logos, ...raw.logos },
        extras: Array.isArray(raw.extras) ? raw.extras : [],
        hidden: { ...raw.hidden },
        photos: d.photos.map((p, i) => ({ ...p, ...(raw.photos || [])[i] })),
    };
}
