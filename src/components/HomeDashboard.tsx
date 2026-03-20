import { useState, useEffect, useRef } from 'react';
import {
  BookOpen, Map, GitBranch, Clock, Layout,
  ArrowRight, ChevronDown, Shield, Server, Zap, Layers,
  Globe, Feather, Compass, Flame, Star,
} from 'lucide-react';

type FeatureId = 'lore' | 'map' | 'graph' | 'timeline' | 'board';

interface Props {
  onEnter: () => void;
  onOpenFeature: (f: FeatureId) => void;
}

const FEATURES = [
  {
    id: 'lore' as FeatureId,
    Icon: Feather,
    color: '#7c5cfc',
    glow: 'rgba(124,92,252,.2)',
    img: './subject2.png',
    title: 'Lore Engine',
    label: 'Articles & Wiki',
    desc: 'A full rich-text editor with headings, tables, blockquotes and code blocks. Secret GM-only sections, RPG stat blocks, and wiki-style cross-links that weave your world into a living tapestry.',
    chips: ['Rich Text', 'GM Secrets', 'Stat Blocks', 'Cross-linking', 'Auto-save'],
  },
  {
    id: 'map' as FeatureId,
    Icon: Compass,
    color: '#10b981',
    glow: 'rgba(16,185,129,.2)',
    img: './subject1.png',
    title: 'Cartography',
    label: 'Interactive Maps',
    desc: 'Upload any image and drop pins directly onto it. Each pin links to an article. Nest maps inside maps — continents contain regions, regions contain cities, cities contain dungeons.',
    chips: ['Any Image', 'Linked Pins', 'Nested Maps', 'Zoom & Pan'],
  },
  {
    id: 'graph' as FeatureId,
    Icon: GitBranch,
    color: '#f97316',
    glow: 'rgba(249,115,22,.2)',
    img: './subject5.png',
    title: 'Knowledge Graph',
    label: 'Connection Network',
    desc: 'Every cross-link you write becomes a node and edge in a live force-directed graph. See the shape of your world — clusters of characters, isolated secrets, dense history.',
    chips: ['Live Graph', 'Auto-edges', 'Click Navigation', 'Force Layout'],
  },
  {
    id: 'timeline' as FeatureId,
    Icon: Clock,
    color: '#38bdf8',
    glow: 'rgba(56,189,248,.2)',
    img: './subject4.png',
    title: 'Chronicles',
    label: 'Historical Timeline',
    desc: 'Add a date to any article and it appears on your timeline automatically. Works with any calendar system — real or fictional. Filter by era, faction, or article type.',
    chips: ['Any Calendar', 'Auto-sorted', 'Era Filters', 'Visual Layout'],
  },
  {
    id: 'board' as FeatureId,
    Icon: Layout,
    color: '#e879f9',
    glow: 'rgba(232,121,249,.2)',
    img: './subject6.png',
    title: 'Concept Board',
    label: 'Spatial Canvas',
    desc: 'An infinite whiteboard where articles become draggable cards. Lay out plot structures, family trees, faction maps — anything that benefits from space and adjacency.',
    chips: ['Infinite Canvas', 'Drag & Drop', 'Persistent', 'Full-text'],
  },
];

const SHOWCASE = [
  { img: './subject3.png', title: 'Bestiary', sub: 'Creatures documented' },
  { img: './subject4.png', title: 'Flora & Ecology', sub: 'Living world' },
  { img: './subject6.png', title: 'Ancient Territories', sub: 'Mapped & charted' },
];

