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
              </div>
            </div>
          ))}
        </div>
      </div>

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
