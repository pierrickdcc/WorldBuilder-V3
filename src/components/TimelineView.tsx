import { useState, useMemo } from 'react';
import { Clock, Search, FileText } from 'lucide-react';
import type { Article } from '../types/electron';

interface TimelineViewProps {
  articles: Article[];
  onSelectArticle: (id: string) => void;
}

interface TimelineEvent {
  id: string;
  title: string;
  year: number;
  dateStr: string;
  snippet: string;
  article: Article;
}

export function TimelineView({ articles, onSelectArticle }: TimelineViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  // Extract events from articles based on frontmatter
  const events = useMemo(() => {
    const extracted: TimelineEvent[] = [];
    
    articles.forEach(article => {
      let isEvent = false;
      let year = 0;
      let dateStr = '';
      
      // Try to parse frontmatter for date or year
      try {
        const fm = JSON.parse(article.frontmatter || '{}');
        if (fm.date || fm.year || fm.Date || fm.Year) {
          isEvent = true;
          const rawDate = fm.date || fm.Date || fm.year || fm.Year;
          dateStr = String(rawDate);
          
          // Try to extract a numeric year for sorting
          const yearMatch = dateStr.match(/-?\d{1,4}/);
          if (yearMatch) {
            year = parseInt(yearMatch[0], 10);
          }
        }
      } catch {
        // Ignore parse errors
      }

      // Also check template data just in case
      if (!isEvent) {
        try {
          const td = JSON.parse(article.templateData || '{}');
          if (td.date || td.year || td.Date || td.Year) {
            isEvent = true;
            const rawDate = td.date || td.Date || td.year || td.Year;
            dateStr = String(rawDate);
            const yearMatch = dateStr.match(/-?\d{1,4}/);
            if (yearMatch) {
              year = parseInt(yearMatch[0], 10);
            }
          }
        } catch {
          // Ignore
        }
      }
      
      if (isEvent) {
        // Create a short snippet from content
        const snippet = article.content.replace(/<[^>]+>/g, '').substring(0, 150) + (article.content.length > 150 ? '...' : '');
        extracted.push({
          id: article.id,
          title: article.title || 'Untitled Event',
          year,
          dateStr,
          snippet,
          article
        });
      }
    });

    // Sort by chronological year
    return extracted.sort((a, b) => a.year - b.year);
  }, [articles]);

  const filteredEvents = useMemo(() => {
    if (!searchQuery.trim()) return events;
    const lowerQuery = searchQuery.toLowerCase();
    return events.filter(e => 
      e.title.toLowerCase().includes(lowerQuery) || 
      e.snippet.toLowerCase().includes(lowerQuery) ||
      e.dateStr.toLowerCase().includes(lowerQuery)
    );
  }, [events, searchQuery]);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: 'var(--bg-primary)',
      color: 'var(--text-primary)',
      position: 'relative',
    }}>
      {/* Header Panel */}
      <div className="glass-panel" style={{
        padding: '24px 32px',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 10,
      }}>
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '24px', margin: 0 }}>
            <Clock size={24} style={{ color: 'var(--accent-color)' }} />
            Chronicles & Timelines
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px' }}>
            To add an event, add a `date` or `year` field to an article's frontmatter or template.
          </p>
        </div>
        <div style={{ position: 'relative', width: '300px' }}>
          <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events..."
            style={{
              width: '100%',
              padding: '10px 16px 10px 36px',
              backgroundColor: 'var(--bg-tertiary)',
              border: '1px solid var(--border-color)',
              borderRadius: '8px',
              color: 'var(--text-primary)',
              outline: 'none',
              fontSize: '14px',
            }}
          />
        </div>
      </div>

      {/* Timeline Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '40px 0', position: 'relative' }}>
        {filteredEvents.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '60px' }}>
            <Clock size={48} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
            <p>No events found on the timeline.</p>
          </div>
        ) : (
          <div style={{ maxWidth: '800px', margin: '0 auto', position: 'relative', paddingRight: '20px' }}>
            {/* The vertical line */}
            <div style={{
              position: 'absolute',
              left: '50%',
              top: '0',
              bottom: '0',
              width: '2px',
              backgroundColor: 'var(--border-color)',
              transform: 'translateX(-50%)',
              zIndex: 0,
            }} />

            {/* Event Nodes */}
            {filteredEvents.map((evt, index) => {
              const isLeft = index % 2 === 0;
              return (
                <div key={evt.id} style={{
                  display: 'flex',
                  justifyContent: isLeft ? 'flex-start' : 'flex-end',
                  marginBottom: '60px',
                  position: 'relative',
                  width: '100%',
                }}>
                  {/* Center Dot */}
                  <div style={{
                    position: 'absolute',
                    left: '50%',
                    top: '24px',
                    width: '12px',
                    height: '12px',
                    backgroundColor: 'var(--accent-color)',
                    border: '3px solid var(--bg-primary)',
                    borderRadius: '50%',
                    transform: 'translate(-50%, -50%)',
                    zIndex: 2,
                    boxShadow: '0 0 10px var(--accent-glow)',
                  }} />

                  {/* Content Card */}
                  <div 
                    onClick={() => onSelectArticle(evt.id)}
                    className="glass-card"
                    style={{
                      width: '45%',
                      padding: '24px',
                      cursor: 'pointer',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 12px 40px rgba(0,0,0,0.3)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 8px 32px rgba(0, 0, 0, 0.2)';
                    }}
                  >
                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--accent-color)', letterSpacing: '0.05em', marginBottom: '8px' }}>
                      {evt.dateStr}
                    </div>
                    <h3 style={{ fontSize: '20px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <FileText size={18} style={{ color: 'var(--text-muted)' }}/>
                      {evt.title}
                    </h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6 }}>
                      {evt.snippet || 'No detailed description available...'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
