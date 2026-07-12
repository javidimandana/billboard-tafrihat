'use client';

import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { catMeta } from '@/lib/constants';

function makeIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:${color};transform:rotate(-45deg);border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4)"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });
}

export default function MapView({ listings, center, onOpen }) {
  const withCoords = listings.filter((l) => l.lat && l.lng);
  const mapCenter = center || (withCoords[0] ? [withCoords[0].lat, withCoords[0].lng] : [32.4279, 53.688]);

  return (
    <div className="w-full h-[70vh] overflow-hidden">
      <MapContainer center={mapCenter} zoom={withCoords.length ? 6 : 5} style={{ width: '100%', height: '100%' }}>
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {withCoords.map((item) => (
          <Marker
            key={item.id}
            position={[item.lat, item.lng]}
            icon={makeIcon(item.accent || '#D6456C')}
            eventHandlers={{ click: () => onOpen(item) }}
          >
            <Popup>
              <strong>{item.title}</strong>
              <br />
              {catMeta(item.category).label} · {item.city}
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
