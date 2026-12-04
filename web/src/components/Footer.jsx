"use client"

import * as React from "react"

/**
 * Kiln Wordmark Footer — procedural geometric wordmark (a–z) with
 * pointer-reactive lens weight swell, click-to-stamp bounce, interactive
 * background tile composition, and Nexio navigation integration.
 */

export const XH = 100
export const ASC = 36
export const DESC = 36
export const SQUARE = 2.4
const PI = Math.PI
const TAU = PI * 2

export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v)

export const signedArea = (p) => {
  let a = 0
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length
    a += p[i][0] * p[j][1] - p[j][0] * p[i][1]
  }
  return a / 2
}

export const orient = (p, sign) => (signedArea(p) * sign >= 0 ? p : p.slice().reverse())

const sePt = (cx, cy, rx, ry, t) => {
  const c = Math.cos(t)
  const s = Math.sin(t)
  return [
    cx + rx * Math.sign(c) * Math.pow(Math.abs(c), 2 / SQUARE),
    cy + ry * Math.sign(s) * Math.pow(Math.abs(s), 2 / SQUARE),
  ]
}

export const ring = (x0, y0, x1, y1, V, h) => {
  const cx = (x0 + x1) / 2
  const cy = (y0 + y1) / 2
  const rx = (x1 - x0) / 2
  const ry = (y1 - y0) / 2
  const irx = Math.max(1, rx - V)
  const iry = Math.max(1, ry - h)
  const outer = []
  const inner = []
  for (let i = 0; i < 96; i++) {
    const t = (i / 96) * TAU
    outer.push(sePt(cx, cy, rx, ry, t))
    inner.push(sePt(cx, cy, irx, iry, t))
  }
  return [orient(outer, 1), orient(inner, -1)]
}

export const clipHalf = (poly, [axis, at, side]) => {
  const out = []
  const inside = (p) => (p[axis] - at) * side <= 0
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]
    const b = poly[(i + 1) % poly.length]
    const ia = inside(a)
    const ib = inside(b)
    if (ia) out.push(a)
    if (ia !== ib) {
      const u = (at - a[axis]) / (b[axis] - a[axis])
      out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u])
    }
  }
  return out
}

export const keep = (shape, ...halves) =>
  shape
    .map((poly) => halves.reduce(clipHalf, poly))
    .filter((poly) => poly.length >= 3 && Math.abs(signedArea(poly)) > 1e-6)

export const rect = (x0, y0, x1, y1) =>
  orient(
    [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ],
    1,
  )

export const diag = (xa, ya, xb, yb, t) =>
  orient(
    [
      [xa, ya],
      [xa + t, ya],
      [xb + t, yb],
      [xb, yb],
    ],
    1,
  )

const B = 112

