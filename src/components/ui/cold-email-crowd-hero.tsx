'use client';

/* Markwise Governance Crowd Hero: review drafts move across the workspace,
   a claim signal pops over an asset/team member, Markwise checks Brand Rules
   and the Fact Vault, sends a verified rewrite along the arc, and records
   approval back in the governance hub. */
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { animate, stagger } from 'motion';
import { ArrowRight, Shield, ShieldCheck } from 'lucide-react';
import './cold-email-crowd-hero.css';

/* Open Peeps (CC0) crowd illustrations + inline resilient fallback silhouette */
const ASSET = (id: string) =>
  `https://wbarljqnwyapytycfglm.supabase.co/storage/v1/object/public/canvas_assets/c5b084d7-d978-4942-8775-19c92226e9c1/${id}.svg`;

const PEEPS = [
  '381d6479-f5b5-49ca-82f3-474c87c62996',
  '9df39fca-20db-4273-bf7e-488d04a13321',
  '3c8ee64a-67b3-4a2c-84d5-c665c725e7c5',
  '3ccafa92-f479-4885-a6fb-0af92993b7f6',
  '735686b6-9bd5-4ab1-9fe6-59c50b5e2eb0',
  '3f775475-8920-4f55-b7c1-16bf192a0b1f',
  'b56ceaf5-7fb3-40a2-bb1a-d41c547c71ca',
  '4bd0452d-b321-4488-b57a-0c52dc73ceb1',
  '5d3553c5-a46f-4238-bcb5-02ff60b0f907',
  '6669baf9-e6d8-476b-abd4-e3d52517aee8',
  '2a2fffcb-9e4e-4610-a2ec-c2c334e29001',
  '742a5c0b-c77f-4ab3-96eb-dbca387f5ff8',
  'da0b3073-d6fd-46d2-a1f6-747fbfedf2b1',
  'd9738cd5-9685-47c4-9eab-e004c4d83776',
  '706557e0-8408-4b07-bcab-2968cf4c493e',
  '45a054f3-181d-4746-983d-12be5078e2f0',
  '38ab3806-883c-4868-9198-a1db96941d06',
  '6a165ed6-e6e5-4695-9aff-bd2cd51c4b1e',
  'c5d7e55b-3899-4297-8632-a5f6186ac05',
  '25b3470e-e046-42f5-9b36-591d37e72d28',
].map(ASSET);

const FALLBACK_SILHOUETTE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 162" fill="none"><circle cx="60" cy="40" r="21" fill="#ffffff" stroke="#1F2D27" stroke-width="3.5"/><path d="M26 144c0-25 15-42 34-42s34 17 34 42" fill="#ffffff" stroke="#1F2D27" stroke-width="3.5" stroke-linecap="round"/></svg>`
  );

export type Reach = {
  tag: string;
  tc: 'caution' | 'route' | 'plain';
  signal: string;
  lab: string;
  line: string;
  rtag: string;
  rc: 'caution' | 'route' | 'plain';
  reply: string;
};

export type BrandGovernanceSignal = Reach;

const DEFAULT_DATA: Reach[] = [
  {
    tag: 'Superlative',
    tc: 'caution',
    signal: 'Draft claims "fastest in the industry"',
    lab: 'Rule · BR-014',
    line: '2.1× faster in 2026 benchmark —',
    rtag: 'Approved',
    rc: 'route',
    reply: 'Evidence matched · Cleared to publish',
  },
  {
    tag: 'Fact Vault',
    tc: 'route',
    signal: 'Page cites "SOC 2 Type II certified"',
    lab: 'Vault · FV-208',
    line: 'Linked to 2026 security attestation —',
    rtag: 'Verified',
    rc: 'route',
    reply: 'Audit trail #MW-408 signed',
  },
  {
    tag: 'FINRA',
    tc: 'caution',
    signal: 'Ad copy promises "zero risk returns"',
    lab: 'Rule · FN-009',
    line: 'Past results do not guarantee returns —',
    rtag: 'Revised',
    rc: 'plain',
    reply: 'Compliant rewrite accepted by Legal',
  },
  {
    tag: 'Clinical',
    tc: 'caution',
    signal: 'Campaign states "clinically proven cure"',
    lab: 'Rule · HC-012',
    line: 'Supports care workflows (2025 study) —',
    rtag: 'Approved',
    rc: 'route',
    reply: 'Updated phrasing saved to Rulebook',
  },
];

