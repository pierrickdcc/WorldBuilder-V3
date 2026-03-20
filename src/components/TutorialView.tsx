import React from 'react';
import { BookOpen, Map, Clock, Network, FileText, Database, Shield, Image as ImageIcon } from 'lucide-react';

export function TutorialView() {
  return (
    <div style={{
      padding: '40px',
      maxWidth: '800px',
      margin: '0 auto',
      color: 'var(--text-secondary)',
      lineHeight: 1.6,
      overflowY: 'auto',
      height: '100%',
      fontFamily: 'system-ui, sans-serif'
    }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <BookOpen size={48} style={{ color: 'var(--accent-color)', marginBottom: '16px' }} />
        <h1 style={{ color: 'var(--text-primary)', fontSize: '2.5rem', marginBottom: '8px', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Welcome to WorldBuilder</h1>
        <p style={{ fontSize: '1.2rem' }}>Your ultimate tool for engineering entire fictional universes.</p>
      </div>

      <div style={{ display: 'grid', gap: '24px' }}>
        
        <div style={{ background: 'var(--bg-tertiary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h2 style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '12px', marginTop: 0 }}>
            <FileText size={20} color="var(--accent-color)" /> Writing Lore & Secrets
          </h2>
          <p>
            Create articles to flesh out characters, locations, and magic systems. You can organize them into folders on the left panel.
          </p>
          <ul style={{ paddingLeft: '20px', marginTop: '12px', spaceY: '8px' }}>
            <li><strong>Secret Blocks:</strong> In the editor, use the Eye icon (or type <code style={{background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px'}}>/secret</code>) to write Game Master notes. These are blurred in viewing mode to prevent spoilers!</li>
            <li><strong>Stat Blocks:</strong> Use the Shield icon to insert a beautifully styled RPG Stat Block.</li>
          </ul>
        </div>

        <div style={{ background: 'var(--bg-tertiary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h2 style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '12px', marginTop: 0 }}>
            <Map size={20} color="var(--accent-color)" /> Interactive Maps
          </h2>
          <p>
            The Map view lets you upload an image (e.g., a hand-drawn map of your world) and drop interactive pins on it.
          </p>
          <ul style={{ paddingLeft: '20px', marginTop: '12px' }}>
            <li>Right-click anywhere on the map to create a new Pin.</li>
            <li>Link pins to existing articles. Clicking a pin will open the article directly in the adjacent panel.</li>
            <li>Press the Settings icon in the map to upload your background image.</li>
          </ul>
        </div>

        <div style={{ background: 'var(--bg-tertiary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h2 style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '12px', marginTop: 0 }}>
            <Network size={20} color="var(--accent-color)" /> Concept Board & Graph
          </h2>
          <p>
            Visualize how your world connects.
          </p>
          <ul style={{ paddingLeft: '20px', marginTop: '12px' }}>
            <li><strong>Network Graph:</strong> Shows automatic links between documents.</li>
            <li><strong>Concept Board:</strong> An infinite whiteboard where you can map out story structures, family trees, or brainstorm new plots. Right-click to add text, or drag and drop articles!</li>
          </ul>
        </div>

        <div style={{ background: 'var(--bg-tertiary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h2 style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '12px', marginTop: 0 }}>
            <Clock size={20} color="var(--accent-color)" /> The Chronicles (Timelines)
          </h2>
          <p>
            Never lose track of history. If an article belongs to a template that contains a field named <strong>date</strong> or <strong>year</strong>, or if it has frontmatter defining it, it will automatically appear in order on the Timeline.
          </p>
        </div>

        <div style={{ background: 'var(--bg-tertiary)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h2 style={{ color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '12px', marginTop: 0 }}>
            <Database size={20} color="var(--accent-color)" /> Advanced Tools
          </h2>
          <p>
            WorldBuilder uses semantic search locally (using AI embeddings) so you can find articles by "feeling" or "context" rather than exact keywords. Try searching for "a fierce flying beast" and it might find your Dragon article!
          </p>
          <p style={{ marginTop: '12px' }}>
            Press <strong>Ctrl + K</strong> (or Cmd + K) anywhere to bring up the magical Command Palette to quickly jump to articles.
          </p>
        </div>

      </div>

      <div style={{ textAlign: 'center', marginTop: '40px', paddingBottom: '40px' }}>
        <p style={{ color: 'var(--accent-color)', fontStyle: 'italic' }}>
          "The world is a canvas to your imagination."
        </p>
      </div>
    </div>
  );
}