export const GLYPHS = {
  a: [B, (V, h) => [...ring(0, 0, B, XH, V, h), rect(B - V, 0, B, XH)]],
  b: [B, (V, h) => [rect(0, -ASC, V, XH), ...ring(0, 0, B, XH, V, h)]],
  c: [82, (V, h) => keep(ring(0, 0, 122, XH, V, h), [0, 82, 1])],
  d: [B, (V, h) => [...ring(0, 0, B, XH, V, h), rect(B - V, -ASC, B, XH)]],
  e: [
    B,
    (V, h) => {
      const o = ring(0, 0, B, XH, V, h)
      return [
        ...keep(o, [1, XH / 2, 1]),
        ...keep(o, [1, XH / 2, -1], [0, 82, 1]),
        rect(V * 0.5, XH / 2 - h / 2, B, XH / 2 + h / 2),
      ]
    },
  ],
  f: [
    78,
    (V, h) => [
      rect(10, 26, 10 + V, XH),
      ...keep(ring(10, -ASC, 110, 88, V, h), [1, 26, 1], [0, 78, 1]),
      rect(0, 0, 74, h),
    ],
  ],
  g: [
    B,
    (V, h) => [
      ...ring(0, 0, B, XH, V, h),
      rect(B - V, 0, B, 92),
      ...keep(ring(0, 48, B, XH + DESC, V, h), [1, 92, -1], [0, 14, -1]),
    ],
  ],
  h: [B, (V, h) => [rect(0, -ASC, V, XH), ...keep(ring(0, 0, B, XH, V, h), [1, XH / 2, 1]), rect(B - V, XH / 2, B, XH)]],
  i: [30, (V) => [rect(15 - V / 2, 0, 15 + V / 2, XH)]],
  j: [46, (V, h) => [rect(31 - V / 2, 0, 31 + V / 2, XH + DESC), rect(0, XH + DESC - h, 31, XH + DESC)]],
  k: [100, (V) => [rect(0, -ASC, V, XH), diag(V * 0.7, 66, 100 - V * 1.1, 0, V * 1.1), diag(36, 44, 100 - V, XH, V)]],
  l: [30, (V) => [rect(15 - V / 2, -ASC, 15 + V / 2, XH)]],
  m: [
    184,
    (V, h) => [
      rect(0, 0, V, XH),
      ...keep(ring(0, 0, 92 + V / 2, XH, V, h), [1, XH / 2, 1]),
      ...keep(ring(92 - V / 2, 0, 184, XH, V, h), [1, XH / 2, 1]),
      rect(92 - V / 2, XH / 2, 92 + V / 2, XH),
      rect(184 - V, XH / 2, 184, XH),
    ],
  ],
  n: [B, (V, h) => [rect(0, 0, V, XH), ...keep(ring(0, 0, B, XH, V, h), [1, XH / 2, 1]), rect(B - V, XH / 2, B, XH)]],
  o: [B, (V, h) => ring(0, 0, B, XH, V, h)],
  p: [B, (V, h) => [rect(0, 0, V, XH + DESC), ...ring(0, 0, B, XH, V, h)]],
  q: [B, (V, h) => [...ring(0, 0, B, XH, V, h), rect(B - V, 0, B, XH + DESC)]],
  r: [84, (V, h) => [rect(0, 0, V, XH), ...keep(ring(0, 0, 108, XH + 10, V, h), [1, (XH + 10) / 2, 1], [0, 84, 1])]],
  s: [
    104,
    (V, h) => {
      const m = XH / 2
      const up = ring(0, 0, 104, m + h / 2, V, h)
      const lo = ring(0, m - h / 2, 104, XH, V, h)
      return [
        ...keep(up, [0, 52, 1]),
        ...keep(up, [0, 52, -1], [0, 90, 1], [1, (m + h / 2) / 2, 1]),
        ...keep(lo, [0, 52, -1]),
        ...keep(lo, [0, 52, 1], [0, 14, -1], [1, (m - h / 2 + XH) / 2, -1]),
      ]
    },
  ],
  t: [
    80,
    (V, h) => [
      rect(12, -ASC * 0.8, 12 + V, 56),
      rect(0, 0, 76, h),
      ...keep(ring(12, 12, 112, XH, V, h), [1, 56, -1], [0, 80, 1]),
    ],
  ],
  u: [B, (V, h) => [...keep(ring(0, 0, B, XH, V, h), [1, XH / 2, -1]), rect(0, 0, V, XH / 2), rect(B - V, 0, B, XH)]],
  v: [106, (V) => [diag(0, 0, 53 - V / 2, XH, V), diag(106 - V, 0, 53 - V / 2, XH, V)]],
  w: [
    176,
    (V) => [
      diag(0, 0, 44 - V / 2, XH, V),
      diag(88 - V / 2, 0, 44 - V / 2, XH, V),
      diag(88 - V / 2, 0, 132 - V / 2, XH, V),
      diag(176 - V, 0, 132 - V / 2, XH, V),
    ],
  ],
  x: [106, (V) => [diag(0, 0, 106 - V, XH, V), diag(106 - V, 0, 0, XH, V)]],
  y: [
    106,
    (V) => {
      const foot = 53 - V / 2
      const slope = (foot - (106 - V)) / XH
      return [diag(0, 0, foot, XH, V), diag(106 - V, 0, 106 - V + slope * (XH + DESC), XH + DESC, V)]
    },
  ],
  z: [98, (V, h) => [rect(0, 0, 98, h), rect(0, XH - h, 98, XH), diag(98 - V * 1.15, h * 0.5, 0, XH - h * 0.5, V * 1.15)]],
  "-": [60, (_V, h) => [rect(0, XH / 2 - h / 2, 60, XH / 2 + h / 2)]],
  ".": [30, (V) => [rect(15 - V / 2, XH - V, 15 + V / 2, XH)]],
  " ": [46, () => []],
}

