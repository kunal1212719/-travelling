import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Clock, MapPin, Tag } from 'lucide-react';

// Create a custom numbered HTML icon using L.divIcon
const createNumberedIcon = (number, category) => {
  return L.divIcon({
    className: 'custom-leaflet-marker-wrapper',
    html: `<div class="custom-leaflet-marker">${number}</div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18],
  });
};

// Component to dynamically fit map bounds when activities change
const MapUpdater = ({ activities }) => {
  const map = useMap();

  useEffect(() => {
    const validCoords = activities
      .filter((a) => a.coordinates && a.coordinates.lat && a.coordinates.lng)
      .map((a) => [a.coordinates.lat, a.coordinates.lng]);

    if (validCoords.length > 1) {
      const bounds = L.latLngBounds(validCoords);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    } else if (validCoords.length === 1) {
      map.setView(validCoords[0], 13);
    }
  }, [activities, map]);

  return null;
};

// Default coordinates for popular destinations
const CITY_COORDINATES = {
  tokyo: [35.6762, 139.6503],
  paris: [48.8566, 2.3522],
  london: [51.5074, -0.1278],
  'new york': [40.7128, -74.006],
  rome: [41.9028, 12.4964],
  kyoto: [35.0116, 135.7681],
  zermatt: [45.9765, 7.7491],
  positano: [40.6281, 14.485],
  barcelona: [41.3879, 2.1699],
  amsterdam: [52.3676, 4.9041],
};

export const TripMap = ({
  activities = [],
  destination = '',
  selectedDay = null, // null means all days
  currency = 'USD',
}) => {
  // Filter activities for map
  const filteredActivities = selectedDay
    ? activities.filter((a) => a.dayNumber === selectedDay)
    : activities;

  const activitiesWithCoords = filteredActivities.filter(
    (a) => a.coordinates && typeof a.coordinates.lat === 'number' && typeof a.coordinates.lng === 'number'
  );

  // Determine initial center
  let defaultCenter = [48.8566, 2.3522]; // Paris default
  const lowerDest = (destination || '').toLowerCase();
  for (const [key, coords] of Object.entries(CITY_COORDINATES)) {
    if (lowerDest.includes(key)) {
      defaultCenter = coords;
      break;
    }
  }

  if (activitiesWithCoords.length > 0) {
    defaultCenter = [activitiesWithCoords[0].coordinates.lat, activitiesWithCoords[0].coordinates.lng];
  }

  return (
    <div className="relative w-full h-[500px] rounded-2xl overflow-hidden border border-slate-200/80 shadow-md">
      <MapContainer
        center={defaultCenter}
        zoom={12}
        scrollWheelZoom={false}
        className="w-full h-full z-10"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapUpdater activities={activitiesWithCoords} />

        {activitiesWithCoords.map((act, index) => (
          <Marker
            key={act._id || index}
            position={[act.coordinates.lat, act.coordinates.lng]}
            icon={createNumberedIcon(index + 1, act.category)}
          >
            <Popup className="custom-popup">
              <div className="p-1 min-w-[180px]">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-600 bg-brand-50 px-1.5 py-0.5 rounded">
                    Day {act.dayNumber} #{index + 1}
                  </span>
                  {act.cost > 0 && (
                    <span className="text-xs font-bold text-emerald-600">
                      {currency} {act.cost}
                    </span>
                  )}
                </div>
                <h4 className="font-bold text-slate-800 text-sm leading-snug">{act.title}</h4>
                {act.time && (
                  <p className="text-xs text-slate-500 mt-1 flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span>{act.time}</span>
                  </p>
                )}
                {act.location && (
                  <p className="text-xs text-slate-500 mt-0.5 flex items-center space-x-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span className="truncate">{act.location}</span>
                  </p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Floating Info Pill */}
      <div className="absolute bottom-4 left-4 z-20 px-3.5 py-2 bg-white/90 backdrop-blur-md rounded-xl shadow-lg border border-slate-200/80 text-xs text-slate-700 flex items-center space-x-2">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
        <span>
          Showing <strong>{activitiesWithCoords.length}</strong> mapped points{' '}
          {selectedDay ? `for Day ${selectedDay}` : 'across all days'}
        </span>
      </div>
    </div>
  );
};

export default TripMap;
