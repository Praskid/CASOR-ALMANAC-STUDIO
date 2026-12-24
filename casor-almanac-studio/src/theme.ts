const PALETTES: Record<string, { colors: Colors; bg: Partial<Background> }> = {
  'Original royal': { colors: { title: '#f7ecd5', text: '#ffffff', panel: '#1d1540', band: '#1d1328', plate: '#2a2064', bullet: '#9a6cc8', frame: '' }, bg: { mode: 'original', c1: '#2b1a55', c2: '#0d0b38', c3: '#35196a' } },
  'Emerald': { colors: { title: '#f3e7b8', text: '#ffffff', panel: '#06291f', band: '#041c15', plate: '#0d4a37', bullet: '#d9b55a', frame: '' }, bg: { mode: 'gradient', c1: '#0e5a43', c2: '#04201a', c3: '#0b4a39' } },
  'Wine and gold': { colors: { title: '#fbe3b0', text: '#ffffff', panel: '#33091a', band: '#230612', plate: '#5b1230', bullet: '#e0a94f', frame: '' }, bg: { mode: 'gradient', c1: '#6a1638', c2: '#24050f', c3: '#4a0f2a' } },
  'Midnight silver': { colors: { title: '#e6efff', text: '#ffffff', panel: '#0a1a33', band: '#061224', plate: '#17355f', bullet: '#7fb0ee', frame: '#b9c3d4' }, bg: { mode: 'gradient', c1: '#153a6b', c2: '#040b17', c3: '#10294d' } },
  'Ivory day': { colors: { title: '#3a1d5c', text: '#20142f', panel: '#e9ddc6', band: '#dccba8', plate: '#ead9b4', bullet: '#7a3fa8', frame: '' }, bg: { mode: 'gradient', c1: '#fffaf0', c2: '#f4ead6', c3: '#fdf6e6' } },
  'Ocean teal': { colors: { title: '#d6fbf5', text: '#ffffff', panel: '#06303a', band: '#042129', plate: '#0c5563', bullet: '#4fd1c5', frame: '' }, bg: { mode: 'gradient', c1: '#0f6b78', c2: '#04222c', c3: '#0b4b5c' } },
  'Sunset orange': { colors: { title: '#ffe6c2', text: '#ffffff', panel: '#3a140c', band: '#2a0d08', plate: '#7a2c14', bullet: '#ffad5c', frame: '' }, bg: { mode: 'gradient', c1: '#a4431b', c2: '#35101f', c3: '#6b1f33' } },
  'Forest': { colors: { title: '#eef3c9', text: '#ffffff', panel: '#132612', band: '#0c190b', plate: '#2c4a22', bullet: '#b7d06a', frame: '' }, bg: { mode: 'gradient', c1: '#2f5d2a', c2: '#0c1c0d', c3: '#24431f' } },
  'Royal blue and gold': { colors: { title: '#ffd978', text: '#ffffff', panel: '#0a1456', band: '#070e3d', plate: '#1a2a8f', bullet: '#f0b93c', frame: '' }, bg: { mode: 'gradient', c1: '#1f3bb3', c2: '#070d3a', c3: '#182c86' } },
  'Crimson': { colors: { title: '#fff0d8', text: '#ffffff', panel: '#3d0508', band: '#2a0305', plate: '#7d0f16', bullet: '#ff8f7a', frame: '' }, bg: { mode: 'gradient', c1: '#9b111e', c2: '#2b0306', c3: '#650a12' } },
  'Chocolate': { colors: { title: '#f6ddb4', text: '#ffffff', panel: '#2a170d', band: '#1d0f08', plate: '#533019', bullet: '#d29a5b', frame: '' }, bg: { mode: 'gradient', c1: '#5a3420', c2: '#1b0e07', c3: '#43271a' } },
  'Black and gold': { colors: { title: '#f2cf6b', text: '#ffffff', panel: '#111111', band: '#050505', plate: '#2b2414', bullet: '#d9ad3c', frame: '' }, bg: { mode: 'gradient', c1: '#1d1a12', c2: '#000000', c3: '#171309' } },
  'Rose': { colors: { title: '#ffe1ea', text: '#ffffff', panel: '#420f2a', band: '#2e0a1d', plate: '#8a2455', bullet: '#ff94bd', frame: '#d9a08c' }, bg: { mode: 'gradient', c1: '#a83267', c2: '#35081f', c3: '#741f49' } },
  'Plum': { colors: { title: '#f3dcff', text: '#ffffff', panel: '#2b0b3a', band: '#1d0728', plate: '#57196f', bullet: '#d58cf0', frame: '' }, bg: { mode: 'gradient', c1: '#6d218a', c2: '#1f0730', c3: '#4a1563' } },
  'Slate grey': { colors: { title: '#ffffff', text: '#ffffff', panel: '#1f2630', band: '#151a22', plate: '#3a4656', bullet: '#9fc3d8', frame: '#aab4c2' }, bg: { mode: 'gradient', c1: '#4a586b', c2: '#161c25', c3: '#333e4e' } },
  'Sky day': { colors: { title: '#0d2f5e', text: '#10223c', panel: '#cfe3f7', band: '#b7d4f0', plate: '#c3ddf6', bullet: '#1f6fc2', frame: '' }, bg: { mode: 'gradient', c1: '#f4faff', c2: '#dcecfb', c3: '#eef7ff' } },
  'Mint day': { colors: { title: '#0c4a36', text: '#10291f', panel: '#cdeade', band: '#b4dccb', plate: '#c2e6d6', bullet: '#18865f', frame: '' }, bg: { mode: 'gradient', c1: '#f5fdf9', c2: '#dcf2e8', c3: '#effaf5' } },
  'Blush day': { colors: { title: '#6b1638', text: '#2e1420', panel: '#f4d4de', band: '#ecc0ce', plate: '#f2ccd8', bullet: '#b83262', frame: '' }, bg: { mode: 'gradient', c1: '#fff7f9', c2: '#fbe4ea', c3: '#fff2f5' } },
  'Clean white': { colors: { title: '#1c1c3c', text: '#16162a', panel: '#e6e8ef', band: '#d5d8e3', plate: '#dde0ea', bullet: '#4b2a86', frame: '' }, bg: { mode: 'gradient', c1: '#ffffff', c2: '#f3f4f8', c3: '#ffffff' } },
};

