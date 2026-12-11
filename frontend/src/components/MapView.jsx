import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Phone, Clock, ShieldCheck, Navigation, Hospital, Crosshair } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { translateTerm } from '../utils/localizeContent';

// Create custom SVG Leaflet DivIcons to prevent broken asset paths
const createMarkerIcon = (type) => {
  let color = '#0284c7'; // default blue
  let symbol = '🏥';
  if (type === 'hospital') {
    color = '#ef4444'; // Red
    symbol = '🏥';
  } else if (type === 'clinic') {
    color = '#0284c7'; // Blue
    symbol = '🩺';
  } else if (type === 'diagnostic_lab') {
    color = '#0d9488'; // Teal
    symbol = '🔬';
  } else if (type === 'pharmacy') {
    color = '#10b981'; // Green
    symbol = '💊';
  }

  const html = `
    <div style="
      background-color: ${color};
      width: 32px;
      height: 32px;
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid white;
      box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3);
    ">
      <span style="transform: rotate(45deg); font-size: 14px;">${symbol}</span>
    </div>
  `;

  return L.divIcon({
    className: 'custom-facility-pin',
    html: html,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
  });
};

export default function MapView({ facilities = [], selectedFacility = null }) {
  const { language, tr } = useLanguage();

  // Default center around Pune / Western Maharashtra
  const defaultCenter = selectedFacility 
    ? [selectedFacility.latitude, selectedFacility.longitude]
    : [18.5204, 73.8567];

  return (
    <div className="w-full h-[480px] rounded-2xl overflow-hidden shadow-lg border border-slate-200">
      <MapContainer
        center={defaultCenter}
        zoom={selectedFacility ? 13 : 11}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {facilities.map((fac) => {
          if (!fac.latitude || !fac.longitude) return null;
          return (
            <Marker
              key={fac.id}
              position={[fac.latitude, fac.longitude]}
              icon={createMarkerIcon(fac.facility_type)}
            >
              <Popup className="facility-custom-popup">
                <div className="p-1 max-w-[260px] text-slate-800">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-sky-100 text-sky-800">
                      {translateTerm(fac.facility_type, language).replace('_', ' ')}
                    </span>
                    {fac.verified && (
                      <span className="flex items-center gap-1 text-[10px] text-teal-700 font-semibold bg-teal-50 px-1.5 py-0.5 rounded">
                        <ShieldCheck className="w-3 h-3" />
                        <span>{tr('Verified', 'सत्यापित', 'प्रमाणित')}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-sm text-slate-900 leading-snug mb-1">
                    {fac.name}
                  </h3>

                  <p className="text-xs text-slate-600 mb-2 leading-relaxed">
                    {fac.address}, {fac.village_town} ({fac.pin_code})
                  </p>

                  <div className="space-y-1 text-xs text-slate-700 mb-3 border-t border-slate-100 pt-1.5">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{fac.opening_hours}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <a href={`tel:${fac.phone}`} className="font-semibold text-emerald-700 hover:underline">
                        {fac.phone}
                      </a>
                    </div>
                  </div>

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${fac.latitude},${fac.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold py-1.5 px-3 rounded-lg shadow-xs transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>{tr('Get Driving Directions', 'रास्ता देखें', 'रस्ता पहा')}</span>
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
