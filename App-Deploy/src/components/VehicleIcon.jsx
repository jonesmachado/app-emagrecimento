import { renderToStaticMarkup } from 'react-dom/server';
import L from 'leaflet';
import { Car } from 'lucide-react';

const colors = {
  on: '#16a34a',
  off: '#dc2626',
  idle: '#eab308'
};

export function makeVehicleIcon(status = 'off') {
  const html = renderToStaticMarkup(
    <div className={`vehicle-marker ${status}`}>
      <Car size={22} strokeWidth={2.6} />
    </div>
  );

  return L.divIcon({
    html,
    className: 'vehicle-marker-wrap',
    iconSize: [48, 48],
    iconAnchor: [24, 24]
  });
}

export function statusLabel(status) {
  if (status === 'on') return 'Ligado';
  if (status === 'idle') return 'Parado';
  return 'Desligado';
}

export function statusColor(status) {
  return colors[status] || colors.off;
}
