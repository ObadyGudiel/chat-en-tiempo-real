import { useRouter } from 'next/router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSocket } from '../../lib/useSocket';

type Msg = { room: string; name: string; text: string; timestamp: number };

export default function ChatRoom() {
  const router = useRouter();
  const { room } = router.query as { room?: string };
  const socket = useSocket(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000');

  const [name, setName] = useState('');
  const [users, setUsers] = useState<string[]>([]);
  const [typing, setTyping] = useState<string[]>([]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState('');
  const typingRef = useRef<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem('nickname');
    if (!saved) router.replace('/');
    else setName(saved);
  }, [router]);

  useEffect(() => {
    if (!socket || !room || !name) return;
    socket.emit('join-room', { name, room });

    const onJoined = () => {};
    const onUsers = (list: string[]) => setUsers(list);
    const onUserConnected = ({ name }: any) => {

    };
    const onUserDisconnected = ({ name }: any) => {

    };
    const onNewMessage = (m: Msg) => setMessages(prev => [...prev, m]);
    const onTypingUsers = (list: string[]) => setTyping(list.filter(n => n !== name));
    const onError = (msg: string) => alert(msg);

    socket.on('joined', onJoined);
    socket.on('room-users', onUsers);
    socket.on('user-connected', onUserConnected);
    socket.on('user-disconnected', onUserDisconnected);
    socket.on('new-message', onNewMessage);
    socket.on('typing-users', onTypingUsers);
    socket.on('error-message', onError);

    return () => {
      socket.off('joined', onJoined);
      socket.off('room-users', onUsers);
      socket.off('user-connected', onUserConnected);
      socket.off('user-disconnected', onUserDisconnected);
      socket.off('new-message', onNewMessage);
      socket.off('typing-users', onTypingUsers);
      socket.off('error-message', onError);
    };
  }, [socket, room, name]);

  function sendMessage() {
    const t = text.trim();
    if (!t) return;
    socket?.emit('new-message', { room, name, text: t });
    setText('');
    stopTyping();
  }

  function startTyping() {
    if (!typingRef.current) {
      socket?.emit('typing-start', { room, name });
      typingRef.current = setTimeout(() => {
        typingRef.current = null;
        socket?.emit('typing-stop', { room, name });
      }, 2000);
    } else {
      clearTimeout(typingRef.current);
      typingRef.current = setTimeout(() => {
        typingRef.current = null;
        socket?.emit('typing-stop', { room, name });
      }, 2000);
    }
  }

  function stopTyping() {
    if (typingRef.current) {
      clearTimeout(typingRef.current);
      typingRef.current = null;
    }
    socket?.emit('typing-stop', { room, name });
  }

  const typingText = useMemo(() => {
    if (typing.length === 0) return '';
    if (typing.length === 1) return `${typing[0]} está escribiendo…`;
    return `${typing.slice(0,2).join(', ')}${typing.length>2?' y otros':''} están escribiendo…`;
  }, [typing]);

  return (
    <div className="container">
      <div className="title">Sala: #{room}</div>
      <div className="chatWrap">
        <aside className="sidebar">
          <div><strong>Conectados</strong></div>
          <div className="presence" style={{marginTop:8}}>
            {users.map(u => (<div key={u}>• {u}</div>))}
          </div>
        </aside>

        <main className="card">
          <div style={{height: '60vh', overflowY:'auto', marginBottom:12, paddingRight:8}} id="msgbox">
            {messages.map((m, i) => {
              const isMe = m.name === name;
              const time = new Date(m.timestamp).toLocaleTimeString();
              return (
                <div key={i} className={"bubble " + (isMe ? "me" : "")}>
                  <div style={{fontSize:12, opacity:0.8}}><strong>{m.name}</strong> · {time}</div>
                  <div>{m.text}</div>
                </div>
              );
            })}
            {typingText && <div className="typing">{typingText}</div>}
          </div>

          <div className="row">
            <input
              className="input"
              value={text}
              onChange={e=>{ setText(e.target.value); startTyping(); }}
              onKeyDown={e=>{ if(e.key==='Enter') sendMessage(); }}
              placeholder="Escribe un mensaje…"
            />
            <button className="btn" onClick={sendMessage}>Enviar</button>
          </div>
        </main>
      </div>
    </div>
  );
}
