import { useState, useEffect, useRef } from 'react';
import { MapContainer, ImageOverlay, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Article } from '../types/electron';
import { Upload, MapPin, Trash2, Plus } from 'lucide-react';

// Fix Leaflet default marker icons in bundlers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface MapPin {
  id: string;
  lat: number;
  lng: number;
  articleId: string | null;
  targetMapId: string | null; // For nested maps
  label: string;
}

interface WorldMap {
  id: string;
  name: string;
  image: string;
  parentId: string | null;
  pins: string;
}

interface MapViewProps {
  articles: Article[];
  onSelectArticle: (id: string) => void;
}

// Click handler component
function MapClickHandler({ onMapClick }: { onMapClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export function MapView({ articles, onSelectArticle }: MapViewProps) {
  const [maps, setMaps] = useState<WorldMap[]>([]);
  const [activeMapId, setActiveMapId] = useState<string | null>(null);
  
  const [pins, setPins] = useState<MapPin[]>([]);
  const [isPlacingPin, setIsPlacingPin] = useState(false);
  const [imageDimensions, setImageDimensions] = useState({ w: 1024, h: 768 });
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Pin creation form state
  const [pendingPin, setPendingPin] = useState<{lat: number, lng: number} | null>(null);
  const [pinLabel, setPinLabel] = useState('');
  const [pinArticleId, setPinArticleId] = useState('');
  const [pinTargetMapId, setPinTargetMapId] = useState('');
  const pinLabelRef = useRef<HTMLInputElement>(null);

  const loadMaps = async () => {
    if (window.electronAPI) {
      const loadedMaps = await window.electronAPI.getMaps();
      setMaps(loadedMaps);
      if (loadedMaps.length > 0 && !activeMapId) {
        setActiveMapId(loadedMaps[0].id);
      }
    }
  };

  useEffect(() => {
    loadMaps();
  }, []);

  const activeMap = maps.find(m => m.id === activeMapId) || null;

  // Evaluate image dimensions when active map changes
  useEffect(() => {
    if (activeMap?.image) {
      const img = new Image();
      img.onload = () => setImageDimensions({ w: img.width, h: img.height });
      img.src = activeMap.image;
      
      try {
        setPins(JSON.parse(activeMap.pins || '[]'));
      } catch {
        setPins([]);
      }
    } else {
      setPins([]);
    }
  }, [activeMapId, activeMap?.image, activeMap?.pins]);

  // Focus label input when pin form opens
  useEffect(() => {
    if (pendingPin && pinLabelRef.current) pinLabelRef.current.focus();
  }, [pendingPin]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (event) => {
      const dataUrl = event.target?.result as string;
      
      if (activeMap && window.electronAPI) {
        const updated = { ...activeMap, image: dataUrl };
        await window.electronAPI.updateMap(updated);
        await loadMaps();
      } else if (window.electronAPI) {
        const name = prompt('Enter a name for this new map:') || 'New Map';
        const newMap = await window.electronAPI.createMap({
          id: crypto.randomUUID(),
          name,
          image: dataUrl,
          parentId: null,
          pins: '[]'
        });
        await loadMaps();
        setActiveMapId(newMap.id);
      }
    };
    reader.readAsDataURL(file);
  };

  const savePinsToDb = async (newPins: MapPin[]) => {
    setPins(newPins);
    if (activeMap && window.electronAPI) {
      await window.electronAPI.updateMap({
        ...activeMap,
        pins: JSON.stringify(newPins)
      });
      await loadMaps();
    }
  };

  const handleMapClick = (lat: number, lng: number) => {
    if (!isPlacingPin || !activeMap) return;
    setPendingPin({ lat, lng });
    setPinLabel('');
    setPinArticleId('');
    setPinTargetMapId('');
    setIsPlacingPin(false);
  };

  const submitPin = () => {
    if (!pendingPin || !pinLabel.trim() || !activeMap) return;
    const newPin: MapPin = {
      id: crypto.randomUUID(),
      lat: pendingPin.lat,
      lng: pendingPin.lng,
      articleId: pinArticleId || null,
      targetMapId: pinTargetMapId || null,
      label: pinLabel.trim(),
    };
    savePinsToDb([...pins, newPin]);
    cancelPin();
  };

  const cancelPin = () => {
    setPendingPin(null);
    setPinLabel('');
    setPinArticleId('');
    setPinTargetMapId('');
  };

  const handleDeletePin = (pinId: string) => {
    savePinsToDb(pins.filter(p => p.id !== pinId));
  };

  const bounds: L.LatLngBoundsLiteral = [[0, 0], [imageDimensions.h, imageDimensions.w]];

  if (!activeMap) {
    return (
      <div style={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '24px',
        color: 'var(--text-muted)',
        padding: '40px',
      }}>
        <MapPin size={64} style={{ opacity: 0.3 }} />
        <h2 style={{ color: 'var(--text-primary)', fontSize: '24px', fontWeight: 600 }}>Interactive Cartography</h2>
        <p style={{ maxWidth: '400px', textAlign: 'center', lineHeight: 1.6 }}>
          Upload your world map image. You can then place interactive pins linked to your articles.
        </p>
        <button
          onClick={() => fileInputRef.current?.click()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '14px 28px',
            background: 'var(--accent-color)',
            color: 'white',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
        >
          <Upload size={20} />
          Upload Map Image
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          style={{ display: 'none' }}
        />
      </div>
    );
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Toolbar */}
      <div style={{
        padding: '12px 16px',
        background: 'var(--bg-secondary)',
        borderBottom: '1px solid var(--border-color)',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
      }}>
        <h3 style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: 600 }}>
          🗺️ Cartography
        </h3>
        
        {/* Map Selector */}
        <select
          value={activeMapId || ''}
          onChange={(e) => setActiveMapId(e.target.value)}
          style={{
            padding: '6px 12px',
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            fontSize: '13px',
            outline: 'none',
            maxWidth: '200px',
            marginLeft: 'auto'
          }}
        >
          {maps.map(m => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
        
        <button
          onClick={() => {
            setActiveMapId(null);
            fileInputRef.current?.click();
          }}
          style={{
            padding: '8px 16px',
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px dashed var(--border-color)',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Plus size={14} /> New Map
        </button>

        <button
          onClick={() => setIsPlacingPin(!isPlacingPin)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '8px 16px',
            background: isPlacingPin ? 'var(--accent-color)' : 'var(--bg-tertiary)',
            color: isPlacingPin ? 'white' : 'var(--text-primary)',
            border: '1px solid' + (isPlacingPin ? 'var(--accent-color)' : 'var(--border-color)'),
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 500,
          }}
        >
          <MapPin size={14} />
          {isPlacingPin ? 'Click on Map...' : 'Place Pin'}
        </button>
        <button
          onClick={() => fileInputRef.current?.click()}
          style={{
            padding: '8px 16px',
            background: 'var(--bg-tertiary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-color)',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '13px',
          }}
        >
          Change Map
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          style={{ display: 'none' }}
        />
      </div>

      {/* Map */}
      <div style={{ flex: 1, position: 'relative' }}>
        <MapContainer
          center={[imageDimensions.h / 2, imageDimensions.w / 2]}
          zoom={0}
          minZoom={-2}
          maxZoom={4}
          crs={L.CRS.Simple}
          style={{ height: '100%', width: '100%', background: '#0F1115' }}
          maxBounds={bounds}
        >
          <ImageOverlay
            url={activeMap.image}
            bounds={bounds}
          />
          <MapClickHandler onMapClick={handleMapClick} />
          {pins.map(pin => (
            <Marker key={pin.id} position={[pin.lat, pin.lng]}>
              <Popup>
                <div style={{ minWidth: '150px' }}>
                  <strong style={{ fontSize: '14px' }}>{pin.label}</strong>
                  {pin.articleId && (
                    <div style={{ marginTop: '8px' }}>
                      <button
                        onClick={() => {
                          if (pin.articleId) onSelectArticle(pin.articleId);
                        }}
                        style={{
                          display: 'block',
                          width: '100%',
                          padding: '6px 10px',
                          background: '#6366F1',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        Open Article →
                      </button>
                    </div>
                  )}
                  {pin.targetMapId && (
                    <div style={{ marginTop: '8px' }}>
                      <button
                        onClick={() => {
                          if (pin.targetMapId) setActiveMapId(pin.targetMapId);
                        }}
                        style={{
                          display: 'block',
                          width: '100%',
                          padding: '6px 10px',
                          background: 'var(--bg-tertiary)',
                          color: 'var(--text-primary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px',
                        }}
                      >
                        Enter Map 🗺️
                      </button>
                    </div>
                  )}
                  <button
                    onClick={() => handleDeletePin(pin.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      marginTop: '8px',
                      padding: '4px 8px',
                      background: 'rgba(239, 68, 68, 0.1)',
                      color: '#ef4444',
                      border: 'none',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '11px',
                    }}
                  >
                    <Trash2 size={12} /> Remove Pin
                  </button>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
        {isPlacingPin && (
          <div style={{
            position: 'absolute',
            top: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--accent-color)',
            color: 'white',
            padding: '8px 20px',
            borderRadius: '20px',
            fontSize: '13px',
            fontWeight: 500,
            zIndex: 1000,
            boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
          }}>
            📍 Click anywhere on the map to place a pin
          </div>
        )}

        {/* Inline Pin Creation Form */}
        {pendingPin && (
          <div style={{
            position: 'absolute',
            top: '12px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border-color)',
            borderRadius: '10px',
            padding: '16px',
            width: '320px',
            zIndex: 1000,
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          }}>
            <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '12px' }}>📍 New Pin</div>
            <input
              ref={pinLabelRef}
              value={pinLabel}
              onChange={(e) => setPinLabel(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') submitPin(); if (e.key === 'Escape') cancelPin(); }}
              placeholder="Pin label..."
              style={{
                width: '100%',
                padding: '8px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                borderRadius: '6px',
                fontSize: '13px',
                outline: 'none',
                marginBottom: '8px',
              }}
            />
            <select
              value={pinArticleId}
              onChange={(e) => setPinArticleId(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                borderRadius: '6px',
                fontSize: '13px',
                marginBottom: '8px',
              }}
            >
              <option value="">Link to article (optional)</option>
              {articles.map(a => <option key={a.id} value={a.id}>{a.title || 'Untitled'}</option>)}
            </select>
            <select
              value={pinTargetMapId}
              onChange={(e) => setPinTargetMapId(e.target.value)}
              style={{
                width: '100%',
                padding: '8px 12px',
                background: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                color: 'var(--text-primary)',
                borderRadius: '6px',
                fontSize: '13px',
                marginBottom: '12px',
              }}
            >
              <option value="">Link to nested map (optional)</option>
              {maps.filter(m => m.id !== activeMap.id).map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                onClick={submitPin}
                style={{
                  flex: 1,
                  padding: '8px',
                  background: 'var(--accent-color)',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 500,
                  fontSize: '13px',
                }}
              >
                Add Pin
              </button>
              <button
                onClick={cancelPin}
                style={{
                  padding: '8px 16px',
                  background: 'var(--bg-tertiary)',
                  color: 'var(--text-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '13px',
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
