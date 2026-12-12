import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { err } from './api';
import { useAuth, usePlayer } from './context';
import { Cover, Empty, ErrorMsg, Spinner, TrackRow, Vinyl, useFetch } from './components';

const inp = 'w-full rounded-lg border border-paper/15 bg-panel px-3 py-2.5 outline-none focus:border-accent';
const btn = 'rounded-full bg-accent px-6 py-2.5 font-medium text-ink transition hover:opacity-90 disabled:opacity-50';
const Title = ({ children }) => <h2 className="mb-6 font-display text-4xl md:text-5xl">{children}</h2>;

export function AuthPage({ mode }) {
  const reg = mode === 'register';
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ username: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    try { reg ? await register(f) : await login({ email: f.email, password: f.password }); nav('/'); }
    catch (x) { setError(err(x)); }
    setBusy(false);
  };

  return (
    <div className="grid min-h-screen md:grid-cols-[1.1fr_1fr]">
      <div className="relative hidden flex-col justify-between overflow-hidden bg-panel p-12 md:flex">
        <h1 className="font-display text-3xl italic">Dhun</h1>
        <div className="relative mx-auto my-6 h-64 w-64 lg:h-72 lg:w-72">
          <div className="vinyl h-full w-full">
            <i className="absolute inset-[34%] rounded-full bg-accent" />
            <i className="absolute inset-[42%] rounded-full border border-ink/40" />
            <i className="absolute left-[41%] top-[49%] h-[3%] w-[3%] rounded-full bg-ink/70" />
            <i className="absolute inset-[48.5%] rounded-full bg-ink" />
          </div>
          <svg viewBox="0 0 288 288" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
            <circle cx="319" cy="7" r="18" fill="#3a3836" />
            <path d="M319 7 L216 115" stroke="#8a857d" strokeWidth="7" strokeLinecap="round" fill="none" />
            <path d="M216 115 L194 137" stroke="#efe9df" strokeWidth="11" strokeLinecap="round" fill="none" />
          </svg>
        </div>
        <div>
          <p className="max-w-md font-display text-5xl leading-[1.05]">Main character? Then you need a theme song.</p>
          <p className="mt-4 max-w-sm text-paper/60">Upload your tracks, build albums, and listen to everything in one place.</p>
          <p className="mt-8 max-w-sm border-t border-paper/15 pt-3 text-sm text-paper/50">Created by <span className="font-medium text-paper">Ayush</span></p>
        </div>
      </div>
      <div className="grid place-items-center p-6">
        <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4 rounded-3xl border border-paper/10 bg-panel/70 p-8 shadow-2xl shadow-black/40 backdrop-blur">
          <h2 className="font-display text-4xl">{reg ? 'Create your account' : 'Welcome back'}</h2>
          {reg && <input className={inp} placeholder="Username" required value={f.username} onChange={set('username')} />}
          <input className={inp} type="email" placeholder="Email" required value={f.email} onChange={set('email')} />
          <input className={inp} type="password" placeholder="Password" required value={f.password} onChange={set('password')} />
          {reg && (
            <select className={inp} value={f.role} onChange={set('role')}>
              <option value="user">Listener: browse and play music</option>
              <option value="artist">Artist: also upload music and make albums</option>
            </select>
          )}
          <ErrorMsg>{error}</ErrorMsg>
          <button className={btn} disabled={busy}>{busy ? 'Please wait…' : reg ? 'Create account' : 'Log in'}</button>
          <Link className="text-center text-sm text-paper/60 hover:text-paper" to={reg ? '/login' : '/register'}>
            {reg ? 'Already have an account? Log in' : 'New here? Create an account'}
          </Link>
        </form>
      </div>
    </div>
  );
}

