function download(blob: Blob, name: string): void {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

function toBlob(c: HTMLCanvasElement, type: string): Promise<Blob> {
  return new Promise((resolve, reject) => c.toBlob(b => b ? resolve(b) : reject(new Error('The picture was too large for this device.')), type, 0.95));
}

async function exportPng(s: State, width: number): Promise<void> {
  const c = document.createElement('canvas');
  paint(c, s, width);
  download(await toBlob(c, 'image/png'), 'casor-almanac.png');
}

/* A one page PDF that holds the almanac as a high resolution JPEG. */
async function exportPdf(s: State): Promise<void> {
  const c = document.createElement('canvas');
  paint(c, s, 2600);
  const jpg = new Uint8Array(await (await toBlob(c, 'image/jpeg')).arrayBuffer());
  const w = TRIM.w.toFixed(2), h = TRIM.h.toFixed(2);
  const enc = new TextEncoder();
  const parts: Uint8Array[] = [], offsets: number[] = [];
  let length = 0;
  const add = (x: string | Uint8Array) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); length += b.length; };
  const object = (n: number, body: string) => { offsets[n] = length; add(`${n} 0 obj\n${body}\nendobj\n`); };
  add('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im 4 0 R >> >> /Contents 5 0 R >>`);
  offsets[4] = length;
  add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${c.width} /Height ${c.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`);
  add(jpg); add('\nendstream\nendobj\n');
  const draw = `q ${w} 0 0 ${h} 0 0 cm /Im Do Q`;
  object(5, `<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
  const xref = length;
  add('xref\n0 6\n0000000000 65535 f \n');
  for (let i = 1; i <= 5; i++) add(String(offsets[i]).padStart(10, '0') + ' 00000 n \n');
  add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  download(new Blob(parts as BlobPart[], { type: 'application/pdf' }), 'casor-almanac.pdf');
}
