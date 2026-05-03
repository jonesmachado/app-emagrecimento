import { Car, Power, PowerOff } from 'lucide-react';
import { statusLabel } from './VehicleIcon.jsx';

export default function VehicleList({ vehicles, selected, onSelect, onCommand, commandLoading }) {
  return (
    <div className="vehicle-list">
      {vehicles.map((vehicle) => (
        <article
          key={vehicle.id}
          className={selected?.id === vehicle.id ? 'vehicle-card active' : 'vehicle-card'}
          onClick={() => onSelect(vehicle)}
        >
          <div className={`status-dot ${vehicle.status}`} />
          <div className="vehicle-main">
            <div className="vehicle-title">
              <Car size={18} />
              <strong>{vehicle.name}</strong>
            </div>
            <span>{vehicle.plate || 'Sem placa'} · {vehicle.model || 'Modelo não informado'}</span>
            <small>{statusLabel(vehicle.status)} {vehicle.lastUpdate ? `· ${new Date(vehicle.lastUpdate).toLocaleString()}` : ''}</small>
          </div>
          <div className="command-row">
            <button title="Desligar veículo" onClick={(e) => { e.stopPropagation(); onCommand(vehicle, 'engineStop'); }} disabled={commandLoading === vehicle.traccarDeviceId}>
              <PowerOff size={16} />
            </button>
            <button title="Ligar veículo" onClick={(e) => { e.stopPropagation(); onCommand(vehicle, 'engineResume'); }} disabled={commandLoading === vehicle.traccarDeviceId}>
              <Power size={16} />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