export function Home() {
  const { user } = useAuth();
  const { load, track: cur, playing } = usePlayer();
  const [q, setQ] = useState('');
  const [dq, setDq] = useState('');
  useEffect(() => { const t = setTimeout(() => setDq(q), 300); return () => clearTimeout(t); }, [q]);
  const { data, loading, error } = useFetch('/music', dq ? { q: dq } : {});
  const musics = data?.musics || [];
  const hero = musics[0];

  return (
    <>
      {!dq && (
        <section className="relative mb-10 overflow-hidden rounded-3xl border border-paper/10 bg-panel">
          {hero?.coverUrl && <img src={hero.coverUrl} alt="" className="absolute inset-0 h-full w-full scale-125 object-cover opacity-25 blur-3xl" />}
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative flex flex-col items-center gap-8 p-8 md:flex-row md:justify-between md:p-12">
            <div className="max-w-md">
              <p className="text-paper/60">{hero ? 'Newest on Dhun' : `Hi ${user.username}`}</p>
              <h2 className="mt-2 font-display text-5xl leading-tight md:text-6xl">{hero ? hero.title : 'Your library is waiting'}</h2>
              <p className="mt-3 text-paper/60">{hero ? `by ${hero.artist?.username}` : 'No tracks yet. Artists can add the first one from Upload.'}</p>
              {hero && <button className={`${btn} mt-6`} onClick={() => load(musics, 0)}>▶ Play now</button>}
            </div>
            <Vinyl src={hero?.coverUrl} title={hero?.title || 'D'} spin={playing && cur?._id === hero?._id} className="h-56 w-56 shrink-0 md:h-72 md:w-72" />
          </div>
        </section>
      )}
      <input className={`${inp} mb-8`} placeholder="Search tracks by title" value={q} onChange={(e) => setQ(e.target.value)} />
      <ErrorMsg>{error}</ErrorMsg>
      {loading ? <Spinner /> : !musics.length ? (
        dq ? <Empty>No tracks match “{dq}”.</Empty> : null
      ) : (
        <>
          {!dq && (
            <section className="mb-10">
              <h3 className="mb-4 font-display text-3xl">Recently added</h3>
              <div className="-mx-5 flex snap-x gap-5 overflow-x-auto px-5 pb-3">
                {musics.slice(0, 10).map((m, i) => (
                  <button key={m._id} onClick={() => load(musics, i)} className="group w-44 shrink-0 snap-start text-left">
                    <div className="relative">
                      <Cover src={m.coverUrl} title={m.title} className="aspect-square w-full rounded-2xl shadow-xl shadow-black/40" />
                      <span className="absolute bottom-3 right-3 grid h-11 w-11 translate-y-2 place-items-center rounded-full bg-accent text-ink opacity-0 shadow-lg transition group-hover:translate-y-0 group-hover:opacity-100">▶</span>
                    </div>
                    <p className="mt-3 truncate font-medium">{m.title}</p>
                    <p className="truncate text-sm text-paper/50">{m.artist?.username}</p>
                  </button>
                ))}
              </div>
            </section>
          )}
          <section>
            <h3 className="mb-3 font-display text-3xl">{dq ? 'Results' : 'All tracks'}</h3>
            <div className="rounded-2xl bg-panel/60 p-2">
              {musics.map((m, i) => <TrackRow key={m._id} track={m} list={musics} i={i} />)}
            </div>
          </section>
        </>
      )}
    </>
  );
}

function CreateAlbum({ onDone }) {
  const { user } = useAuth();
  const { data } = useFetch('/music');
  const mine = (data?.musics || []).filter((m) => m.artist?._id === user.id);
  const [title, setTitle] = useState('');
  const [picked, setPicked] = useState([]);
  const [error, setError] = useState('');
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = async (e) => {
    e.preventDefault(); setError('');
    try { onDone((await api.post('/music/album', { title, musics: picked })).data.album.id); }
    catch (x) { setError(err(x)); }
  };
  return (
    <form onSubmit={submit} className="mb-10 flex flex-col gap-3 rounded-2xl bg-panel p-5">
      <h3 className="font-display text-2xl">New album</h3>
      <input className={inp} placeholder="Album title" required value={title} onChange={(e) => setTitle(e.target.value)} />
      {mine.length ? mine.map((m) => (
        <label key={m._id} className="flex items-center gap-3"><input type="checkbox" className="accent-accent" checked={picked.includes(m._id)} onChange={() => toggle(m._id)} />{m.title}</label>
      )) : <p className="text-sm text-paper/50">Upload a track first, then add it to an album.</p>}
      <ErrorMsg>{error}</ErrorMsg>
      <button className={`${btn} self-start`}>Create album</button>
    </form>
  );
}