export const strokes = (k) => {
  const w = clamp(Number.isFinite(k) ? k : 1, 0.4, 1.6)
  return { V: 30 * w, h: 19 * (0.55 + 0.45 * w) }
}

const n1 = (v) => String(Math.round(v * 10) / 10)

export const glyphPath = (ch, k, dx = 0) => {
  const g = GLYPHS[ch]
  if (!g) return ""
  const { V, h } = strokes(k)
  return g[1](V, h)
    .map((poly) => "M" + poly.map((p) => n1(p[0] + dx) + " " + n1(p[1])).join("L") + "Z")
    .join("")
}

export const supported = (word) => word.length > 0 && [...word].every((c) => c in GLYPHS)

export const layoutWord = (word, tracking = 10) => {
  const letters = []
  let x = 0
  for (const ch of word) {
    const g = GLYPHS[ch]
    if (!g) continue
    letters.push({ ch, x, w: g[0] })
    x += g[0] + tracking
  }
  const width = letters.length ? x - tracking : 0
  const top = /[bdfhklt]/.test(word) ? -ASC : 0
  const bottom = /[gjpqy]/.test(word) ? XH + DESC : XH
  return { letters, width, top, bottom }
}

export const lensWeights = (centres, px, base, boost, radius) =>
  centres.map((c) => {
    if (px === null || !Number.isFinite(px) || !(radius > 0)) return base
    const d = (c - px) / radius
    return base + boost * Math.exp(-d * d)
  })

export const approach = (from, to, k, dt) =>
  to + (from - to) * Math.pow(1 - clamp(k, 0, 1), clamp(dt, 0, 0.1) * 60)

export const TILES = [
  { cx: 0.385, cy: 0.5, r: 0.415, sx: 0.755, sw: 0.245 },
  { cx: 0.615, cy: 0.5, r: 0.415, sx: 0, sw: 0.245 },
  { cx: 0.5, cy: 1.04, r: 0.5, sx: 0.5, sw: 0 },
  { cx: 1, cy: 0, r: 0.6, sx: 0, sw: 0.3 },
]

export const nextTile = (i, n = TILES.length) => {
  if (!(n > 0)) return 0
  const v = Number.isFinite(i) ? Math.trunc(i) : 0
  return (((v + 1) % n) + n) % n
}

export const leanTile = (t, px, py, amount = 0.035) => ({
  ...t,
  cx: t.cx + amount * clamp(Number.isFinite(px) ? px : 0, -1, 1),
  cy: t.cy + amount * 1.6 * clamp(Number.isFinite(py) ? py : 0, -1, 1),
})

const DEFAULT_NAV = [
  [{ label: "Home", route: "home" }, { label: "AI Tools", route: "ai-tools" }, { label: "Design", route: "design" }],
  [{ label: "Editing", route: "editing" }, { label: "Skills", route: "skills" }, { label: "Dashboard", route: "dashboard" }],
  [{ label: "Login", route: "login" }],
]

const DEFAULT_SOCIALS = [
  [{ label: "GitHub", href: "https://github.com" }, { label: "YouTube", href: "https://youtube.com" }],
  [{ label: "X / Twitter", href: "https://x.com" }, { label: "LinkedIn", href: "https://linkedin.com" }],
]

const DEFAULT_LEGAL = [{ label: "Legal" }, { label: "Privacy" }, { label: "Cookies" }]

