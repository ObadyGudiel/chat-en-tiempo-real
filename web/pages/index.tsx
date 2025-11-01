import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

export default function IndexPage() {
  const router = useRouter();
  const [name, setName] = useState('');

  useEffect(() => {
    const saved = localStorage.getItem('nickname');
    if (saved) setName(saved);
  }, []);

  function handleGo() {
    const n = name.trim();
    if (!n) { alert('Ingresa un nombre.'); return; }
    localStorage.setItem('nickname', n);
    router.push('/rooms');
  }

  return (
    <div className="container">
      <div className="card">
        <h1 className="title">Chat en tiempo real</h1>
        <p className="tag">Autenticación simple (alias temporal)</p>
        <div className="row" style={{marginTop:12}}>
          <input className="input" value={name} onChange={e=>setName(e.target.value)} placeholder="Tu alias..." />
          <button className="btn" onClick={handleGo}>Entrar</button>
        </div>
      </div>
    </div>
  );
}
