import { MapContainer, Marker, Polyline, Popup, TileLayer } from 'react-leaflet';
import { makeVehicleIcon, statusLabel } from './VehicleIcon.jsx';

const fallbackCenter = [-23.5505, -46.6333];

export default function FleetMap({ vehicles, selected, history, replayIndex, onSelect }) {
  const withPosition = vehicles.filter((vehicle) => vehicle.position?.latitude && vehicle.position?.longitude);
  const centerVehicle = selected?.position?.latitude ? selected : withPosition[0];
  const center = centerVehicle ? [centerVehicle.position.latitude, centerVehicle.position.longitude] : fallbackCenter;
  const route = history.map((point) => [Number(point.latitude), Number(point.longitude)]);
  const replayPoint = route[replayIndex];

  return (
    <MapContainer center={center} zoom={13} className="map" scrollWheelZoom>
      <TileLayer
        attribution="&copy; OpenStreetMap"
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {vehicles.map((vehicle) => {
        if (!vehicle.position?.latitude || !vehicle.position?.longitude) return null;
        return (
          <Marker
            key={vehicle.id}
            position={[vehicle.position.latitude, vehicle.position.longitude]}
            icon={makeVehicleIcon(vehicle.status)}
            eventHandlers={{ click: () => onSelect(vehicle) }}
          >
            <Popup>
              <strong>{vehicle.name}</strong><br />
              {vehicle.plate || 'Sem placa'}<br />
              Status: {statusLabel(vehicle.status)}
            </Popup>
          </Marker>
        );
      })}
      {route.length > 1 && <Polyline positions={route} pathOptions={{ color: '#2563eb', weight: 5 }} />}
      {replayPoint && (
        <Marker position={replayPoint} icon={makeVehicleIcon('on')}>
          <Popup>Replay da rota</Popup>
        </Marker>
      )}
    </MapContainer>
  );
}