const CSS =
  ".kwf{position:relative;isolation:isolate;overflow:hidden;container-type:inline-size;color:var(--kwf-ink);background:var(--kwf-deep);font-family:var(--kwf-sans);-webkit-font-smoothing:antialiased;text-transform:uppercase}" +
  ":where(.kwf) a{color:inherit;text-decoration:none}" +
  ":where(.kwf) button{font:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}" +
  ":where(.kwf) p,:where(.kwf) ul,:where(.kwf) h2,:where(.kwf) h3{margin:0;padding:0}" +
  ":where(.kwf) ul{list-style:none}" +
  ".kwf .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
  ".kwf-tile{position:absolute;inset:0;width:100%;height:100%;max-width:none;z-index:-1;display:block;pointer-events:none}" +
  ".kwf-in-wrap{position:relative;padding:1.6cqw 2.2cqw 1.4cqw}" +
  ".kwf-top{display:flex;justify-content:space-between;align-items:flex-start;gap:2cqw;min-height:10cqw}" +
  ".kwf-motto{font-size:clamp(20px,3.15cqw,52px);line-height:.94;font-weight:500;letter-spacing:-.012em}" +
  ".kwf-motto span{display:block}" +
  ".kwf-key{position:relative;flex:none;width:clamp(28px,3.15cqw,46px);height:clamp(54px,6.3cqw,92px);border-radius:clamp(6px,.8cqw,12px);background:var(--kwf-ink);color:var(--kwf-paper);overflow:hidden;display:grid;place-items:center;transition:transform .35s cubic-bezier(.2,.8,.2,1),border-radius .35s}" +
  ".kwf-key:hover{transform:translateY(-3px);border-radius:999px}" +
  ".kwf-key:active{transform:translateY(1px) scale(.96)}" +
  ".kwf-key svg{width:62%;height:auto;max-width:none;display:block;overflow:visible}" +
  ".kwf-key:hover svg,.kwf-key:focus-visible svg{animation:kwf-shoot .7s cubic-bezier(.6,0,.2,1)}" +
  ".kwf-key:focus-visible,.kwf-link:focus-visible{outline:2px solid var(--kwf-ink);outline-offset:3px}" +
  "@keyframes kwf-shoot{0%{transform:none}45%{transform:translateY(-160%)}46%{transform:translateY(160%)}100%{transform:none}}" +
  ".kwf-row{display:grid;grid-template-columns:29.8fr 50.2fr 18fr;gap:1.2cqw;font-size:clamp(10px,1.25cqw,16px);line-height:1.22;letter-spacing:-.005em}" +
  ".kwf-col h3{font-size:inherit;font-weight:700;margin-bottom:1.35em}" +
  ".kwf-cols{display:flex;gap:.55em 1.4em;flex-wrap:wrap}" +
  ".kwf-cols ul{display:flex;flex-direction:column;gap:.25em}" +
  ".kwf-addr p{white-space:pre}" +
  ".kwf-link{position:relative;display:inline-block;padding:0 .14em;margin:0 -.14em;transition:color .25s}" +
  ".kwf-link::before{content:'';position:absolute;inset:-.06em 0;background:var(--kwf-ink);transform:scaleX(0);transform-origin:right;transition:transform .35s cubic-bezier(.7,0,.2,1);z-index:-1}" +
  ".kwf-link:hover,.kwf-link:focus-visible{color:var(--kwf-surface)}" +
  ".kwf-link:hover::before,.kwf-link:focus-visible::before{transform:scaleX(1);transform-origin:left}" +
  ".kwf-word{display:block;width:100%;height:auto;max-width:none;margin-top:1.4cqw;overflow:hidden;touch-action:pan-y;cursor:default}" +
  ".kwf-word text{text-transform:none}" +
  ".kwf-l{transform:translateY(118%);transform-box:fill-box;transition:transform 1s cubic-bezier(.16,.9,.18,1);transition-delay:var(--kwf-d,0ms)}" +
  ".kwf-l path{transform-box:fill-box;transform-origin:50% 100%;cursor:pointer}" +
  ".kwf-shown .kwf-l{transform:none}" +
  ".kwf-fade{opacity:0;transform:translateY(10px);transition:opacity .8s ease,transform .8s cubic-bezier(.2,.8,.2,1);transition-delay:var(--kwf-d,0ms)}" +
  ".kwf-shown .kwf-fade{opacity:1;transform:none}" +
  ".kwf-bar{margin-top:1cqw;border:1px solid var(--kwf-ink);border-radius:clamp(8px,1.05cqw,16px);padding:.4cqw 1.15cqw;display:flex;align-items:center;gap:1.5cqw;font-size:clamp(9px,1.02cqw,13px)}" +
  ".kwf-copy{font-size:clamp(14px,1.85cqw,26px);letter-spacing:-.01em;white-space:nowrap}" +
  ".kwf-reg{flex:1;min-width:0}" +
  ".kwf-legal{display:flex;gap:.35em;white-space:nowrap}" +
  "@container (max-width: 720px){" +
  ".kwf-in-wrap{padding:16px}" +
  ".kwf-top{min-height:36cqw}" +
  ".kwf-motto{font-size:clamp(22px,7cqw,40px)}" +
  ".kwf-row{grid-template-columns:1fr 1fr;gap:24px 16px;font-size:12px}" +
  ".kwf-nav{grid-column:1 / -1;grid-row:2}" +
  ".kwf-col h3{margin-bottom:.9em}" +
  ".kwf-cols{gap:.4em 1.4em}" +
  ".kwf-word{margin-top:24px}" +
  ".kwf-bar{flex-wrap:wrap;gap:4px 14px;padding:10px 14px;margin-top:12px;font-size:10px}" +
  ".kwf-reg{flex-basis:100%;order:3}" +
  "}" +
  "@media (prefers-reduced-motion: reduce){" +
  ".kwf-l,.kwf-fade{transform:none;opacity:1;transition:none}" +
  ".kwf-key,.kwf-link,.kwf-link::before{transition:none}" +
  ".kwf-key:hover svg,.kwf-key:focus-visible svg{animation:none}" +
  "}"

