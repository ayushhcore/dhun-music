import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import api, { err } from './api';
import { useAuth, usePlayer } from './context';

export const fmt = (s) => (!s || !isFinite(s) ? '0:00' : `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`);
const hue = (s) => [...(s || 'x')].reduce((n, c) => n + c.charCodeAt(0), 0) % 360;

export function useFetch(url, params = {}) {
  const [s, set] = useState({ data: null, loading: true, error: '' });
  useEffect(() => {
    let on = true;
    set((x) => ({ ...x, loading: true }));
    api.get(url, { params }).then((r) => on && set({ data: r.data, loading: false, error: '' }))
      .catch((e) => on && set({ data: null, loading: false, error: err(e) }));
    return () => { on = false; };
  }, [url, JSON.stringify(params)]);
  return s;
}

export const Spinner = ({ full }) => <div className={`grid place-items-center text-paper/50 ${full ? 'h-screen' : 'py-16'}`}>Loading…</div>;
export const Empty = ({ children }) => <div className="rounded-2xl border border-dashed border-paper/15 p-10 text-center text-paper/55">{children}</div>;
export const ErrorMsg = ({ children }) => (children ? <p role="alert" className="rounded-lg bg-red-400/10 px-3 py-2 text-sm text-red-300">{children}</p> : null);

export function Cover({ src, title, className = '' }) {
  if (src) return <img src={src} alt="" className={`object-cover ${className}`} />;
  return (
    <div className={`grid place-items-center font-display text-3xl text-ink/60 ${className}`}
      style={{ background: `linear-gradient(135deg,hsl(${hue(title)} 40% 68%),hsl(${(hue(title) + 60) % 360} 35% 42%))` }}>
      {(title || '?')[0].toUpperCase()}
    </div>
  );
}

export const Eq = () => <span className="eq inline-flex h-4 items-end gap-0.5 text-accent"><span /><span /><span /></span>;

export function Vinyl({ src, title, spin, className = '' }) {
  return (
    <div className={`vinyl ${spin ? '' : 'paused'} ${className}`}>
      <Cover src={src} title={title} className="absolute inset-[31%] rounded-full text-4xl" />
      <i className="absolute inset-[48.5%] rounded-full bg-ink" />
    </div>
  );
}

export function TrackRow({ track, list, i }) {
  const { track: cur, playing, load } = usePlayer();
  const on = cur?._id === track._id;
  return (
    <button onClick={() => load(list, i)} className={`flex w-full items-center gap-4 rounded-xl px-3 py-2 text-left transition hover:bg-paper/5 ${on ? 'bg-paper/5' : ''}`}>
      <span className="grid w-5 place-items-center text-sm text-paper/40">{on && playing ? <Eq /> : i + 1}</span>
      <Cover src={track.coverUrl} title={track.title} className="h-11 w-11 rounded-md text-lg" />
      <span className="min-w-0 flex-1">
        <span className={`block truncate ${on ? 'text-accent' : ''}`}>{track.title}</span>
        <span className="block truncate text-sm text-paper/50">{track.artist?.username}</span>
      </span>
    </button>
  );
}

function PlayerBar() {
  const { track, playing, toggle, go, time, duration, seek, volume, setVolume } = usePlayer();
  if (!track) return null;
  const bar = <input aria-label="Seek" type="range" min="0" max={duration || 0} step="1" value={time} onChange={(e) => seek(+e.target.value)} className="w-full accent-accent" />;
  return (
    <div className="fixed inset-x-3 bottom-[4.25rem] z-10 rounded-2xl border border-paper/10 bg-panel/80 px-4 py-3 shadow-2xl shadow-black/50 backdrop-blur-xl md:bottom-4 md:left-64 md:right-4">
      <div className="mx-auto flex max-w-5xl items-center gap-4">
        <Cover src={track.coverUrl} title={track.title} className="h-12 w-12 shrink-0 rounded-md text-lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{track.title}</p>
          <p className="truncate text-sm text-paper/50">{track.artist?.username}</p>
        </div>
        <div className="flex items-center gap-3">
          <button aria-label="Previous" onClick={() => go(-1)}>⏮</button>
          <button aria-label={playing ? 'Pause' : 'Play'} onClick={toggle} className="grid h-10 w-10 place-items-center rounded-full bg-accent text-ink">{playing ? '❚❚' : '▶'}</button>
          <button aria-label="Next" onClick={() => go(1)}>⏭</button>
        </div>
        <div className="hidden w-72 items-center gap-2 text-xs text-paper/50 md:flex"><span>{fmt(time)}</span>{bar}<span>{fmt(duration)}</span></div>
        <input aria-label="Volume" type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => setVolume(+e.target.value)} className="hidden w-20 accent-accent md:block" />
      </div>
      <div className="mt-2 flex items-center gap-2 text-xs text-paper/50 md:hidden"><span>{fmt(time)}</span>{bar}<span>{fmt(duration)}</span></div>
    </div>
  );
}

export function Layout({ children }) {
  const { user } = useAuth();
  const links = [['/', '⌂', 'Discover'], ['/albums', '◐', 'Albums'], ...(user.role !== 'user' ? [['/upload', '⇧', 'Upload']] : []), ['/profile', '☻', 'Profile']];
  const side = ({ isActive }) => `flex items-center gap-3 rounded-full px-4 py-2.5 transition ${isActive ? 'bg-paper/10 text-accent' : 'text-paper/60 hover:bg-paper/5 hover:text-paper'}`;
  const tab = ({ isActive }) => `flex flex-col items-center text-xs ${isActive ? 'text-accent' : 'text-paper/60'}`;
  const Logo = () => <span className="flex items-center gap-3 font-display text-2xl italic"><i className="vinyl paused inline-block h-7 w-7" />Dhun</span>;
  return (
    <div className="min-h-screen md:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-paper/10 bg-ink/40 p-5 backdrop-blur md:flex">
        <Logo />
        <nav className="mt-10 flex flex-col gap-1">{links.map(([to, ic, l]) => <NavLink key={to} to={to} end className={side}><span className="w-4 text-center">{ic}</span>{l}</NavLink>)}</nav>
        <div className="mt-auto flex items-center gap-3 rounded-2xl bg-panel p-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-accent font-semibold text-ink">{user.username[0].toUpperCase()}</span>
          <span className="min-w-0"><span className="block truncate">{user.username}</span><span className="block text-xs text-paper/50">{user.role === 'user' ? 'Listener' : user.role}</span></span>
        </div>
        <p className="mt-3 px-2 text-xs text-paper/40">Created by Ayush</p>
      </aside>
      <header className="sticky top-0 z-20 border-b border-paper/10 bg-ink/80 px-5 py-3 backdrop-blur md:hidden"><Logo /></header>
      <main className="mx-auto max-w-5xl px-5 pb-56 pt-8 md:pb-40">{children}</main>
      <PlayerBar />
      <nav className="fixed inset-x-0 bottom-0 z-20 flex h-14 items-center justify-around border-t border-paper/10 bg-ink/95 md:hidden">
        {links.map(([to, ic, l]) => <NavLink key={to} to={to} end className={tab}><span className="text-lg leading-none">{ic}</span>{l}</NavLink>)}
      </nav>
    </div>
  );
}