export interface ColdEmailCrowdHeroProps {
  brand?: string;
  data?: Reach[];
  className?: string;
  showHeader?: boolean;
  onPrimaryCtaClick?: () => void;
  onSecondaryCtaClick?: () => void;
}

interface PersonState {
  el: HTMLDivElement;
  pe: HTMLElement;
  hp: HTMLElement;
  img: HTMLImageElement;
  t: number;
  depth: number;
  w: number;
  h: number;
  dir: number;
  speed: number;
  x: number;
  v: number;
  state: 'walk' | 'locked' | 'read';
  reached: boolean;
  ph: number;
  f: number;
  bob: number;
  px: number;
}

interface SignalSlot {
  tip: HTMLDivElement;
  box: HTMLElement;
  p: PersonState | null;
  d: Reach | null;
  t0: number;
  st: number;
  ly: number;
  hx: number;
  ty: number;
}

export function ColdEmailCrowdHero({
  brand = 'Markwise',
  data = DEFAULT_DATA,
  className = '',
  showHeader = false,
  onPrimaryCtaClick,
  onSecondaryCtaClick,
}: ColdEmailCrowdHeroProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const $ = (s: string) => root.querySelector(s) as HTMLElement | null;
    const frozen =
      !!navigator.webdriver ||
      (typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const A: typeof animate | null = frozen ? null : animate;

    let seed = frozen ? 11 : (Math.random() * 1e9) | 0;
    const rnd = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const ease = (k: number) =>
      k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;

    const fx = $('.fx') as HTMLCanvasElement | null;
    const crowd = $('.crowd');
    const beaconEl = $('.beacon');
    const btile = $('.btile');
    const cbox = $('.cbox');
    const clab = $('.cbox .lab');
    const ctxt = $('.cbox .txt');

    if (!fx || !crowd || !beaconEl || !btile || !cbox || !clab || !ctxt) {
      return;
    }

    const g = fx.getContext('2d');
    if (!g) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = root.clientWidth || 1200;
    let H = root.clientHeight || 820;
    let BY = 390;
    let TOP = 490;
    let BH = 340;

    const readThemePalette = () => {
      const style = getComputedStyle(root);
      const isDark = document.documentElement.classList.contains('dark');
      const ac =
        style.getPropertyValue('--ac').trim() ||
        (isDark ? '88, 196, 143' : '46, 125, 91');
      const cardBg = isDark ? '#0E1F18' : '#FFFFFF';
      const inv = parseFloat(style.getPropertyValue('--peep-inv').trim() || '0');
      return {
        ac,
        col: `rgb(${ac})`,
        al: (o: number) => `rgba(${ac},${o})`,
        cardBg,
        inv,
      };
    };

    const size = () => {
      W = root.clientWidth || 1200;
      H = root.clientHeight || 820;
      fx.width = W * dpr;
      fx.height = H * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rr = root.getBoundingClientRect();
      const br = beaconEl.getBoundingClientRect();
      const cr = crowd.getBoundingClientRect();
      if (rr.width > 0 && br.height > 0 && cr.height > 0) {
        BY = br.top - rr.top + br.height / 2;
        TOP = cr.top - rr.top;
        BH = cr.height;
      }
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(root);
    ro.observe(crowd);
    ro.observe(beaconEl);
    if (document.fonts?.ready) {
      document.fonts.ready.then(size).catch(() => undefined);
    }

    let palette = readThemePalette();
    const themeObserver = new MutationObserver(() => {
      palette = readThemePalette();
      for (const p of P) {
        if (p.state === 'walk' && !p.reached) {
          p.img.style.filter = fade(p);
        }
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    const P: PersonState[] = [];
    crowd.innerHTML = '';

    const fade = (p: PersonState) => {
      const baseInv = palette.inv > 0 ? `invert(${palette.inv}) hue-rotate(180deg) ` : '';
      return `${baseInv}blur(${Math.max(0, (74 - p.t) * 0.045).toFixed(2)}px) contrast(${(0.42 + 0.32 * p.depth).toFixed(2)}) brightness(${(1 / (0.72 + 0.14 * p.depth)).toFixed(2)})`;
    };

    const clearFilter = () =>
      palette.inv > 0 ? `invert(${palette.inv}) hue-rotate(180deg)` : 'none';

    function place(p: PersonState, anywhere: boolean) {
      p.t = 40 + rnd() * 46;
      p.depth = (p.t - 40) / 46;
      p.w = (W < 640 ? 104 : 134) + (p.t - 40) * (W < 640 ? 1.8 : 2.35);
      p.h = p.w * 1.35;
      p.dir = rnd() < 0.5 ? 1 : -1;
      p.speed = 108 / (12 + rnd() * 26);
      p.x = anywhere ? -4 + rnd() * 108 : p.dir > 0 ? -10 : 110;
      p.v = 1;
      p.state = 'walk';
      p.reached = false;
      p.ph = rnd() * 6.283;
      p.f = 1.5 + p.speed * 0.22;
      p.bob = 0;
      p.px = (p.x / 100) * W;
      p.el.className = 'pw';
      p.el.style.cssText = `top:${p.t.toFixed(2)}%;width:${p.w.toFixed(1)}px;height:${p.h.toFixed(1)}px;z-index:${p.t | 0}`;
      p.img.src = PEEPS[(rnd() * PEEPS.length) | 0];
      p.img.style.filter = fade(p);
      p.img.style.transform = `scaleX(${p.dir})`;
    }

    const crowdCount = W < 640 ? 24 : 38;
    for (let i = 0; i < crowdCount; i++) {
      const el = document.createElement('div');
      el.innerHTML =
        '<div class="pe"><div class="hp"><img alt="" draggable="false" decoding="async"><i class="ok"><svg viewBox="0 0 24 24"><path fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg></i></div></div>';
      crowd.appendChild(el);
      const pe = el.firstChild as HTMLElement;
      const hp = pe.firstChild as HTMLElement;
      const img = el.querySelector('img') as HTMLImageElement;
      img.referrerPolicy = 'no-referrer';
      img.onerror = () => {
        if (img.src !== FALLBACK_SILHOUETTE) {
          img.src = FALLBACK_SILHOUETTE;
        }
      };
      const p: PersonState = {
        el,
        pe,
        hp,
        img,
        t: 40,
        depth: 0.5,
        w: 156,
        h: 210,
        dir: 1,
        speed: 5,
        x: 50,
        v: 1,
        state: 'walk',
        reached: false,
        ph: 0,
        f: 2,
        bob: 0,
        px: 0,
      };
      place(p, true);
      P.push(p);
    }

    const head = (p: PersonState): [number, number] => [
      p.px,
      TOP + (BH * p.t) / 100 - p.h / 2 + p.h * 0.3 + p.bob,
    ];

    /* Up to three governance checks in flight simultaneously */
    const S: SignalSlot[] = [0, 1, 2].map(() => {
      const tip = document.createElement('div');
      tip.className = 'tip';
      tip.innerHTML = '<div class="cen"><div class="tbox"></div></div>';
      root.appendChild(tip);
      return {
        tip,
        box: tip.querySelector('.tbox') as HTMLElement,
        p: null,
        d: null,
        t0: 0,
        st: 0,
        ly: 0,
        hx: 0,
        ty: 0,
      };
    });

    let comp: { d: Reach; t0: number; n: number } | null = null;

    const pop = (el: HTMLElement, on: boolean) => {
      if (A) {
        A(
          el,
          { scale: on ? [0, 1] : [1, 0], opacity: on ? [0, 1] : [1, 0] },
          on ? { type: 'spring', stiffness: 420, damping: 22 } : { duration: 0.2 }
        );
      } else {
        el.style.transform = `scale(${on ? 1 : 0})`;
        el.style.opacity = on ? '1' : '0';
      }
    };

    const flip = (s: SignalSlot) => {
      const d = s.d;
      if (!d) return;
      const set = () => {
        s.box.className = 'tbox reply';
        s.box.textContent = '';
        const span = document.createElement('span');
        span.className = `tg ${d.rc}`;
        span.textContent = d.rtag;
        s.box.appendChild(span);
        s.box.appendChild(document.createTextNode(`“${d.reply}”`));
      };
      if (A) {
        A(s.box, { rotateX: [0, 90] }, { duration: 0.14, ease: 'easeIn' }).then(() => {
          set();
          A(
            s.box,
            { rotateX: [-90, 0] },
            { type: 'spring', stiffness: 480, damping: 20 }
          );
        });
      } else {
        set();
      }
    };

    const hop = (p: PersonState) => {
      if (A) {
        A(
          p.hp,
          { y: [0, -24, 0], scale: [1, 1.06, 1] },
          { duration: 0.6, ease: [0.3, 0, 0.3, 1] }
        );
      }
    };

    const bump = (k: number) => {
      if (A && btile) {
        A(btile, { scale: [1, k, 1] }, { duration: 0.45, ease: [0.3, 0, 0.2, 1] });
      }
    };

    const hit = (c: string) => {
      if (frozen) return;
      const e = $('.' + c);
      if (!e) return;
      e.classList.remove('hit');
      void e.offsetWidth;
      e.classList.add('hit');
    };

    let side = 1;
    let di = 0;
    let nextAt = 0.6;

    function pick() {
      const act = S.filter((s) => s.p).map((s) => s.p!.px);
      const cx = W / 2;
      const minCenter = W < 640 ? 52 : 120;
      const minSpacing = W < 640 ? 180 : 380;
      const ok = (p: PersonState) => {
        if (p.state !== 'walk' || p.reached || p.t < 48) return false;
        const f = p.px + ((p.dir * p.speed) / 100) * W * 2.4;
        return (
          p.px > W * 0.14 &&
          p.px < W * 0.86 &&
          f > W * 0.1 &&
          f < W * 0.9 &&
          Math.abs(p.px - cx) > minCenter &&
          act.every((a) => Math.abs(a - p.px) > minSpacing)
        );
      };
      let c = P.filter(ok);
      const pref = c.filter((p) => (p.px - cx) * side > 0);
      if (pref.length) c = pref;
      if (!c.length) return null;
      side = -side;
      return c[(rnd() * c.length) | 0];
    }

    function start(now: number) {
      const s = S.find((slot) => !slot.p);
      if (!s) {
        nextAt = now + 0.2;
        return;
      }
      const p = pick();
      if (!p) {
        nextAt = now + 0.3;
        return;
      }
      s.p = p;
      s.d = data[di++ % data.length];
      s.t0 = now;
      s.st = 0;
      s.ly = 0;
      nextAt = now + 2.4;
      p.state = 'locked';
      p.el.style.zIndex = '200';
      p.img.style.filter = clearFilter();
      p.img.style.transform = `scaleX(${p.dir}) scale(1.07)`;
    }

    /* Verified rulebook check document flying along the arc */
    const reviewPacket = (x: number, y: number, rot: number, sc: number) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.scale(sc, sc);
      g.globalAlpha = 1;
      g.setLineDash([]);
      g.shadowColor = palette.al(0.5);
      g.shadowBlur = 16;
      g.fillStyle = palette.cardBg;
      g.strokeStyle = palette.col;
      g.lineWidth = 2;
      g.lineJoin = 'round';
      g.beginPath();
      g.roundRect(-14, -11, 28, 22, 5);
      g.fill();
      g.shadowBlur = 0;
      g.stroke();
      g.beginPath();
      g.moveTo(-6, 0.5);
      g.lineTo(-1.5, 5);
      g.lineTo(7, -4.5);
      g.stroke();
      g.restore();
    };

    function drawReach(s: SignalSlot, a: number, now: number, hx: number, hy: number) {
      const p = s.p;
      if (!p) return;
      const P0 = [W / 2, BY];
      const P1 = [
        (P0[0] + hx) / 2,
        Math.max(BY - 6, BY + Math.min(36, Math.max(8, (hy - BY) * 0.14))),
      ];
      const B = (u: number): [number, number] => {
        const v = 1 - u;
        return [
          v * v * P0[0] + 2 * v * u * P1[0] + u * u * hx,
          v * v * P0[1] + 2 * v * u * P1[1] + u * u * hy,
        ];
      };
      const seg = (u0: number, u1: number, n: number) => {
        g.beginPath();
        for (let i = 0; i <= n; i++) {
          const q = B(u0 + ((u1 - u0) * i) / n);
          if (i) g.lineTo(q[0], q[1]);
          else g.moveTo(q[0], q[1]);
        }
        g.stroke();
      };

      g.strokeStyle = palette.col;
      g.lineCap = 'round';

      if (a < 3.75) {
        const R = p.w * 0.27;
        const k = Math.min(1, a / 0.5);
        const e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.translate(hx, hy);
        g.rotate(now * 1.2);
        g.globalAlpha = 0.9 * k;
        g.lineWidth = 2;
        g.setLineDash([R * 0.5, R * 0.285]);
        g.beginPath();
        g.arc(0, 0, R * (2.2 - 1.2 * e), 0, 6.2832);
        g.stroke();
        g.restore();
      }

      if (a < 6.2) {
        g.save();
        g.lineWidth = 1.25;
        if (a < 3.75) {
          g.globalAlpha = 0.55;
          g.setLineDash([3, 6]);
          g.lineDashOffset = -now * 24;
          seg(0, Math.min(1, a / 0.6), 28);
        } else {
          g.globalAlpha = 0.35 * Math.min(1, (6.2 - a) / 0.4);
          seg(0, 1, 28);
        }
        g.restore();
      }

      if (a >= 2.9 && a < 3.75) {
        const u = ease((a - 2.9) / 0.85);
        g.save();
        g.shadowColor = palette.al(0.75);
        g.shadowBlur = 14;
        for (let i = 0; i < 14; i++) {
          const u1 = u - (0.46 * i) / 14;
          const u0 = u - (0.46 * (i + 1)) / 14;
          if (u1 <= 0) break;
          const f = 1 - i / 14;
          g.globalAlpha = f * 0.22;
          g.lineWidth = 16 * f;
          seg(Math.max(0, u0), u1, 3);
          g.globalAlpha = f * 0.95;
          g.lineWidth = 6 * f + 1;
          seg(Math.max(0, u0), u1, 3);
        }
        g.restore();
        const q = B(u);
        const q2 = B(Math.min(1, u + 0.02));
        const dx = q2[0] - q[0];
        reviewPacket(
          q[0],
          q[1],
          Math.atan2(q2[1] - q[1], Math.abs(dx) || 1e-6) * (dx >= 0 ? 1 : -1) * 0.55,
          Math.min(1, (a - 2.9) / 0.15)
        );
      }

      if (a >= 3.75 && a < 4.4) {
        const k = (a - 3.75) / 0.65;
        const e = 1 - Math.pow(1 - k, 3);
        g.save();
        g.globalAlpha = 1 - k;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(hx, hy, p.w * 0.2 + e * p.w * 0.32, 0, 6.2832);
        g.stroke();
        g.lineWidth = 2;
        for (let i = 0; i < 10; i++) {
          const an = (i / 10) * 6.2832 + s.t0;
          const r0 = p.w * 0.3 + e * p.w * 0.22;
          const r1 = r0 + 12 * (1 - k);
          g.beginPath();
          g.moveTo(hx + Math.cos(an) * r0, hy + Math.sin(an) * r0);
          g.lineTo(hx + Math.cos(an) * r1, hy + Math.sin(an) * r1);
          g.stroke();
        }
        g.restore();
      }

      if (a >= 5.3 && a < 6) {
        const u = 1 - ease((a - 5.3) / 0.7);
        g.save();
        for (let i = 0; i < 8; i++) {
          const u0 = u + (0.22 * i) / 8;
          const u1 = u + (0.22 * (i + 1)) / 8;
          if (u0 >= 1) break;
          g.globalAlpha = (1 - i / 8) * 0.7;
          g.lineWidth = 3 * (1 - i / 10);
          seg(u0, Math.min(1, u1), 3);
        }
        const q = B(u);
        g.globalAlpha = 1;
        g.shadowColor = palette.al(0.8);
        g.shadowBlur = 12;
        g.fillStyle = palette.col;
        g.beginPath();
        g.arc(q[0], q[1], 6, 0, 6.2832);
        g.fill();
        g.shadowBlur = 0;
        g.fillStyle = palette.cardBg;
        g.beginPath();
        g.arc(q[0], q[1], 2.4, 0, 6.2832);
        g.fill();
        g.restore();
      }
    }

    let mx = 0;
    let tmx = 0;
    const onMove = (e: PointerEvent) => {
      tmx = (e.clientX - root.getBoundingClientRect().left) / W - 0.5;
    };
    window.addEventListener('pointermove', onMove);

    function tick(now: number, dt: number, draw: boolean) {
      mx += (tmx - mx) * Math.min(1, dt * 4);
      for (const p of P) {
        const tv = p.state === 'walk' ? 1 : p.state === 'locked' ? 0.45 : 0;
        p.v += (tv - p.v) * Math.min(1, dt * 5);
        p.x += p.dir * p.speed * p.v * dt;
        if ((p.x > 111 || p.x < -11) && p.state === 'walk') place(p, false);
        const s = Math.sin(now * Math.PI * p.f + p.ph);
        p.bob = -Math.abs(s) * (1.5 + 2.5 * p.depth) * p.v;
        p.px = (p.x / 100) * W - mx * p.depth * W * 0.02;
        if (draw) {
          p.pe.style.transform = `translate3d(${(p.px - p.w / 2).toFixed(1)}px,${(-p.h / 2 + p.bob).toFixed(1)}px,0) rotate(${(s * 0.7 * p.v).toFixed(2)}deg)`;
        }
      }

      if (now >= nextAt) start(now);
      if (draw) g!.clearRect(0, 0, W, H);

      for (const s of S) {
        if (!s.p || !s.d) continue;
        const a = now - s.t0;
        const p = s.p;
        const d = s.d;

        if (s.st < 1 && a >= 0.9) {
          s.st = 1;
          s.box.className = 'tbox';
          s.box.textContent = '';
          const span = document.createElement('span');
          span.className = `tg ${d.tc}`;
          span.textContent = d.tag;
          s.box.appendChild(span);
          s.box.appendChild(document.createTextNode(d.signal));
          pop(s.box, true);
        }
        if (s.st < 2 && a >= 1.8) {
          s.st = 2;
          comp = { d, t0: now, n: -1 };
          clab!.textContent = d.lab;
          ctxt!.textContent = '';
          pop(cbox!, true);
        }
        if (s.st < 3 && a >= 2.9) {
          s.st = 3;
          if (comp && comp.d === d) {
            pop(cbox!, false);
            comp = null;
          }
          bump(1.16);
          hit('p1');
        }
        if (s.st < 4 && a >= 3.75) {
          s.st = 4;
          p.state = 'read';
          p.reached = true;
          p.img.style.filter = `${clearFilter() === 'none' ? '' : `${clearFilter()} `}drop-shadow(0 0 14px ${palette.al(0.6)})`;
          hop(p);
        }
        if (s.st < 5 && a >= 4.45) {
          s.st = 5;
          flip(s);
          hit('p2');
        }
        if (s.st < 6 && a >= 6) {
          s.st = 6;
          bump(1.1);
          p.el.classList.add('done');
        }
        if (s.st < 7 && a >= 6.7) {
          s.st = 7;
          pop(s.box, false);
          p.state = 'walk';
          p.el.style.zIndex = String(p.t | 0);
          p.img.style.transform = `scaleX(${p.dir})`;
          p.img.style.filter = `${clearFilter() === 'none' ? '' : `${clearFilter()} `}drop-shadow(0 0 8px ${palette.al(0.45)})`;
        }
        if (a >= 7.1) {
          s.p = null;
          continue;
        }
        if (draw) {
          const [hx, hy] = head(p);
          const pad = W < 640 ? 135 : 175;
          const clampedX = Math.max(pad, Math.min(W - pad, hx));
          s.hx = clampedX;
          /* Keep floating tooltip cleanly below the composer/beacon band */
          const minTipY = TOP + 56;
          s.ty = Math.max(minTipY, hy - p.h * 0.18 - 10);
          let lift = 0;
          for (const o of S) {
            if (
              o !== s &&
              o.p &&
              o.t0 < s.t0 &&
              Math.abs(o.hx - clampedX) < 350 &&
              Math.abs(o.ty - s.ty) < 46
            ) {
              lift = s.ty - 46 >= minTipY ? -46 : 46;
            }
          }
          s.ly += (lift - s.ly) * Math.min(1, dt * 8);
          const safeY = Math.max(minTipY, Math.min(H - 18, s.ty + s.ly));
          s.tip.style.transform = `translate(${clampedX.toFixed(1)}px,${safeY.toFixed(1)}px)`;
          drawReach(s, a, now, hx, hy);
        }
      }

      if (comp) {
        const L = comp.d.line;
        const n = Math.ceil(Math.min(1, (now - comp.t0) / 0.8) * L.length);
        if (n !== comp.n) {
          comp.n = n;
          ctxt!.textContent = L.slice(0, n);
        }
      }
    }

    let raf = 0;
    if (frozen) {
      let i = 0;
      for (; i < 1500; i++) {
        tick(i / 60, 1 / 60, false);
        if (
          i > 420 &&
          S.filter((s) => s.p).length > 1 &&
          S.some((s) => s.p && i / 60 - s.t0 > 3.32 && i / 60 - s.t0 < 3.4)
        ) {
          break;
        }
      }
      tick(i / 60, 0, true);
      $('.p1')?.classList.add('lit');
    } else {
      animate(
        root.querySelectorAll('h1 .w'),
        { opacity: [0, 1], y: [24, 0], filter: ['blur(10px)', 'blur(0px)'] },
        { duration: 0.85, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.07) }
      );
      animate(
        root.querySelectorAll('.kick,.lead,.ctas'),
        { opacity: [0, 1], y: [14, 0] },
        { duration: 0.75, ease: [0.2, 0.7, 0.2, 1], delay: stagger(0.09, { startDelay: 0.22 }) }
      );
      animate(
        btile,
        { scale: [0, 1] },
        { type: 'spring', stiffness: 300, damping: 16, delay: 0.55 }
      );
      animate(crowd, { opacity: [0, 1] }, { duration: 0.85 });

      let last = performance.now();
      let now = 0;
      const loop = (ms: number) => {
        const dt = Math.min(0.25, Math.max(0, (ms - last) / 1000));
        last = ms;
        now += dt;
        tick(now, dt, true);
        raf = requestAnimationFrame(loop);
      };
      loop(last);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('pointermove', onMove);
      S.forEach((s) => s.tip.remove());
      crowd.innerHTML = '';
    };
  }, [data]);

  return (
    <div ref={ref} className={`rch ${showHeader ? 'has-nav' : ''} ${className}`}>
      <div className="bg" aria-hidden="true">
        <i className="b1" />
        <i className="b2" />
        <i className="b3" />
        <i className="b4" />
        <div className="dome" />
        <svg className="grain">
          <filter id="rch-n">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".8"
              numOctaves={2}
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#rch-n)" />
        </svg>
      </div>

      {showHeader && (
        <header className="nav">
          <div className="in">
            <Link className="brand" href="/">
              <span className="brand-badge">
                <Shield aria-hidden="true" className="w-4 h-4 stroke-[2.25]" />
              </span>
              <span>{brand}</span>
            </Link>
            <nav className="links" aria-label="Markwise Navigation">
              <Link href="/#features">Capabilities</Link>
              <Link href="/how-it-works">How It Works</Link>
              <Link href="/#pricing">Pricing</Link>
              <Link href="/trust">Trust</Link>
              <Link href="/docs">Docs</Link>
            </nav>
            <div className="acts">
              <Link className="btn ghost" href="/login">
                Sign in
              </Link>
              <Link className="btn pri" href="/login">
                Start free review
              </Link>
            </div>
          </div>
        </header>
      )}

      <div className="hero">
        <span className="kick">Pre-publish brand governance</span>
        <h1>
          <span className="ph p1">
            <span className="w">Marketing</span> <span className="w">claims</span>
          </span>{' '}
          <span className="w">that</span>{' '}
          <span className="ph p2">
            <em>
              <span className="w">pass</span> <span className="w">review.</span>
            </em>
          </span>
        </h1>
        <p className="lead">
          {brand} scans campaign copy against your brand rules, checks claims against your
          Fact Vault, writes compliant rewrites with citations, and keeps every approval in one
          auditable workspace.
        </p>
        <div className="ctas">
          <Link
            className="btn pri"
            href="/login"
            onClick={onPrimaryCtaClick}
          >
            <span>Start free review</span>
            <ArrowRight aria-hidden="true" className="w-4 h-4" />
          </Link>
          {onSecondaryCtaClick ? (
            <button
              type="button"
              className="btn"
              onClick={onSecondaryCtaClick}
            >
              Try live copy check
            </button>
          ) : (
            <a className="btn" href="#sample-review-band">
              Try live copy check
            </a>
          )}
        </div>
      </div>

      <div className="hub-band" aria-hidden="true">
        <div className="beacon">
          <div className="btile">
            <ShieldCheck aria-hidden="true" className="w-7 h-7 stroke-[2.1]" />
          </div>
        </div>
        <div className="compose">
          <div className="cen">
            <div className="cbox">
              <span className="lab" />
              <span className="txt" />
              <i className="caret" />
            </div>
          </div>
        </div>
      </div>

      <div className="crowd" aria-hidden="true" />
      <canvas className="fx" aria-hidden="true" />
    </div>
  );
}

export const BrandGovernanceCrowdHero = ColdEmailCrowdHero;

export default ColdEmailCrowdHero;
