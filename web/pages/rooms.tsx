import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

const DEFAULT_ROOMS = ['general', 'soporte', 'random'];

export default function RoomsPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [rooms, setRooms] = useState<string[]>(DEFAULT_ROOMS);
  const [newRoom, setNewRoom] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('nickname');
    if (!saved) router.replace('/');
    else setName(saved);
  }, [router]);

  function handleCreate() {
    const r = newRoom.trim().toLowerCase();
    if (!r) return;
    if (!rooms.includes(r)) setRooms(prev => [...prev, r]);
    setNewRoom('');
  }

  function goto(room: string) {
    router.push(`/chat/${encodeURIComponent(room)}`);
  }

  return (
    <div className="container">
      <div className="card">
        <h2 className="title">👋 Hola, {name || '...'}</h2>
        <p className="tag">Salas disponibles</p>
        <div className="list">
          {rooms.map((r) => (
            <div key={r} className="roomItem">
              <div>
                <strong>#{r}</strong>
                <div className="tag">Click para entrar</div>
              </div>
              <button className="btn secondary" onClick={()=>goto(r)}>Unirme</button>
            </div>
          ))}
        </div>
        <div style={{marginTop:16}} className="row">
          <input className="input" value={newRoom} onChange={e=>setNewRoom(e.target.value)} placeholder="Crear nueva sala..." />
          <button className="btn" onClick={handleCreate}>Crear</button>
        </div>
      </div>
    </div>
  );
}