const BOOST = 0.42

function LinkItem({ link, onLinkClick }) {
  const { label, href, route } = link
  const isExternal = Boolean(href && href.startsWith("http"))
  return (
    <a
      className="kwf-link"
      href={href || "#"}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      onClick={(e) => {
        if (!href || href === "#") e.preventDefault()
        onLinkClick?.(label, href, route)
      }}
    >
      {label}
    </a>
  )
}

export function KilnWordmarkFooter({
  brand = "Nexio",
  wordmark = "nexio",
  motto = ["Organize", "every link"],
  address = ["Nexio Creative Hub", "↳ Curated AI & Dev", "Workspace — Global"],
  navigationTitle = "Navigation",
  navigation = DEFAULT_NAV,
  followTitle = "Follow",
  socials = DEFAULT_SOCIALS,
  year = new Date().getFullYear(),
  registry = "Nexio Hub — Curated links, AI tools & creative assets",
  legal = DEFAULT_LEGAL,
  surface = "#2a49d6",
  deep = "#1a2f9e",
  ink = "#efe9dc",
  paper = "#1a2f9e",
  fontSans = '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif',
  weight = 0.85,
  lens = true,
  defaultTile = 3,
  onTileChange,
  onLinkClick,
  onBackToTop,
  className = "",
}) {
  const word = (wordmark ?? brand).toLowerCase()
  const drawn = supported(word)
  const lay = React.useMemo(() => layoutWord(drawn ? word : ""), [word, drawn])
  const centres = React.useMemo(() => lay.letters.map((l) => l.x + l.w / 2), [lay])
  const base = clamp(Number.isFinite(weight) ? weight : 1, 0.5, 1.4)

  const rootRef = React.useRef(null)
  const wordRef = React.useRef(null)
  const pathRefs = React.useRef([])
  const discRef = React.useRef(null)
  const slabRef = React.useRef(null)

  const [size, setSize] = React.useState({ w: 960, h: 540 })
  const [shown, setShown] = React.useState(false)
  const [tile, setTile] = React.useState(() => ((Math.trunc(defaultTile) % TILES.length) + TILES.length) % TILES.length || 0)

  const anim = React.useRef({
    k: [],
    kT: [],
    cur: { ...TILES[tile] },
    target: { ...TILES[tile] },
    lean: [0, 0],
    size: { w: 960, h: 540 },
    reduced: false,
    raf: 0,
    last: 0,
  })

  if (anim.current.k.length !== lay.letters.length) {
    anim.current.k = lay.letters.map(() => base)
    anim.current.kT = lay.letters.map(() => base)
  }

  const paint = React.useCallback(() => {
    const a = anim.current
    const { w, h } = a.size
    const d = discRef.current
    if (d) {
      d.setAttribute("cx", n1(a.cur.cx * w))
      d.setAttribute("cy", n1(a.cur.cy * h))
      d.setAttribute("rx", n1(a.cur.r * w))
      d.setAttribute("ry", n1(a.cur.r * w))
    }
    const s = slabRef.current
    if (s) {
      s.setAttribute("x", n1(a.cur.sx * w))
      s.setAttribute("width", n1(Math.max(0, a.cur.sw * w)))
    }
    lay.letters.forEach((l, i) => {
      const p = pathRefs.current[i]
      if (p) p.setAttribute("d", glyphPath(l.ch, a.k[i], l.x))
    })
  }, [lay])

  const kick = React.useCallback(() => {
    const a = anim.current
    if (a.raf) return
    a.last = 0
    const step = (now) => {
      const dt = a.last ? (now - a.last) / 1000 : 1 / 60
      a.last = now
      const snap = a.reduced
      let busy = false
      const goal = leanTile(a.target, a.lean[0], a.lean[1])
      for (const key of ["cx", "cy", "r", "sx", "sw"]) {
        const next = snap ? goal[key] : approach(a.cur[key], goal[key], 0.075, dt)
        a.cur[key] = Math.abs(next - goal[key]) < 1e-4 ? goal[key] : next
        if (a.cur[key] !== goal[key]) busy = true
      }
      for (let i = 0; i < a.k.length; i++) {
        const next = snap ? a.kT[i] : approach(a.k[i], a.kT[i], 0.16, dt)
        a.k[i] = Math.abs(next - a.kT[i]) < 1e-3 ? a.kT[i] : next
        if (a.k[i] !== a.kT[i]) busy = true
      }
      paint()
      a.raf = busy ? requestAnimationFrame(step) : 0
    }
    a.raf = requestAnimationFrame(step)
  }, [paint])

  React.useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const a = anim.current
    const mq = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null
    a.reduced = !!mq?.matches
    const onMq = () => {
      a.reduced = !!mq?.matches
    }
    mq?.addEventListener("change", onMq)

    const ro = new ResizeObserver(([entry]) => {
      const w = Math.max(1, Math.round(entry.contentRect.width))
      const h = Math.max(1, Math.round(entry.contentRect.height))
      a.size = { w, h }
      setSize((s) => (s.w === w && s.h === h ? s : { w, h }))
    })
    ro.observe(el)

    let io = null
    if (typeof IntersectionObserver === "function") {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setShown(true)
            io?.disconnect()
          }
        },
        { threshold: 0.15 },
      )
      io.observe(el)
    } else setShown(true)

    return () => {
      ro.disconnect()
      io?.disconnect()
      mq?.removeEventListener("change", onMq)
      cancelAnimationFrame(a.raf)
      a.raf = 0
    }
  }, [])

  React.useLayoutEffect(() => {
    paint()
  }, [size, paint])

  React.useEffect(() => {
    const a = anim.current
    a.kT = a.kT.map(() => base)
    kick()
  }, [base, kick])

  const turnTile = () => {
    const i = nextTile(tile)
    setTile(i)
    anim.current.target = { ...TILES[i] }
    kick()
    onTileChange?.(i)
  }

  const onRootMove = (e) => {
    if (e.pointerType === "touch") return
    const r = e.currentTarget.getBoundingClientRect()
    anim.current.lean = [((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1]
    kick()
  }
  const onRootLeave = () => {
    anim.current.lean = [0, 0]
    kick()
  }
  const onRootClick = (e) => {
    if (e.target.closest("a,button,.kwf-word")) return
    if (window.getSelection?.()?.toString()) return
    turnTile()
  }

  const vbH = lay.bottom - lay.top
  const onWordMove = (e) => {
    if (!lens || !lay.width) return
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * lay.width
    anim.current.kT = lensWeights(centres, x, base, BOOST, 150)
    kick()
  }
  const onWordLeave = () => {
    anim.current.kT = lensWeights(centres, null, base, BOOST, 150)
    kick()
  }
  const stamp = (i) => {
    const a = anim.current
    a.k[i] = Math.min(1.6, a.k[i] + 0.55)
    kick()
    const p = pathRefs.current[i]
    if (p && !a.reduced && typeof p.animate === "function") {
      p.animate(
        [
          { transform: "none" },
          { transform: "scale(1.05, 0.8)", offset: 0.25 },
          { transform: "scale(0.98, 1.05)", offset: 0.6 },
          { transform: "none" },
        ],
        { duration: 620, easing: "cubic-bezier(.3,.7,.3,1)" },
      )
    }
  }

  const backToTop = () => {
    if (onBackToTop) return onBackToTop()
    const doc = rootRef.current?.ownerDocument
    const scroller = doc?.scrollingElement
    scroller?.scrollTo({ top: 0, behavior: anim.current.reduced ? "auto" : "smooth" })
  }

  const t = anim.current.cur
  const vars = {
    "--kwf-surface": surface,
    "--kwf-deep": deep,
    "--kwf-ink": ink,
    "--kwf-paper": paper,
    "--kwf-sans": fontSans,
  }

  let delay = 0
  const fade = () => ({ "--kwf-d": (delay += 45) + "ms" })

  return (
    <footer
      ref={rootRef}
      className={"kwf" + (shown ? " kwf-shown" : "") + (className ? " " + className : "")}
      style={vars}
      onPointerMove={onRootMove}
      onPointerLeave={onRootLeave}
      onClick={onRootClick}
    >
      <style>{CSS}</style>

      <svg className="kwf-tile" viewBox={"0 0 " + size.w + " " + size.h} preserveAspectRatio="none" aria-hidden="true">
        <ellipse ref={discRef} cx={n1(t.cx * size.w)} cy={n1(t.cy * size.h)} rx={n1(t.r * size.w)} ry={n1(t.r * size.w)} fill={surface} />
        <rect ref={slabRef} x={n1(t.sx * size.w)} y={0} width={n1(Math.max(0, t.sw * size.w))} height={size.h} fill={surface} />
      </svg>

      <div className="kwf-in-wrap">
        <div className="kwf-top">
          <h2 className="kwf-motto kwf-fade" style={fade()}>
            {motto.map((line, i) => (
              <span key={i}>{line}</span>
            ))}
          </h2>
          <button type="button" className="kwf-key kwf-fade" style={fade()} aria-label="Back to top" onClick={backToTop}>
            <svg viewBox="0 0 24 34" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M12 33V2M2 12 12 2l10 10" />
            </svg>
          </button>
        </div>

        <div className="kwf-row">
          <div className="kwf-col kwf-addr kwf-fade" style={fade()}>
            <h3>{brand}</h3>
            {address.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
          <nav className="kwf-col kwf-nav kwf-fade" style={fade()} aria-label={navigationTitle}>
            <h3>{navigationTitle}</h3>
            <div className="kwf-cols">
              {navigation.map((col, i) => (
                <ul key={i}>
                  {col.map((link) => (
                    <li key={link.label}>
                      <LinkItem link={link} onLinkClick={onLinkClick} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </nav>
          <div className="kwf-col kwf-fade" style={fade()}>
            <h3>{followTitle}</h3>
            <div className="kwf-cols">
              {socials.map((col, i) => (
                <ul key={i}>
                  {col.map((link) => (
                    <li key={link.label}>
                      <LinkItem link={link} onLinkClick={onLinkClick} />
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>

        <p className="sr-only">{word}</p>
        {drawn ? (
          <svg
            ref={wordRef}
            className="kwf-word"
            viewBox={"0 0 " + lay.width + " " + vbH}
            aria-hidden="true"
            onPointerMove={onWordMove}
            onPointerLeave={onWordLeave}
          >
            {lay.letters.map((l, i) => (
              <g key={i + l.ch} className="kwf-l" style={{ "--kwf-d": 140 + i * 70 + "ms" }}>
                <path
                  ref={(el) => {
                    pathRefs.current[i] = el
                  }}
                  d={glyphPath(l.ch, anim.current.k[i] ?? base, l.x)}
                  fill={ink}
                  onClick={() => stamp(i)}
                />
              </g>
            ))}
          </svg>
        ) : (
          <svg className="kwf-word" viewBox="0 0 1000 200" aria-hidden="true">
            <text x="0" y="168" textLength="1000" lengthAdjust="spacingAndGlyphs" fontSize="200" fontWeight="900" fill={ink} style={{ fontFamily: fontSans }}>
              {word}
            </text>
          </svg>
        )}

        <div className="kwf-bar kwf-fade" style={fade()}>
          <p className="kwf-copy">
            ©{year} {brand}
          </p>
          <p className="kwf-reg">{registry}</p>
          <p className="kwf-legal">
            {legal.map((link, i) => (
              <React.Fragment key={link.label}>
                {i > 0 && <span aria-hidden="true">—</span>}
                <LinkItem link={link} onLinkClick={onLinkClick} />
              </React.Fragment>
            ))}
          </p>
        </div>
      </div>
    </footer>
  )
}

export default function Footer({ onNavigate }) {
  const handleLinkClick = (_label, _href, route) => {
    if (route && typeof onNavigate === "function") {
      onNavigate(route)
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  return <KilnWordmarkFooter onLinkClick={handleLinkClick} />
}
