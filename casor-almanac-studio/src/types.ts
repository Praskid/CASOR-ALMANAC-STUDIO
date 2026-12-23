type FrameKind = 'thin' | 'ornate' | 'sun';
interface Assets {
  photos: string[];
  slots: { cx: number; cy: number; w: number; h: number; kind: FrameKind }[];
  thin: string; ornate: string; sun: string;
  full: { src: string; cx: number; cy: number; d: number }[];
  logoCasor: string; logoUnizik: string; background: string; backgroundPanels: string;
}
declare const ASSETS: Assets;

interface Person { name: string; role: string; }
interface Row { date: string; banner: string; topic: string; minister: string; charge: string; moderator: string; incense: string; }
interface Photo { src: string | null; zoom: number; x: number; y: number; bright: number; contrast: number; cutout: number; shape: string; }
interface Colors { title: string; text: string; panel: string; band: string; plate: string; bullet: string; frame: string; }
interface Background { mode: 'original' | 'gradient' | 'solid' | 'image'; c1: string; c2: string; c3: string; angle: number; image: string | null; dim: number; }
type BlockId = 'programme' | 'special' | 'contact' | 'message' | 'account';
interface Rect { x: number; y: number; w: number; h: number; }
interface Layout { preset: string; uniform: boolean; gap: number; header: 'standard' | 'swap'; custom: Record<BlockId, Rect>; }
interface Frame { shape: string; size: number; image: string | null; }
interface Content {
  org: string; orgFull: string; motto: string; seasonLead: string; seasonTitle: string; verse: string;
  people: Person[];
  columns: string[]; rows: Row[];
  calStart: string; calMonths: number;
  specialTitle: string; special: string[];
  daysTitle: string; days: { day: string; detail: string }[];
  addressTitle: string; emailLabel: string; email: string; addressLabel: string; address: string;
  messageTitle: string; message: string; welcome: string; handle: string;
  accountTitle: string; account: { label: string; value: string }[];
}
interface State { version: number; content: Content; colors: Colors; background: Background; layout: Layout; frame: Frame; photos: Photo[]; }
interface Hit { x: number; y: number; w: number; h: number; tab: string; id: string; }
