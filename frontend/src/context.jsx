import { createContext, useContext, useEffect, useRef, useState } from 'react';
import api from './api';

const AuthCtx = createContext();
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me').then((r) => setUser(r.data.user)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const login = async (body) => setUser((await api.post('/auth/login', body)).data.user);
  const register = async (body) => setUser((await api.post('/auth/register', body)).data.user);
  const logout = async () => { await api.post('/auth/logout'); setUser(null); };

  return <AuthCtx.Provider value={{ user, loading, login, register, logout }}>{children}</AuthCtx.Provider>;
}

const PlayerCtx = createContext();
export const usePlayer = () => useContext(PlayerCtx);

export function PlayerProvider({ children }) {
  const a = useRef(null);
  if (!a.current) a.current = new Audio();
  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);

  const { user } = useAuth();

useEffect(() => {
  if (!user) {
    const x = a.current;
    x.pause();
    x.removeAttribute('src');
    x.load();
    setQueue([]);
    setIndex(-1);
    setTime(0);
    setDuration(0);
  }
}, [user]);

  useEffect(() => {
    const x = a.current;
    const h = {
      timeupdate: () => setTime(x.currentTime),
      loadedmetadata: () => setDuration(x.duration),
      play: () => setPlaying(true),
      pause: () => setPlaying(false),
    };
    Object.entries(h).forEach(([k, f]) => x.addEventListener(k, f));
    x.volume = 0.8;
    return () => Object.entries(h).forEach(([k, f]) => x.removeEventListener(k, f));
  }, []);

  const load = (q, i) => {
    setQueue(q); setIndex(i);
    a.current.src = q[i].uri;
    a.current.play().catch(() => {});
  };
  const go = (d) => { const i = index + d; if (i >= 0 && i < queue.length) load(queue, i); };

  useEffect(() => { // auto-advance when a track ends
    const x = a.current; const f = () => go(1);
    x.addEventListener('ended', f);
    return () => x.removeEventListener('ended', f);
  });

  const value = {
    track: queue[index], playing, time, duration, volume, load, go,
    toggle: () => (a.current.paused ? a.current.play() : a.current.pause()),
    seek: (t) => { a.current.currentTime = t; },
    setVolume: (v) => { a.current.volume = v; setVolumeState(v); },
  };
  return <PlayerCtx.Provider value={value}>{children}</PlayerCtx.Provider>;
}