export function HomeDashboard({ onEnter, onOpenFeature }: Props) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTimeout(() => setReady(true), 80);
  }, []);

  useEffect(() => {
    const fn = (e: MouseEvent) => {
      if (!heroRef.current) return;
      const r = heroRef.current.getBoundingClientRect();
      setMouse({ x: (e.clientX - r.left) / r.width - .5, y: (e.clientY - r.top) / r.height - .5 });
    };
    window.addEventListener('mousemove', fn);
    return () => window.removeEventListener('mousemove', fn);
  }, []);

  const F = FEATURES[active];
  const FIcon = F.Icon;

  return (
    <div
      ref={pageRef}
      style={{
        height: '100vh', overflowY: 'auto', overflowX: 'hidden',
        background: '#07070f', color: 'var(--text-2)',
        fontFamily: 'var(--font-sans)',
        scrollBehavior: 'smooth',
      }}
    >
      <style>{`
        @keyframes gradient-drift {
          0% { background-position: 0% 50%; }
          100% { background-position: 200% 50%; }
        }
        @keyframes glow-pulse {
          0%, 100% { opacity: .25; }
          50% { opacity: .55; }
        }
        @keyframes rise {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }

        .cta-primary {
          display: inline-flex; align-items: center; gap: 10px;
          padding: 14px 32px; font-family: var(--font-sans);
          font-size: 14px; font-weight: 600; letter-spacing: .04em;
          color: #fff; background: var(--accent);
          border: none; border-radius: 8px; cursor: pointer;
          box-shadow: 0 0 0 1px rgba(255,255,255,.1) inset, 0 8px 24px rgba(124,92,252,.4);
          transition: all .2s;
        }
        .cta-primary:hover {
          background: var(--accent-hover);
          transform: translateY(-2px);
          box-shadow: 0 0 0 1px rgba(255,255,255,.12) inset, 0 14px 32px rgba(124,92,252,.55);
        }
        .cta-primary:active { transform: translateY(0); }

        .cta-ghost {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 13px 24px; font-family: var(--font-sans);
          font-size: 13px; font-weight: 400;
          color: rgba(var(--accent-rgb), .5);
          background: transparent;
          border: 1px solid rgba(var(--accent-rgb), .15);
          border-radius: 8px; cursor: pointer; transition: all .18s;
        }
        .cta-ghost:hover {
          color: rgba(176,159,255,.85);
          border-color: rgba(var(--accent-rgb), .35);
        }

        .feat-item {
          display: flex; align-items: center; gap: 14px;
          padding: 14px 16px; border-radius: 10px;
          cursor: pointer; border: 1px solid transparent;
          transition: all .2s; position: relative; margin-bottom: 3px;
        }
        .feat-item:hover { background: rgba(255,255,255,.03); }
        .feat-item.f-active {
          background: rgba(255,255,255,.04);
          border-color: rgba(255,255,255,.07);
        }

        .chip {
          display: inline-block; padding: 3px 9px;
          border-radius: 4px; font-size: 10px; font-weight: 500;
          letter-spacing: .09em; text-transform: uppercase;
          border: 1px solid rgba(255,255,255,.07);
          color: rgba(176,159,255,.3);
        }

        .showcase-card {
          flex: 1; border-radius: 10px; overflow: hidden;
          border: 1px solid rgba(255,255,255,.06);
          position: relative; height: 220px; cursor: pointer;
          transition: transform .35s, box-shadow .35s, border-color .35s;
        }
        .showcase-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 28px 56px rgba(0,0,0,.6);
          border-color: rgba(255,255,255,.12);
        }
        .showcase-card:hover .sc-bg { filter: brightness(.55) saturate(.8) !important; }

        .stat-card {
          flex: 1; padding: 22px; border-radius: 12px;
          background: rgba(255,255,255,.02);
          border: 1px solid rgba(255,255,255,.05);
          text-align: center;
        }
      `}</style>

      {/* ═══ HERO ════════════════════════════════════════════ */}
      <div
        ref={heroRef}
        style={{ position: 'relative', height: '100vh', minHeight: 640, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
      >
        {/* Background image with parallax */}
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: 'url("./subject1.png")',
          backgroundSize: 'cover', backgroundPosition: 'center',
          transform: `scale(1.1) translate(${mouse.x * -14}px, ${mouse.y * -10}px)`,
          transition: 'transform .12s ease-out',
          filter: 'brightness(.1) saturate(.3)',
        }} />

        {/* Radial vignette */}
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 60% at 50% 44%, rgba(124,92,252,.1), transparent 65%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, rgba(7,7,15,.6) 0%, transparent 20%, transparent 55%, #07070f 100%)' }} />

        {/* Floating orbs */}
        {[
          { l: '8%', t: '18%', s: 320, c: '#7c5cfc', d: '0s' },
          { l: '72%', t: '10%', s: 280, c: '#6d28d9', d: '5s' },
          { l: '78%', t: '65%', s: 200, c: '#4338ca', d: '9s' },
          { l: '18%', t: '72%', s: 180, c: '#7c5cfc', d: '3s' },
        ].map((o, i) => (
          <div key={i} style={{
            position: 'absolute', left: o.l, top: o.t,
            width: o.s, height: o.s, borderRadius: '50%',
            background: `radial-gradient(circle, ${o.c}14, transparent 70%)`,
            animation: `glow-pulse 14s ${o.d} ease-in-out infinite`,
            pointerEvents: 'none',
          }} />
        ))}

        {/* Hero content */}
        <div style={{
          position: 'relative', zIndex: 10, maxWidth: 820,
          padding: '0 48px', textAlign: 'center',
          opacity: ready ? 1 : 0, transition: 'opacity 1.2s ease .1s',
        }}>

          {/* Badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 8,
            marginBottom: 32, padding: '6px 16px',
            border: '1px solid rgba(124,92,252,.2)', borderRadius: 4,
            background: 'rgba(124,92,252,.07)',
            animation: 'rise .7s .2s both',
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#7c5cfc', animation: 'glow-pulse 2.5s ease-in-out infinite' }} />
            <span style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(167,139,250,.6)', fontWeight: 500 }}>
              Worldbuilding Studio — v2
            </span>
          </div>

          {/* Title */}
          <h1 style={{
            fontSize: 'clamp(48px,7.5vw,90px)', fontWeight: 800,
            lineHeight: 1.05, letterSpacing: '-.04em',
            color: '#f0eeff', margin: '0 0 6px',
            fontFamily: 'var(--font-display)',
            animation: 'rise .7s .28s both',
          }}>
            Build worlds.
          </h1>
          <h1 style={{
            fontSize: 'clamp(48px,7.5vw,90px)', fontWeight: 300,
            lineHeight: 1.05, letterSpacing: '-.04em',
            margin: '0 0 40px', fontFamily: 'var(--font-display)',
            background: 'linear-gradient(115deg,#c4b5fd 0%,#a78bfa 30%,#6366f1 58%,#38bdf8 82%)',
            backgroundSize: '200%', backgroundClip: 'text',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            animation: 'gradient-drift 8s linear infinite, rise .7s .34s both',
          }}>
            Connect everything.
          </h1>

          <p style={{
            fontSize: 16, fontWeight: 300, lineHeight: 1.9,
            color: 'rgba(200,190,255,.45)', maxWidth: 480, margin: '0 auto 48px',
            animation: 'rise .7s .4s both',
          }}>
            A desktop workspace for authors, game masters, and storytellers.
            Write lore, draw maps, track history — your entire world, offline and yours.
          </p>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', animation: 'rise .7s .48s both' }}>
            <button className="cta-primary" onClick={onEnter}>
              Open Studio <ArrowRight size={14} />
            </button>
            <button
              className="cta-ghost"
              onClick={() => pageRef.current?.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
            >
              See features <ChevronDown size={13} />
            </button>
          </div>

          {/* Feature tags */}
          <div style={{ display: 'flex', gap: 28, marginTop: 56, flexWrap: 'wrap', justifyContent: 'center', animation: 'rise .7s .56s both' }}>
            {[
              { Icon: Shield, t: 'Fully offline' },
              { Icon: Server, t: 'No cloud required' },
              { Icon: Zap, t: 'AI semantic search' },
              { Icon: Layers, t: 'Unlimited worlds' },
              { Icon: Globe, t: 'Cross-platform' },
            ].map(({ Icon, t }, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Icon size={12} color="rgba(99,102,241,.5)" strokeWidth={1.5} />
                <span style={{ fontSize: 12, color: 'rgba(140,130,200,.35)', letterSpacing: '.02em' }}>{t}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div
          onClick={() => pageRef.current?.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
          style={{
            position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
            opacity: .25, cursor: 'pointer', animation: 'float 3s ease-in-out infinite',
          }}
        >
          <div style={{ width: 1, height: 28, background: 'linear-gradient(to bottom, transparent, #6366f1)' }} />
          <ChevronDown size={14} color="#6366f1" />
        </div>
      </div>

      {/* ═══ STATS BAR ═══════════════════════════════════════ */}
      <div style={{ padding: '0 8% 0', background: '#07070f' }}>
        <div style={{ borderTop: '1px solid rgba(255,255,255,.05)', borderBottom: '1px solid rgba(255,255,255,.05)', padding: '28px 0', display: 'flex', gap: 0, justifyContent: 'space-around' }}>
          {[
            { val: '5', label: 'Integrated Tools' },
            { val: '∞', label: 'Articles per World' },
            { val: '100%', label: 'Offline Capable' },
            { val: 'AI', label: 'Semantic Search' },
          ].map((s, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: 28, fontWeight: 800, fontFamily: 'var(--font-display)',
                color: 'var(--text-1)', letterSpacing: '-.03em', lineHeight: 1,
                marginBottom: 6,
              }}>{s.val}</div>
              <div style={{ fontSize: 11, color: 'var(--text-4)', letterSpacing: '.1em', textTransform: 'uppercase', fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ FEATURES ════════════════════════════════════════ */}
      <div style={{ padding: '90px 8% 80px', background: '#07070f' }}>
        <div style={{ marginBottom: 64 }}>
          <div style={{ fontSize: 10, letterSpacing: '.26em', textTransform: 'uppercase', color: 'rgba(99,102,241,.5)', marginBottom: 16, fontWeight: 500 }}>
            What's Inside
          </div>
          <h2 style={{
            fontSize: 'clamp(32px,4vw,52px)', fontWeight: 700, lineHeight: 1.1,
            letterSpacing: '-.03em', color: '#f0ecff', margin: 0,
            fontFamily: 'var(--font-display)',
          }}>
            Five tools.<br />
            <span style={{ color: 'rgba(167,139,250,.45)', fontWeight: 300 }}>One connected workspace.</span>
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: 60, alignItems: 'start' }}>

          {/* Feature list */}
          <div>
            {FEATURES.map((f, i) => {
              const Icon = f.Icon;
              const isActive = active === i;
              return (
                <div
                  key={f.id}
                  className={`feat-item${isActive ? ' f-active' : ''}`}
                  onClick={() => setActive(i)}
                >
                  {isActive && (
                    <div style={{
                      position: 'absolute', left: 0, top: '22%', bottom: '22%',
                      width: 2, borderRadius: 2, background: f.color,
                    }} />
                  )}
                  <div style={{
                    width: 38, height: 38, borderRadius: 9, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: isActive ? `${f.color}18` : 'rgba(255,255,255,.03)',
                    border: `1px solid ${isActive ? f.color + '30' : 'rgba(255,255,255,.06)'}`,
                    transition: 'all .2s',
                  }}>
                    <Icon size={15} color={isActive ? f.color : 'rgba(140,130,200,.25)'} strokeWidth={1.5} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 13, fontWeight: isActive ? 600 : 400,
                      color: isActive ? '#f0ecff' : 'rgba(140,130,200,.4)',
                      marginBottom: 2, transition: 'all .2s',
                    }}>
                      {f.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'rgba(100,90,160,.4)', letterSpacing: '.02em' }}>
                      {f.label}
                    </div>
                  </div>
                  <ArrowRight size={12} color={isActive ? f.color : 'transparent'} style={{ flexShrink: 0, transition: 'color .2s' }} />
                </div>
              );
            })}
          </div>

          {/* Feature preview panel */}
          <div style={{ position: 'sticky', top: 36 }}>
            <div style={{
              borderRadius: 12, overflow: 'hidden', background: '#0e1220',
              border: `1px solid ${F.color}20`,
              boxShadow: `0 0 60px -20px ${F.color}18`,
              transition: 'border-color .4s, box-shadow .4s',
            }}>
              {/* Image */}
              <div style={{ position: 'relative', height: 240, overflow: 'hidden', background: `radial-gradient(ellipse at 50% 80%, ${F.color}10, transparent 70%)` }}>
                <div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url("${F.img}")`,
                  backgroundSize: 'cover', backgroundPosition: 'center',
                  filter: 'brightness(.3) saturate(.6)',
                  transition: 'all .4s',
                }} />
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to bottom, transparent 40%, #0e1220 100%)` }} />
                {/* Grid overlay */}
                <div style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: 'linear-gradient(rgba(255,255,255,.015) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.015) 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }} />
                {/* Label */}
                <div style={{
                  position: 'absolute', top: 14, left: 14,
                  display: 'flex', alignItems: 'center', gap: 8, padding: '5px 12px',
                  background: 'rgba(7,7,15,.8)', border: `1px solid ${F.color}22`, borderRadius: 5,
                }}>
                  <FIcon size={12} color={F.color} strokeWidth={1.5} />
                  <span style={{ fontSize: 11, fontWeight: 500, color: F.color, letterSpacing: '.06em' }}>{F.title}</span>
                </div>
              </div>

              {/* Content */}
              <div style={{ padding: '22px 24px 26px' }}>
                <div style={{ fontSize: 10, letterSpacing: '.2em', textTransform: 'uppercase', color: F.color, marginBottom: 10, fontWeight: 500, opacity: .8 }}>
                  {F.label}
                </div>
                <p style={{ fontSize: 14, lineHeight: 1.8, color: 'rgba(190,180,255,.45)', margin: '0 0 18px', fontWeight: 300 }}>
                  {F.desc}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 22 }}>
                  {F.chips.map(c => <span key={c} className="chip">{c}</span>)}
                </div>
                <button
                  onClick={() => onOpenFeature(F.id)}
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: 9,
                    padding: '9px 20px', background: 'var(--accent)', border: 'none',
                    borderRadius: 6, color: '#fff', fontSize: 13, fontWeight: 600,
                    cursor: 'pointer', letterSpacing: '.03em', transition: 'all .18s',
                    fontFamily: 'var(--font-sans)',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--accent-hover)'; e.currentTarget.style.gap = '13px'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--accent)'; e.currentTarget.style.gap = '9px'; }}
                >
                  Open {F.title} <ArrowRight size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ═══ SHOWCASE GALLERY ════════════════════════════════ */}
      <div style={{ padding: '0 8% 90px', background: '#07070f' }}>
        <div style={{ marginBottom: 32 }}>
          <div style={{ fontSize: 10, letterSpacing: '.26em', textTransform: 'uppercase', color: 'rgba(99,102,241,.4)', marginBottom: 12, fontWeight: 500 }}>
            Your World Awaits
          </div>
          <h3 style={{ fontSize: 26, fontWeight: 700, fontFamily: 'var(--font-display)', color: '#f0ecff', letterSpacing: '-.02em', margin: 0 }}>
            From concept to chronicle
          </h3>
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          {SHOWCASE.map((item, i) => (
            <div key={i} className="showcase-card" onClick={onEnter}>
              <div
                className="sc-bg"
                style={{
                  position: 'absolute', inset: 0,
                  backgroundImage: `url("${item.img}")`,
                  backgroundSize: 'cover', backgroundPosition: 'center',
                  filter: 'brightness(.35) saturate(.6)', transition: 'filter .35s',
                }}
              />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(7,7,15,.95) 0%, transparent 55%)' }} />
              <div style={{ position: 'absolute', bottom: 16, left: 18 }}>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#f0ecff', marginBottom: 4, letterSpacing: '-.01em', fontFamily: 'var(--font-display)' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'rgba(140,130,200,.35)' }}>
                  {item.sub}
                </div>
              </div>
              <div style={{
                position: 'absolute', top: 14, right: 14,
                width: 28, height: 28, borderRadius: '50%',
                background: 'rgba(124,92,252,.15)', border: '1px solid rgba(124,92,252,.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <ArrowRight size={11} color="rgba(167,139,250,.7)" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ PHILOSOPHY / WHY ════════════════════════════════ */}
      <div style={{ padding: '0 8% 90px', background: '#07070f' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
          {[
            {
              Icon: Flame,
              color: '#f97316',
              title: 'Designed for Depth',
              desc: 'Not a simple note-taking app. WorldForge is built for the complexity of fictional universes — with nested categories, linked entities, and semantic search.',
            },
            {
              Icon: Star,
              color: '#fbbf24',
              title: 'Your Data, Your Rules',
              desc: 'Everything is stored locally in a SQLite database on your machine. No subscription, no cloud dependency, no data mining. Full offline capability.',
            },
            {
              Icon: Globe,
              color: '#38bdf8',
              title: 'Built for Storytellers',
              desc: 'Whether you\'re a novelist, a TTRPG game master, or a game designer — WorldForge adapts to your workflow with templates and flexible structure.',
            },
          ].map(({ Icon, color, title, desc }, i) => (
            <div key={i} style={{
              padding: '28px', borderRadius: 12,
              background: 'rgba(255,255,255,.02)',
              border: '1px solid rgba(255,255,255,.05)',
              transition: 'border-color .2s, background .2s',
            }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = `${color}28`;
                e.currentTarget.style.background = `${color}06`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,.05)';
                e.currentTarget.style.background = 'rgba(255,255,255,.02)';
              }}
            >
              <div style={{
                width: 38, height: 38, borderRadius: 9, marginBottom: 18,
                background: `${color}14`, border: `1px solid ${color}28`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Icon size={16} color={color} strokeWidth={1.5} />
              </div>
              <div style={{ fontSize: 14, fontWeight: 600, color: '#f0ecff', marginBottom: 10, fontFamily: 'var(--font-display)' }}>
                {title}
              </div>
              <div style={{ fontSize: 12, color: 'rgba(140,130,200,.45)', lineHeight: 1.75, fontWeight: 300 }}>
                {desc}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ═══ FINAL CTA ═══════════════════════════════════════ */}
      <div style={{ padding: '96px 8%', textAlign: 'center', background: '#05050d', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url("./subject5.png")', backgroundSize: 'cover', backgroundPosition: 'center', opacity: .04, filter: 'blur(12px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 700, height: 700, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,92,252,.06), transparent 60%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ fontSize: 10, letterSpacing: '.28em', textTransform: 'uppercase', color: 'rgba(99,102,241,.4)', marginBottom: 24, fontWeight: 500 }}>
            Ready when you are
          </div>
          <h2 style={{
            fontSize: 'clamp(38px,5.5vw,68px)', fontWeight: 800, lineHeight: 1.08,
            letterSpacing: '-.03em', color: '#f0ecff', margin: '0 0 18px',
            fontFamily: 'var(--font-display)',
          }}>
            Your world is waiting.
          </h2>
          <p style={{ fontSize: 14, fontWeight: 300, color: 'rgba(160,150,220,.35)', margin: '0 auto 44px', maxWidth: 380, lineHeight: 1.85 }}>
            Fully offline. No account. No subscription.<br />Just your imagination, organized.
          </p>
          <button className="cta-primary" onClick={onEnter} style={{ fontSize: 14, padding: '15px 44px' }}>
            Enter the Studio <ArrowRight size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}