export function Albums() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const { data, loading, error } = useFetch('/music/albums');
  const albums = data?.albums || [];
  return (
    <>
      <div className="flex items-start justify-between"><Title>Albums</Title>
        {user.role !== 'user' && <button className={btn} onClick={() => setOpen(!open)}>{open ? 'Cancel' : 'New album'}</button>}
      </div>
      {open && <CreateAlbum onDone={(id) => nav(`/albums/${id}`)} />}
      <ErrorMsg>{error}</ErrorMsg>
      {loading ? <Spinner /> : !albums.length ? <Empty>No albums yet.</Empty> : (
        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4">
          {albums.map((a) => (
            <Link key={a._id} to={`/albums/${a._id}`}>
              <Cover src={a.musics?.[0]?.coverUrl} title={a.title} className="aspect-square w-full rounded-xl" />
              <p className="mt-2 truncate">{a.title}</p>
              <p className="truncate text-sm text-paper/50">{a.artist?.username} · {a.musics?.length || 0} tracks</p>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

export function AlbumDetail() {
  const { id } = useParams();
  const { load } = usePlayer();
  const { data, loading, error } = useFetch(`/music/albums/${id}`);
  if (loading) return <Spinner />;
  if (error) return <ErrorMsg>{error}</ErrorMsg>;
  const a = data.album;
  const tracks = a.musics || [];
  return (
    <>
      <div className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end">
        <Cover src={tracks[0]?.coverUrl} title={a.title} className="h-48 w-48 rounded-xl text-6xl" />
        <div>
          <h2 className="font-display text-5xl">{a.title}</h2>
          <p className="mt-2 text-paper/60">By {a.artist?.username} · {tracks.length} tracks</p>
          {!!tracks.length && <button className={`${btn} mt-4`} onClick={() => load(tracks, 0)}>Play album</button>}
        </div>
      </div>
      {tracks.length ? tracks.map((m, i) => <TrackRow key={m._id} track={m} list={tracks} i={i} />) : <Empty>This album has no tracks yet.</Empty>}
    </>
  );
}

export function Upload() {
  const { user } = useAuth();
  const nav = useNavigate();
  const [title, setTitle] = useState('');
  const [audio, setAudio] = useState(null);
  const [cover, setCover] = useState(null);
  const [pct, setPct] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (user.role === 'user') return <Empty>Only artist accounts can upload. Create a new account and choose “Artist”.</Empty>;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setError('');
    const fd = new FormData();
    fd.append('title', title); fd.append('music', audio);
    if (cover) fd.append('cover', cover);
    try {
      await api.post('/music/upload', fd, { onUploadProgress: (p) => setPct(Math.round((p.loaded * 100) / (p.total || 1))) });
      nav('/');
    } catch (x) { setError(err(x)); setBusy(false); }
  };
  return (
    <>
      <Title>Upload a track</Title>
      <form onSubmit={submit} className="flex max-w-lg flex-col gap-4">
        <input className={inp} placeholder="Track title" required value={title} onChange={(e) => setTitle(e.target.value)} />
        <label className="text-sm text-paper/60">Audio file (required, up to 30 MB)
          <input className={`${inp} mt-1`} type="file" accept="audio/*" required onChange={(e) => setAudio(e.target.files[0])} /></label>
        <label className="text-sm text-paper/60">Cover image (optional)
          <input className={`${inp} mt-1`} type="file" accept="image/*" onChange={(e) => setCover(e.target.files[0])} /></label>
        <ErrorMsg>{error}</ErrorMsg>
        {busy && <div className="h-2 overflow-hidden rounded bg-panel"><div className="h-full bg-accent transition-all" style={{ width: `${pct}%` }} /></div>}
        <button className={`${btn} self-start`} disabled={busy}>{busy ? `Uploading… ${pct}%` : 'Upload track'}</button>
      </form>
    </>
  );
}

export function Profile() {
  const { user, logout } = useAuth();
  const { data } = useFetch('/music');
  const mine = (data?.musics || []).filter((m) => m.artist?._id === user.id);
  return (
    <>
      <Title>{user.username}</Title>
      <p className="text-paper/60">{user.email} · {user.role === 'user' ? 'Listener' : user.role}</p>
      <button className={`${btn} my-6`} onClick={logout}>Log out</button>
      {user.role !== 'user' && (
        <section><h3 className="mb-2 font-display text-2xl">Your uploads</h3>
          {mine.length ? mine.map((m, i) => <TrackRow key={m._id} track={m} list={mine} i={i} />) : <Empty>You haven’t uploaded anything yet.</Empty>}
        </section>
      )}
    </>
  );
}