function defaultPhoto(): Photo { return { src: null, zoom: 1, x: 0, y: 0, bright: 100, contrast: 100, cutout: 0, shape: '', scale: 100 }; }

function defaultState(): State {
  const p = PALETTES['Original royal'];
  return {
    version: 1,
    content: JSON.parse(JSON.stringify(DEFAULT_CONTENT)) as Content,
    colors: { ...p.colors },
    background: { strength: 20, c4: '#b79cf5', mode: 'original', c1: '#2b1a55', c2: '#0d0b38', c3: '#35196a', angle: 135, image: null, dim: 35 },
    layout: { preset: '1', uniform: false, gap: 4, header: 'standard', custom: originalRects() },
    frame: { shape: 'circle', size: 100, image: null },
    table: { align: ['center', 'center', 'center', 'center', 'center', 'center'], widths: [28, 43.7, 43.7, 47.9, 51.1, 52.6], dividers: true, dividerColor: '#8f8aa8', bannerAlign: 'center' },
    text: { all: 100, heading: 100, names: 100, table: 100, calendar: 100, special: 100, contact: 100, message: 100, account: 100 },
    sizes: { top: 100, rows: 100, side: 100, guests: 100 },
    effects: { shadow: 0, glow: 0, textShadow: 0, vignette: 0 },
    font: 'Almanac',
    logos: { left: null, right: null },
    extras: [],
    hidden: {},
    photos: ASSETS.slots.map(defaultPhoto),
  };
}
