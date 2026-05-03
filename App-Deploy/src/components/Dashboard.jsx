import { useEffect, useMemo, useState } from 'react';
import { CalendarClock, LocateFixed, Play, Square } from 'lucide-react';
import { api, socketUrl } from '../services/api.js';
import FleetMap from './FleetMap.jsx';
import VehicleList from './VehicleList.jsx';

export default function Dashboard() {
  const [vehicles, setVehicles] = useState([]);
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);
  const [replayIndex, setReplayIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [commandLoading, setCommandLoading] = useState(null);
  const [notice, setNotice] = useState('');
  const [traccarOnline, setTraccarOnline] = useState(true);

  async function loadFleet() {
    const data = await api('/api/fleet/vehicles');
    setVehicles(data.vehicles);
    setTraccarOnline(data.traccarOnline);
    setSelected((current) => current ? data.vehicles.find((v) => v.id === current.id) || data.vehicles[0] : data.vehicles[0]);
    setLoading(false);
  }

  useEffect(() => {
    loadFleet().catch((err) => {
      setNotice(err.message);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    const socket = new WebSocket(socketUrl());
    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type !== 'positions') return;
      setVehicles((current) => current.map((vehicle) => {
        const update = message.payload.find((item) => item.deviceId === vehicle.traccarDeviceId);
        return update ? { ...vehicle, position: update.position, status: update.status, lastUpdate: update.position.fixTime } : vehicle;
      }));
    };
    return () => socket.close();
  }, []);

  useEffect(() => {
    if (!selected) return;
    api(`/api/fleet/history/${selected.id}`).then(setHistory).catch(() => setHistory([]));
  }, [selected?.id]);

  useEffect(() => {
    if (!playing || history.length < 2) return undefined;
    const timer = setInterval(() => {
      setReplayIndex((index) => (index + 1 >= history.length ? 0 : index + 1));
    }, 700);
    return () => clearInterval(timer);
  }, [playing, history.length]);

  const stats = useMemo(() => ({
    total: vehicles.length,
    on: vehicles.filter((v) => v.status === 'on').length,
    idle: vehicles.filter((v) => v.status === 'idle').length,
    off: vehicles.filter((v) => v.status === 'off').length
  }), [vehicles]);

  async function command(vehicle, type) {
    const action = type === 'engineStop' ? 'desligar' : 'ligar';
    if (!confirm(`Confirmar comando para ${action} o veículo ${vehicle.name}?`)) return;
    setCommandLoading(vehicle.traccarDeviceId);
    setNotice('');
    try {
      await api('/api/fleet/commands/send', {
        method: 'POST',
        body: JSON.stringify({ deviceId: vehicle.traccarDeviceId, type })
      });
      setNotice(`Comando enviado com sucesso para ${vehicle.name}.`);
    } catch (err) {
      setNotice(err.message);
    } finally {
      setCommandLoading(null);
    }
  }

  if (loading) return <div className="loading">Carregando operação...</div>;

  return (
    <div className="dashboard">
      <header className="page-head">
        <div>
          <h1>Dashboard de rastreamento</h1>
          <p>Mapa em tempo real, comandos remotos e replay de rotas.</p>
        </div>
        <div className={traccarOnline ? 'pill ok' : 'pill warn'}>{traccarOnline ? 'Traccar online' : 'Traccar indisponível'}</div>
      </header>

      <section className="stats">
        <div><strong>{stats.total}</strong><span>Veículos</span></div>
        <div><strong>{stats.on}</strong><span>Ligados</span></div>
        <div><strong>{stats.idle}</strong><span>Parados</span></div>
        <div><strong>{stats.off}</strong><span>Desligados</span></div>
      </section>

      {notice && <div className="alert">{notice}</div>}

      <section className="workspace">
        <div className="map-panel">
          <FleetMap vehicles={vehicles} selected={selected} history={history} replayIndex={replayIndex} onSelect={setSelected} />
          <div className="replay-bar">
            <CalendarClock size={18} />
            <span>{selected ? `Histórico: ${selected.name}` : 'Selecione um veículo'}</span>
            <input type="range" min="0" max={Math.max(history.length - 1, 0)} value={replayIndex} onChange={(e) => setReplayIndex(Number(e.target.value))} />
            <button onClick={() => setPlaying((value) => !value)}>{playing ? <Square size={16} /> : <Play size={16} />}</button>
          </div>
        </div>

        <aside className="fleet-panel">
          <div className="panel-title"><LocateFixed size={18} /> Frota</div>
          <VehicleList vehicles={vehicles} selected={selected} onSelect={setSelected} onCommand={command} commandLoading={commandLoading} />
        </aside>
      </section>
    </div>
  );
}
