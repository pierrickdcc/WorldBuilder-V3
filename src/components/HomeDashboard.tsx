<<<<<<< HEAD
import { BookOpen, Presentation, ChevronDown, Shield } from 'lucide-react';

interface HomeDashboardProps {
  onEnter: () => void;
}

export function HomeDashboard({ onEnter }: HomeDashboardProps) {
  return (
    <div style={{ height: '100%', overflowY: 'auto', backgroundColor: 'var(--bg-base)', scrollBehavior: 'smooth' }}>
      {/* Hero Section */}
      <div style={{
        position: 'relative',
        height: '100vh',
        minHeight: '600px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center', /* Centered layout */
        padding: '0', /* Remove side padding to keep it centered perfectly */
        overflow: 'hidden'
      }}>
        {/* Background Map Image */}
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'url("./subject1.png")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          opacity: 0.6,
          transform: 'scale(1.05)',
          animation: 'slowPan 30s infinite alternate ease-in-out',
          zIndex: 0
        }} />
        
        {/* Gradient Overlays for depth and text legibility */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 50% 50%, rgba(5,5,10,0.85) 0%, rgba(5,5,10,0.4) 50%, transparent 100%)',
          zIndex: 1
        }} />
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(0deg, var(--bg-base) 0%, rgba(0,0,0,0.5) 70%, transparent 100%)',
          zIndex: 1
        }} />

        {/* Hero Content */}
        <div style={{ position: 'relative', zIndex: 2, maxWidth: '900px', margin: '0 auto', textAlign: 'center', transform: 'translateY(-20px)', animation: 'fadeInUp 1s ease-out', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h1 style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '4.8rem',
            fontWeight: 800,
            lineHeight: 1.1,
            color: 'var(--text-primary)',
            textShadow: '0 4px 40px rgba(0,0,0,0.8)',
            marginBottom: '1.5rem',
            letterSpacing: '-0.03em'
          }}>
            Forge your reality.<br />
            <span style={{ color: 'var(--accent-secondary)', textShadow: '0 0 20px var(--accent-secondary-glow)' }}>Master your Universe.</span><br />
            <span style={{ color: 'var(--accent-color)', textShadow: '0 0 20px var(--accent-glow)' }}>Become the Architect.</span>
          </h1>
          <p style={{
            fontSize: '1.35rem',
            color: 'var(--text-secondary)',
            marginBottom: '2.5rem',
            maxWidth: '650px',
            textShadow: '0 2px 10px rgba(0,0,0,0.9)',
            lineHeight: 1.6
          }}>
            The ultimate offline-first toolset for visionaries. Organize lore, link ideas dynamically, map out kingdoms, and forge campaigns seamlessly.
          </p>
          
          <div style={{ display: 'flex', gap: '20px', alignItems: 'center', justifyContent: 'center' }}>
            <button
              onClick={onEnter}
              className="glass-button"
              style={{
                padding: '18px 42px',
                fontSize: '1.25rem',
                fontWeight: 700,
                background: 'linear-gradient(135deg, var(--accent-color), #a21caf)',
                color: 'white',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                cursor: 'pointer',
                boxShadow: '0 10px 30px var(--accent-glow), inset 0 2px 4px rgba(255,255,255,0.3)',
                transition: 'all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px) scale(1.02)';
                e.currentTarget.style.boxShadow = '0 15px 40px var(--accent-glow), inset 0 2px 4px rgba(255,255,255,0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = '0 10px 30px var(--accent-glow), inset 0 2px 4px rgba(255,255,255,0.3)';
              }}
            >
              Enter Studio <Shield size={20} />
            </button>
            <a href="#discover" style={{
              color: 'var(--text-primary)',
              fontSize: '1.1rem',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              borderRadius: '8px',
              transition: 'background 0.2s',
              cursor: 'pointer'
            }}
            onClick={(e) => {
              e.preventDefault();
              document.getElementById('discover')?.scrollIntoView({ behavior: 'smooth' });
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div style={{
          position: 'absolute',
          bottom: '40px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 5,
          color: 'var(--text-secondary)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          animation: 'bounce 2s infinite',
          opacity: 0.7,
          cursor: 'pointer'
        }}
        onClick={() => document.getElementById('discover')?.scrollIntoView({ behavior: 'smooth' })}
        >
          <span style={{ fontSize: '0.85rem', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 600 }}>Scroll</span>
          <ChevronDown size={28} style={{ color: 'var(--accent-secondary)' }} />
        </div>
      </div>

      <style>
        {`
          @keyframes bounce {
            0%, 20%, 50%, 80%, 100% { transform: translateY(0) translateX(-50%); }
            40% { transform: translateY(-10px) translateX(-50%); }
            60% { transform: translateY(-5px) translateX(-50%); }
          }
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(-20px); }
          }
        `}
      </style>

      {/* Feature Grids */}
      <div id="discover" style={{ padding: '6rem 10%', position: 'relative', zIndex: 10, background: 'var(--bg-base)' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <h2 style={{
            fontSize: '2.5rem',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            margin: 0
          }}>
            Discover Your Universe
          </h2>
          <div style={{ height: '4px', width: '60px', background: 'var(--accent-color)', margin: '1rem auto', borderRadius: '2px', boxShadow: '0 0 10px var(--accent-glow)' }} />
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto' }}>Everything you need to build intricate worlds and tell compelling stories, all in one powerful dashboard.</p>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          
          {/* Card 1: Flora / Subject 2 */}
          <div className="glass-card" style={{
            borderRadius: '16px',
            overflow: 'hidden',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-secondary)',
            display: 'flex',
            flexDirection: 'column',
            transition: 'transform 0.3s, box-shadow 0.3s',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 10px 40px rgba(0,0,0,0.5)';
            e.currentTarget.style.borderColor = 'var(--success-color)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
            e.currentTarget.style.borderColor = 'var(--border-color)';
          }}>
            <div style={{ height: '200px', backgroundImage: 'url("./subject2.png")', backgroundSize: 'cover', backgroundPosition: 'center', borderBottom: '1px solid var(--border-color)' }} />
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <BookOpen style={{ color: 'var(--success-color)' }} size={24} />
                <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', margin: 0 }}>Flora & Botany</h3>
              </div>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Document the magical and mundane vegetative life across your landscapes. From medicinal herbs to carnivorous man-eaters.
              </p>
            </div>
          </div>

          {/* Card 2: Fauna / Subject 3 */}
          <div className="glass-card" style={{
            borderRadius: '16px',
            overflow: 'hidden',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-secondary)',
            display: 'flex',
            flexDirection: 'column',
            transition: 'transform 0.3s, box-shadow 0.3s',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 10px 40px rgba(0,0,0,0.5)';
            e.currentTarget.style.borderColor = 'var(--danger-color)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
            e.currentTarget.style.borderColor = 'var(--border-color)';
          }}>
            <div style={{ height: '200px', backgroundImage: 'url("./subject3.png")', backgroundSize: 'cover', backgroundPosition: 'center', borderBottom: '1px solid var(--border-color)' }} />
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <BookOpen style={{ color: 'var(--danger-color)' }} size={24} />
                <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', margin: 0 }}>Fantastic Bestiary</h3>
              </div>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Catalog the monstrous entities, mythical creatures, and wildlife that roam your lands. Define stats, habitats, and lore.
              </p>
            </div>
          </div>

          {/* Card 3: Concepts / Mechanics */}
          <div className="glass-card" onClick={onEnter} style={{
            borderRadius: '16px',
            overflow: 'hidden',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-secondary)',
            display: 'flex',
            flexDirection: 'column',
            transition: 'transform 0.3s, box-shadow 0.3s',
            cursor: 'pointer'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px)';
            e.currentTarget.style.boxShadow = '0 10px 40px rgba(0,0,0,0.5)';
            e.currentTarget.style.borderColor = 'var(--accent-secondary)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = 'none';
            e.currentTarget.style.borderColor = 'var(--border-color)';
          }}>
            <div style={{ 
              height: '200px', 
              background: 'linear-gradient(135deg, var(--bg-tertiary), rgba(6, 182, 212, 0.2))', 
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderBottom: '1px solid var(--border-color)',
              position: 'relative',
              overflow: 'hidden'
            }}>
               <Presentation size={64} style={{ color: 'var(--accent-secondary)', opacity: 0.8 }} />
               <div style={{ position: 'absolute', inset: 0, backgroundImage: 'radial-gradient(var(--border-color) 1px, transparent 1px)', backgroundSize: '20px 20px', opacity: 0.3 }} />
            </div>
            <div style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <Presentation style={{ color: 'var(--accent-secondary)' }} size={24} />
                <h3 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', margin: 0 }}>Concept Board</h3>
              </div>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Enter the Whiteboard to brainstorm, link ideas, and visualize the complex relationships of your storyline and mechanics.
              </p>
            </div>
          </div>
          
        </div>
      </div>

      {/* The Parallax Chronicles Section */}
      <div style={{ position: 'relative', background: 'var(--bg-base)' }}>
        <div style={{ position: 'relative', zIndex: 2, textAlign: 'center', padding: '6rem 10%' }}>
          <h2 style={{
            fontSize: '2.5rem',
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)',
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            textShadow: '0 0 20px var(--accent-color)',
            margin: 0
          }}>
            The Ancient Chronicles
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '1rem', maxWidth: '600px', margin: '1rem auto 0', fontSize: '1.2rem' }}>
            Descend into the forgotten lore. As you scroll, the layers of history will reveal themselves.
          </p>
        </div>

        {/* Sticky Pages Container */}
        <div className="chronicles-container">
          {[
            { img: 4, title: 'The World Forge', desc: 'Where the gods first struck the anvil of creation.' },
            { img: 5, title: 'Age of Myths', desc: 'When magic ran wild and titans shaped the continents.' },
            { img: 6, title: 'The First Empire', desc: 'The rise of mortals and the dawn of civilization.' },
            { img: 7, title: 'Current Era', desc: 'A fragile peace hangs by a thread. The future is yours.' },
            { img: 8, title: 'The Void Expansion', desc: 'Discover new dimensions hidden in the folds of spacetime.' },
            { img: 9, title: 'Echoes of the Ancients', desc: 'Relics of a forgotten past whisper their secrets.' },
            { img: 10, title: 'The Final Frontier', desc: 'Chart the unknown and map the destiny of the cosmos.' }
          ].map((chapter, idx) => (
            <div key={chapter.img} className="chronicle-page" style={{ 
              backgroundImage: `url("./subject${chapter.img}.png")`,
              zIndex: idx + 10 
            }}>
              <div className="chronicle-overlay">
                <h3 className="chronicle-title">Chapter {idx + 1}</h3>
                <h4 style={{ color: 'white', fontSize: '2rem', margin: '0 0 1rem 0' }}>{chapter.title}</h4>
                <div className="chronicle-content" style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>
                  {chapter.desc}
                </div>
=======
import { useState, useEffect, useRef } from 'react';
import {
  BookOpen, Map, GitBranch, Clock, LayoutTemplate,
  ArrowRight, ChevronDown, Shield, Server, Zap, Layers,
} from 'lucide-react';

type FeatureId = 'lore' | 'map' | 'graph' | 'timeline' | 'board';

interface Props {
  onEnter: () => void;
  onOpenFeature: (f: FeatureId) => void;
}

const FEATURES = [
  {
    id: 'lore' as FeatureId, Icon: BookOpen, color: '#8b6fff', img: './subject2.png',
    title: 'Lore Engine',
    label: 'Articles & Wiki',
    desc: 'A full rich-text editor with headings, tables, quotes and code blocks. Secret GM-only sections, RPG stat blocks, and wiki-style [[cross-links]] that connect every piece of your world.',
    chips: ['WYSIWYG', 'GM Secrets', 'Stat Blocks', 'Cross-linking'],
  },
  {
    id: 'map' as FeatureId, Icon: Map, color: '#34d399', img: './subject1.png',
    title: 'Cartography',
    label: 'Interactive Maps',
    desc: 'Upload any image and drop pins directly onto it. Each pin links to an article. Nest maps inside maps — continents contain regions, regions contain cities.',
    chips: ['Any Image', 'Linked Pins', 'Nested Maps', 'Zoom & Pan'],
  },
  {
    id: 'graph' as FeatureId, Icon: GitBranch, color: '#f97316', img: './subject5.png',
    title: 'Knowledge Graph',
    label: 'Connection Network',
    desc: 'Every cross-link you write becomes a node and edge in a live force-directed graph. See the shape of your world — clusters of characters, isolated secrets, dense history.',
    chips: ['Live Graph', 'Auto-edges', 'Click Navigation', 'Real-time'],
  },
  {
    id: 'timeline' as FeatureId, Icon: Clock, color: '#38bdf8', img: './subject4.png',
    title: 'Chronicles',
    label: 'Historical Timeline',
    desc: 'Add a date to any article and it appears on your timeline automatically. Works with any calendar system — real or fictional. Filter by era, faction, or article type.',
    chips: ['Any Calendar', 'Auto-sorted', 'Era Filters', 'Alternating Layout'],
  },
  {
    id: 'board' as FeatureId, Icon: LayoutTemplate, color: '#e879f9', img: './subject6.png',
    title: 'Concept Board',
    label: 'Spatial Canvas',
    desc: 'An infinite whiteboard where articles become draggable cards. Lay out plot structures, family trees, faction maps — anything that benefits from space and adjacency.',
    chips: ['Infinite Canvas', 'Drag & Drop', 'Persistent', 'Multi-universe'],
  },
];

export function HomeDashboard({ onEnter, onOpenFeature }: Props) {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setTimeout(() => setReady(true), 60); }, []);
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
    <div ref={pageRef} style={{ height: '100vh', overflowY: 'auto', background: '#080b12', color: '#ddd8f0', fontFamily: '"Sora", system-ui, sans-serif' }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700&display=swap');
        *::-webkit-scrollbar { display:none }

        @keyframes glow-pulse { 0%,100%{opacity:.35} 50%{opacity:.6} }
        @keyframes rise { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes gradient-shift { 0%{background-position:0% 50%} 100%{background-position:200% 50%} }

        .cta-primary {
          display:inline-flex;align-items:center;gap:9px;
          padding:13px 30px;font-family:inherit;font-size:13px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;
          color:#fff;background:#4f46e5;border:none;border-radius:4px;cursor:pointer;
          box-shadow:0 0 0 1px rgba(255,255,255,.08) inset, 0 6px 20px rgba(79,70,229,.38);
          transition:all .18s;
        }
        .cta-primary:hover{background:#5b54f0;transform:translateY(-2px);box-shadow:0 0 0 1px rgba(255,255,255,.1) inset, 0 12px 28px rgba(79,70,229,.5);gap:13px}
        .cta-primary:active{transform:translateY(0);background:#4338ca}

        .cta-secondary {
          display:inline-flex;align-items:center;gap:8px;
          padding:12px 22px;font-family:inherit;font-size:13px;font-weight:400;
          color:rgba(200,190,255,.45);background:transparent;
          border:1px solid rgba(200,190,255,.12);border-radius:4px;cursor:pointer;transition:all .18s;
        }
        .cta-secondary:hover{color:rgba(215,205,255,.85);border-color:rgba(200,190,255,.28)}

        .feat-item {
          display:flex;align-items:center;gap:13px;padding:13px 14px;
          border-radius:8px;cursor:pointer;border:1px solid transparent;
          transition:all .2s;position:relative;
        }
        .feat-item:hover{background:rgba(255,255,255,.03)}
        .feat-item.active{background:rgba(255,255,255,.045);border-color:rgba(255,255,255,.07)}

        .tag {
          display:inline-block;padding:3px 8px;border-radius:3px;
          font-size:10px;font-weight:500;letter-spacing:.09em;text-transform:uppercase;
          border:1px solid rgba(255,255,255,.07);color:rgba(180,170,240,.35);
        }

        .gcard {
          flex:1;border-radius:8px;overflow:hidden;
          border:1px solid rgba(255,255,255,.06);
          position:relative;height:210px;cursor:pointer;
          transition:transform .3s,box-shadow .3s;
        }
        .gcard:hover{transform:translateY(-6px);box-shadow:0 24px 48px rgba(0,0,0,.55)}
        .gcard-bg{position:absolute;inset:0;background-size:cover;background-position:center;filter:brightness(.38);transition:filter .3s}
        .gcard:hover .gcard-bg{filter:brightness(.52)}
      `}</style>

      {/* ── HERO ───────────────────────────────────────────────── */}
      <div ref={heroRef} style={{ position: 'relative', height: '100vh', minHeight: 620, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>

        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url("./subject1.png")', backgroundSize: 'cover', backgroundPosition: 'center', transform: `scale(1.08) translate(${mouse.x * -12}px,${mouse.y * -8}px)`, transition: 'transform .1s ease-out', filter: 'brightness(.12) saturate(.4)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 55% at 50% 42%,rgba(79,70,229,.13),transparent 68%)' }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom,rgba(8,11,18,.5) 0%,transparent 20%,transparent 58%,rgba(8,11,18,1) 100%)' }} />

        {/* Atmospheric orbs */}
        {[{ l: '10%', t: '14%', s: 260, c: '#4f46e5', d: '0s' }, { l: '68%', t: '9%', s: 320, c: '#6d28d9', d: '4s' }, { l: '72%', t: '62%', s: 190, c: '#4338ca', d: '7s' }].map((o, i) => (
          <div key={i} style={{ position: 'absolute', left: o.l, top: o.t, width: o.s, height: o.s, borderRadius: '50%', background: `radial-gradient(circle,${o.c}12,transparent 70%)`, animation: `glow-pulse 12s ${o.d} ease-in-out infinite`, pointerEvents: 'none' }} />
        ))}

        <div style={{ position: 'relative', zIndex: 10, maxWidth: 800, padding: '0 48px', opacity: ready ? 1 : 0, transition: 'opacity 1s ease .1s' }}>

          {/* Label */}
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 28, padding: '5px 14px', border: '1px solid rgba(139,111,255,.2)', borderRadius: 3, background: 'rgba(79,70,229,.07)', animation: 'rise .6s .2s both' }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#8b6fff', animation: 'glow-pulse 2s ease-in-out infinite' }} />
            <span style={{ fontSize: 11, letterSpacing: '.2em', textTransform: 'uppercase', color: 'rgba(167,139,250,.6)', fontWeight: 500 }}>Worldbuilding Studio</span>
          </div>

          {/* Title */}
          <h1 style={{ fontSize: 'clamp(44px,7vw,82px)', fontWeight: 700, lineHeight: 1.06, letterSpacing: '-.03em', color: '#f2eeff', margin: '0 0 5px', animation: 'rise .6s .28s both' }}>
            Build worlds.
          </h1>
          <h1 style={{
            fontSize: 'clamp(44px,7vw,82px)', fontWeight: 300, lineHeight: 1.06, letterSpacing: '-.03em', margin: '0 0 36px',
            background: 'linear-gradient(115deg,#c4b5fd 0%,#a78bfa 28%,#6366f1 55%,#38bdf8 80%)',
            backgroundSize: '200%', backgroundClip: 'text', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            animation: 'gradient-shift 6s linear infinite, rise .6s .32s both',
          }}>
            Connect everything.
          </h1>

          <p style={{ fontSize: 15, fontWeight: 300, color: 'rgba(200,190,255,.48)', lineHeight: 1.85, maxWidth: 450, margin: '0 0 44px', animation: 'rise .6s .4s both' }}>
            A desktop workspace for storytellers, game masters, and authors.
            Write lore, draw maps, track history — all your world's knowledge in one place, fully offline.
          </p>

          <div style={{ display: 'flex', gap: 11, alignItems: 'center', animation: 'rise .6s .48s both' }}>
            <button className="cta-primary" onClick={onEnter}>Open Studio <ArrowRight size={13} /></button>
            <button className="cta-secondary" onClick={() => pageRef.current?.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}>
              See features <ChevronDown size={13} />
            </button>
          </div>

          <div style={{ display: 'flex', gap: 28, marginTop: 52, flexWrap: 'wrap', animation: 'rise .6s .56s both' }}>
            {[
              { Icon: Shield, t: 'Fully offline' },
              { Icon: Server, t: 'No cloud, no account' },
              { Icon: Zap, t: 'AI semantic search' },
              { Icon: Layers, t: 'Multiple universes' },
            ].map(({ Icon, t }, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                <Icon size={11} color="rgba(99,102,241,.55)" strokeWidth={1.5} />
                <span style={{ fontSize: 12, fontWeight: 400, color: 'rgba(160,150,220,.38)', letterSpacing: '.03em' }}>{t}</span>
              </div>
            ))}
          </div>
        </div>

        <div onClick={() => pageRef.current?.scrollTo({ top: window.innerHeight, behavior: 'smooth' })} style={{ position: 'absolute', bottom: 30, left: '50%', transform: 'translateX(-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, opacity: .28, cursor: 'pointer' }}>
          <div style={{ width: 1, height: 24, background: 'linear-gradient(to bottom,transparent,#6366f1)' }} />
          <ChevronDown size={13} color="#6366f1" />
        </div>
      </div>

      {/* ── FEATURES ───────────────────────────────────────────── */}
      <div style={{ padding: '88px 8% 72px', background: '#080b12' }}>
        <div style={{ marginBottom: 60 }}>
          <div style={{ fontSize: 10, letterSpacing: '.26em', textTransform: 'uppercase', color: 'rgba(99,102,241,.5)', marginBottom: 14, fontWeight: 500 }}>What's inside</div>
          <h2 style={{ fontSize: 'clamp(30px,3.8vw,48px)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-.025em', color: '#f0ecff', margin: 0 }}>
            Five tools.<br /><span style={{ color: 'rgba(167,139,250,.55)', fontWeight: 300 }}>One connected workspace.</span>
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '5fr 6fr', gap: 52, alignItems: 'start' }}>

          {/* List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {FEATURES.map((f, i) => {
              const Icon = f.Icon;
              const isActive = active === i;
              return (
                <div key={f.id} className={`feat-item${isActive ? ' active' : ''}`} onClick={() => setActive(i)}>
                  {isActive && <div style={{ position: 'absolute', left: 0, top: '24%', bottom: '24%', width: 2, borderRadius: 2, background: f.color }} />}
                  <div style={{ width: 34, height: 34, borderRadius: 7, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: isActive ? `${f.color}16` : 'rgba(255,255,255,.03)', border: `1px solid ${isActive ? f.color + '28' : 'rgba(255,255,255,.06)'}`, transition: 'all .2s' }}>
                    <Icon size={14} color={isActive ? f.color : 'rgba(160,150,220,.28)'} strokeWidth={1.5} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: isActive ? 600 : 400, color: isActive ? '#f0ecff' : 'rgba(160,150,220,.5)', marginBottom: 2, transition: 'all .2s' }}>{f.title}</div>
                    <div style={{ fontSize: 11, color: 'rgba(120,110,180,.38)', letterSpacing: '.03em' }}>{f.label}</div>
                  </div>
                  <ArrowRight size={11} color={isActive ? f.color : 'transparent'} style={{ flexShrink: 0, transition: 'color .2s' }} />
                </div>
              );
            })}
          </div>

          {/* Preview */}
          <div style={{ position: 'sticky', top: 36 }}>
            <div style={{ borderRadius: 10, overflow: 'hidden', background: '#0e1220', border: `1px solid ${F.color}1c`, boxShadow: `0 0 50px -18px ${F.color}20`, transition: 'border-color .4s,box-shadow .4s' }}>
              {/* Image */}
              <div style={{ position: 'relative', height: 220, overflow: 'hidden', background: `radial-gradient(ellipse at 50% 80%,${F.color}0d,transparent 70%)` }}>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: `url("${F.img}")`, backgroundSize: 'cover', backgroundPosition: 'center', filter: 'brightness(.35) saturate(.7)', transition: 'all .4s' }} />
                <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(to bottom,transparent 40%,#0e1220 100%)` }} />
                {/* Grid */}
                <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,.018) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.018) 1px,transparent 1px)', backgroundSize: '38px 38px' }} />
                {/* Pill */}
                <div style={{ position: 'absolute', top: 13, left: 13, display: 'flex', alignItems: 'center', gap: 7, padding: '5px 11px', background: 'rgba(8,11,18,.78)', border: `1px solid ${F.color}20`, borderRadius: 4 }}>
                  <FIcon size={11} color={F.color} strokeWidth={1.5} />
                  <span style={{ fontSize: 11, fontWeight: 500, color: F.color, letterSpacing: '.06em' }}>{F.title}</span>
                </div>
              </div>
              {/* Content */}
              <div style={{ padding: '20px 22px 24px' }}>
                <div style={{ fontSize: 10, letterSpacing: '.2em', textTransform: 'uppercase', color: F.color, marginBottom: 10, fontWeight: 500, opacity: .75 }}>{F.label}</div>
                <p style={{ fontSize: 14, lineHeight: 1.75, color: 'rgba(200,190,255,.55)', margin: '0 0 18px', fontWeight: 300 }}>{F.desc}</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 20 }}>
                  {F.chips.map(c => <span key={c} className="tag">{c}</span>)}
                </div>
                <button
                  onClick={() => onOpenFeature(F.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 18px', background: '#4f46e5', border: 'none', borderRadius: 4, color: '#fff', fontSize: 13, fontWeight: 500, cursor: 'pointer', letterSpacing: '.04em', transition: 'all .18s', fontFamily: 'inherit' }}
                  onMouseEnter={e => { e.currentTarget.style.background = '#5b54f0'; (e.currentTarget as HTMLElement).style.gap = '12px'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = '#4f46e5'; (e.currentTarget as HTMLElement).style.gap = '8px'; }}
                >
                  Open {F.title} <ArrowRight size={12} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── GALLERY ─────────────────────────────────────────────── */}
      <div style={{ padding: '0 8% 90px', background: '#080b12' }}>
        <div style={{ display: 'flex', gap: 14 }}>
          {[
            { img: './subject3.png', title: 'Bestiary', sub: 'Every creature documented' },
            { img: './subject4.png', title: 'Flora & Ecology', sub: 'The living world' },
            { img: './subject6.png', title: 'Ancient Territories', sub: 'Mapped and charted' },
          ].map((item, i) => (
            <div key={i} className="gcard" onClick={onEnter}>
              <div className="gcard-bg" style={{ backgroundImage: `url("${item.img}")` }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(8,11,18,.92) 0%,transparent 55%)' }} />
              <div style={{ position: 'absolute', bottom: 15, left: 16 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: '#f0ecff', marginBottom: 3, letterSpacing: '-.01em' }}>{item.title}</div>
                <div style={{ fontSize: 10, letterSpacing: '.14em', textTransform: 'uppercase', color: 'rgba(160,150,220,.38)' }}>{item.sub}</div>
>>>>>>> 5ba4b6b7a874e418a51c94b26bb765639b6d89eb
              </div>
            </div>
          ))}
        </div>
      </div>

<<<<<<< HEAD
      <style>
        {`
          @keyframes bounce {
            0%, 20%, 50%, 80%, 100% { transform: translateY(0) translateX(-50%); }
            40% { transform: translateY(-10px) translateX(-50%); }
            60% { transform: translateY(-5px) translateX(-50%); }
          }
          
          /* Parallax Curtain Effect */
          .chronicles-container {
            position: relative;
            width: 100%;
          }
          
          .chronicle-page {
            position: sticky;
            top: 0;
            height: 100vh;
            width: 100%;
            background-size: cover;
            background-position: center;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 -20px 50px rgba(0,0,0,0.8);
          }
          
          .chronicle-page::before {
            content: '';
            position: absolute;
            inset: 0;
            background: rgba(0,0,0,0.4);
            z-index: 0;
          }
          
          .chronicle-overlay {
            position: relative;
            z-index: 1;
            background: rgba(18, 16, 28, 0.75);
            padding: 3rem 4rem;
            border-radius: 16px;
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border: 1px solid var(--border-color);
            text-align: center;
            max-width: 600px;
            box-shadow: 0 20px 50px rgba(0,0,0,0.5);
            transform: translateY(20px);
            opacity: 0.95;
            transition: all 0.3s ease;
          }
          
          .chronicle-overlay:hover {
            transform: translateY(0);
            opacity: 1;
            border-color: var(--accent-secondary);
            box-shadow: 0 20px 50px rgba(6, 182, 212, 0.2);
          }
          
          .chronicle-title {
            font-family: var(--font-mono);
            font-size: 1.2rem;
            color: var(--accent-color);
            margin: 0 0 1rem 0;
            text-transform: uppercase;
            letter-spacing: 0.2em;
          }
        `}
      </style>
    </div>
  );
}
=======
      {/* ── FINAL CTA ───────────────────────────────────────────── */}
      <div style={{ padding: '96px 8%', textAlign: 'center', background: '#060810', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'url("./subject5.png")', backgroundSize: 'cover', backgroundPosition: 'center', opacity: .04, filter: 'blur(8px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle,rgba(79,70,229,.07),transparent 65%)', pointerEvents: 'none' }} />
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ fontSize: 10, letterSpacing: '.26em', textTransform: 'uppercase', color: 'rgba(99,102,241,.45)', marginBottom: 22, fontWeight: 500 }}>Ready when you are</div>
          <h2 style={{ fontSize: 'clamp(36px,5vw,62px)', fontWeight: 700, lineHeight: 1.1, letterSpacing: '-.025em', color: '#f0ecff', margin: '0 0 16px' }}>
            Your world is waiting.
          </h2>
          <p style={{ fontSize: 14, fontWeight: 300, color: 'rgba(170,160,220,.4)', margin: '0 auto 40px', maxWidth: 360, lineHeight: 1.8 }}>
            Fully offline. No account. No subscription. Just your world.
          </p>
          <button className="cta-primary" onClick={onEnter} style={{ fontSize: 14, padding: '14px 40px' }}>
            Enter the Studio <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
>>>>>>> 5ba4b6b7a874e418a51c94b26bb765639b6d89eb
