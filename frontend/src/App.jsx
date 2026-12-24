import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Bus,
  Users,
  Route as RouteIcon,
  CalendarDays,
  GraduationCap,
  Activity,
  FileBarChart,
  LogOut,
  Search,
  Plus,
  Menu,
  X,
  ArrowUpRight,
  Clock3,
  MapPin,
  ShieldCheck,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';

const nav = [
  { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, roles: ['Admin', 'Management', 'Driver', 'Student'] },
  { id: 'vehicles', label: 'Vehicles', icon: Bus, roles: ['Admin', 'Management'] },
  { id: 'drivers', label: 'Drivers', icon: Users, roles: ['Admin', 'Management'] },
  { id: 'routes', label: 'Routes', icon: RouteIcon, roles: ['Admin', 'Management', 'Student', 'Driver'] },
  { id: 'schedules', label: 'Schedules', icon: CalendarDays, roles: ['Admin', 'Management', 'Student', 'Driver'] },
  { id: 'students', label: 'Students', icon: GraduationCap, roles: ['Admin', 'Management'] },
  { id: 'trips', label: 'Trip tracking', icon: Activity, roles: ['Admin', 'Management', 'Driver', 'Student'] },
  { id: 'reports', label: 'Reports', icon: FileBarChart, roles: ['Admin', 'Management'] }
];

const configs = {
  vehicles: {
    title: 'Vehicle fleet',
    desc: 'Manage the vehicles serving campus routes.',
    fields: [
      ['registration_no', 'Registration number'],
      ['type', 'Vehicle type'],
      ['capacity', 'Capacity'],
      ['status', 'Status'],
      ['current_stop', 'Current stop']
    ],
    labels: ['registration_no', 'type', 'capacity', 'status', 'current_stop']
  },
  drivers: {
    title: 'Driver directory',
    desc: 'Keep driver profiles and vehicle assignments up to date.',
    fields: [
      ['name', 'Driver name'],
      ['contact', 'Contact'],
      ['license_no', 'License number'],
      ['vehicle_id', 'Vehicle ID'],
      ['user_id', 'Login user ID']
    ],
    labels: ['name', 'contact', 'license_no', 'vehicle_id', 'vehicle_registration']
  },
  routes: {
    title: 'Campus routes',
    desc: 'Create routes, start points, destinations and stops.',
    fields: [
      ['route_name', 'Route name'],
      ['start_point', 'Start point'],
      ['end_point', 'End point'],
      ['stops', 'Stops (comma separated)']
    ],
    labels: ['route_name', 'start_point', 'end_point', 'stops']
  },
  schedules: {
    title: 'Route schedules',
    desc: 'Set departure and arrival times for each route.',
    fields: [
      ['route_id', 'Route ID'],
      ['departure_time', 'Departure (HH:MM:SS)'],
      ['arrival_time', 'Arrival (HH:MM:SS)']
    ],
    labels: ['schedule_id', 'route_name', 'departure_time', 'arrival_time']
  },
  students: {
    title: 'Student transport',
    desc: 'Maintain student profiles and route allocations.',
    fields: [
      ['name', 'Student name'],
      ['contact', 'Contact'],
      ['route_id', 'Route ID'],
      ['user_id', 'Login user ID']
    ],
    labels: ['name', 'contact', 'route_name', 'route_id']
  },
  trips: {
    title: 'Trip operations',
    desc: 'Review trip status and the latest stop reported by the driver.',
    fields: [
      ['vehicle_id', 'Vehicle ID'],
      ['driver_id', 'Driver ID'],
      ['schedule_id', 'Schedule ID'],
      ['trip_date', 'Date (YYYY-MM-DD)'],
      ['status', 'Status'],
      ['current_stop', 'Current stop']
    ],
    labels: ['trip_id', 'vehicle_registration', 'driver_name', 'route_name', 'trip_date', 'status', 'current_stop']
  }
};

const RESOURCE_KEYS = {
  vehicles: 'vehicle_id',
  drivers: 'driver_id',
  routes: 'route_id',
  schedules: 'schedule_id',
  students: 'student_id',
  trips: 'trip_id'
};

const statusClass = s => (s || '').toLowerCase().replaceAll(' ', '-');
const getToken = () => localStorage.getItem('tms_token');

async function api(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  if (getToken()) headers.Authorization = `Bearer ${getToken()}`;
  const res = await fetch(`${API}${path}`, { ...options, headers });
  const body = await res.json().catch(() => ({ message: 'Unexpected server response' }));
  if (!res.ok) throw new Error(body.message || body.msg || 'Request failed');
  return body.data;
}

function BusSvg() {
  return (
    <svg className="crossing-bus-svg" viewBox="0 0 140 58" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="headlightBeam" x1="126" y1="36" x2="140" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#d7f45b" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#d7f45b" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Headlight glow */}
      <polygon points="124,33 140,26 140,46 124,41" fill="url(#headlightBeam)" />
      {/* Bus shadow */}
      <ellipse cx="64" cy="52" rx="54" ry="4" fill="#101828" fillOpacity="0.22" />
      {/* Bus body */}
      <g className="bus-chassis">
        <rect x="8" y="10" width="114" height="34" rx="8" fill="#111b2e" stroke="#263959" strokeWidth="1.5" />
        {/* Roof lime accent */}
        <path d="M16 10H112C116 10 119 12 120 15H10C11 12 13 10 16 10Z" fill="#d7f45b" />
        {/* Side lime stripe */}
        <rect x="8" y="31" width="114" height="4.5" fill="#d7f45b" />
        {/* Windows */}
        <rect x="15" y="17" width="16" height="11" rx="2.5" fill="#dce8fa" />
        <rect x="35" y="17" width="16" height="11" rx="2.5" fill="#dce8fa" />
        <rect x="55" y="17" width="16" height="11" rx="2.5" fill="#dce8fa" />
        <rect x="75" y="17" width="16" height="11" rx="2.5" fill="#dce8fa" />
        {/* Front windshield */}
        <path d="M96 17H113C116 17 118 19 119 22L120 28H96V17Z" fill="#e8f2ff" />
        {/* UOC badge */}
        <rect x="15" y="37" width="24" height="3.5" rx="1.5" fill="#ffffff" fillOpacity="0.28" />
        {/* Taillight & Headlight */}
        <rect x="6" y="34" width="3.5" height="6" rx="1.5" fill="#ff5a5f" />
        <rect x="119" y="34" width="4" height="6" rx="1.5" fill="#d7f45b" />
      </g>
      {/* Wheels */}
      <g className="bus-wheel" style={{ transformOrigin: '32px 45px' }}>
        <circle cx="32" cy="45" r="8" fill="#1c2738" stroke="#e9edf3" strokeWidth="1.5" />
        <circle cx="32" cy="45" r="3.5" fill="#d7f45b" />
        <line x1="32" y1="39" x2="32" y2="51" stroke="#111b2e" strokeWidth="1.2" />
        <line x1="26" y1="45" x2="38" y2="45" stroke="#111b2e" strokeWidth="1.2" />
      </g>
      <g className="bus-wheel" style={{ transformOrigin: '96px 45px' }}>
        <circle cx="96" cy="45" r="8" fill="#1c2738" stroke="#e9edf3" strokeWidth="1.5" />
        <circle cx="96" cy="45" r="3.5" fill="#d7f45b" />
        <line x1="96" y1="39" x2="96" y2="51" stroke="#111b2e" strokeWidth="1.2" />
        <line x1="90" y1="45" x2="102" y2="45" stroke="#111b2e" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

function ClickBusOverlay() {
  const [buses, setBuses] = useState([]);
  const [ripples, setRipples] = useState([]);
  const nextId = useRef(1);
  const timers = useRef([]);

  useEffect(() => {
    const handleClick = e => {
      const id = nextId.current++;
      setBuses(prev => [...prev.slice(-3), { id }]);
      if (e.clientX > 0 || e.clientY > 0) {
        setRipples(prev => [...prev.slice(-5), { id, x: e.clientX, y: e.clientY }]);
      }
      const timer = setTimeout(() => {
        setBuses(prev => prev.filter(item => item.id !== id));
        setRipples(prev => prev.filter(item => item.id !== id));
      }, 1300);
      timers.current.push(timer);
    };

    window.addEventListener('click', handleClick);
    return () => {
      window.removeEventListener('click', handleClick);
      timers.current.forEach(clearTimeout);
    };
  }, []);

  return (
    <div className="bus-stage" aria-hidden="true">
      {ripples.map(r => (
        <span key={`ripple-${r.id}`} className="click-ripple" style={{ left: r.x, top: r.y }} />
      ))}
      <div className={`bus-road-strip ${buses.length ? 'visible' : ''}`} />
      {buses.map(b => (
        <div key={`bus-${b.id}`} className="crossing-bus-track">
          <div className="bus-speed-lines">
            <span />
            <span />
            <span />
          </div>
          <BusSvg />
        </div>
      ))}
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState('admin@uoc.edu.pk');
  const [password, setPassword] = useState('Pass123!');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const d = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      localStorage.setItem('tms_token', d.access_token);
      onLogin(d.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <motion.div
        className="login-art"
        initial={{ opacity: 0, x: -25 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="brand-mark">
          <Bus size={25} />
        </div>
        <span className="eyebrow">UNIVERSITY OF CHAKWAL</span>
        <h1>
          Every journey,
          <br />
          <em>well managed.</em>
        </h1>
        <p>One connected workspace for campus vehicles, routes, drivers and students.</p>
        <div className="road-art">
          <div className="road-line" />
          <Bus size={72} />
          <span className="road-dot" />
        </div>
        <div className="login-foot">
          TRANSPORT MANAGEMENT SYSTEM <span>•</span> GROUP 7
        </div>
      </motion.div>
      <motion.form
        className="login-panel"
        onSubmit={submit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        <div className="mobile-brand">
          <Bus /> UOC Transport
        </div>
        <span className="eyebrow">WELCOME BACK</span>
        <h2>Sign in to your workspace</h2>
        <p className="muted">Use your registered university account.</p>
        <label>Email address</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} required />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
        <div className="login-meta">
          <span>
            <ShieldCheck size={14} /> Secure role-based access
          </span>
          <span>30 min session</span>
        </div>
        {error && <div className="error">{error}</div>}
        <button className="primary full" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'} <ArrowUpRight size={17} />
        </button>
        <div className="demo-note">
          Demo accounts are listed in the project README. Password: <b>Pass123!</b>
        </div>
      </motion.form>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [toast, setToast] = useState('');
  const [apiState, setApiState] = useState('checking');
  const toastTimer = useRef(null);

  useEffect(() => {
    const t = getToken();
    if (t) {
      api('/auth/me')
        .then(setUser)
        .catch(() => localStorage.removeItem('tms_token'));
    }
  }, []);

  useEffect(() => {
    api('/health')
      .then(() => setApiState('connected'))
      .catch(() => setApiState('offline'));
  }, [refresh]);

  function notify(msg) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3000);
  }

  function logout() {
    localStorage.removeItem('tms_token');
    setUser(null);
    setPage('dashboard');
  }

  if (!user) {
    return (
      <>
        <Login
          onLogin={u => {
            setUser(u);
            setPage('dashboard');
          }}
        />
        <ClickBusOverlay />
      </>
    );
  }

  const allowed = nav.filter(n => n.roles.includes(user.role));

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="side-brand">
          <div className="brand-mark small">
            <Bus size={20} />
          </div>
          <div>
            <b>UOC Transit</b>
            <small>TRANSPORT PORTAL</small>
          </div>
          <button className="close-nav" onClick={() => setMobileOpen(false)}>
            <X />
          </button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>
          {allowed.map(n => (
            <button
              key={n.id}
              className={`nav-item ${page === n.id ? 'active' : ''}`}
              onClick={() => {
                setPage(n.id);
                setMobileOpen(false);
              }}
            >
              <n.icon size={18} />
              <span>{n.label}</span>
              {page === n.id && <ChevronRight size={15} className="nav-arrow" />}
            </button>
          ))}
        </nav>
        <div className="side-bottom">
          <div className="help-card">
            <div className="help-icon">
              <ShieldCheck size={17} />
            </div>
            <b>Campus mobility</b>
            <p>Transport information, all in one place.</p>
          </div>
          <button className="profile" onClick={logout}>
            <div className="avatar">{user.name?.slice(0, 1) || 'U'}</div>
            <div className="profile-info">
              <b>{user.name}</b>
              <small>{user.role}</small>
            </div>
            <LogOut size={17} />
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)}>
            <Menu />
          </button>
          <div className="crumb">
            Workspace <span>/</span> <b>{allowed.find(n => n.id === page)?.label || 'Overview'}</b>
          </div>
          <div className="top-actions">
            <span className={`api-pill ${apiState}`}>
              <i />
              {apiState === 'connected' ? 'API connected' : apiState === 'offline' ? 'API offline' : 'Connecting'}
            </span>
            <button className="icon-btn" title="Refresh" onClick={() => setRefresh(x => x + 1)}>
              <RefreshCw size={17} />
            </button>
            <div className="top-avatar">{user.name?.slice(0, 1)}</div>
          </div>
        </header>
        <section className="content-area">
          <AnimatePresence mode="wait">
            <motion.div
              key={page}
              initial={{ opacity: 0, x: 18, filter: 'blur(3px)' }}
              animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: -16, filter: 'blur(2px)' }}
              transition={{ duration: 0.24, ease: 'easeInOut' }}
            >
              {page === 'dashboard' ? (
                <Dashboard user={user} refresh={refresh} />
              ) : page === 'reports' ? (
                <Reports refresh={refresh} />
              ) : (
                <ResourcePage key={page} resource={page} user={user} refresh={refresh} notify={notify} />
              )}
            </motion.div>
          </AnimatePresence>
        </section>
        <footer className="footer">
          <span>© 2026 University of Chakwal · Group 7</span>
          <span>
            Transport Management System <b>v1.0</b>
          </span>
        </footer>
      </main>
      <AnimatePresence>
        {toast && (
          <motion.div
            className="toast"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
      <ClickBusOverlay />
    </div>
  );
}

function PageHeading({ eyebrow, title, desc, action }) {
  return (
    <div className="page-heading">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {action}
    </div>
  );
}

function Dashboard({ user, refresh }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard')
      .then(d => {
        setData(d);
        setError('');
      })
      .catch(e => setError(e.message));
  }, [refresh]);

  const admin = user.role === 'Admin' || user.role === 'Management';
  const stats = admin
    ? [
        ['Vehicles', data?.vehicles ?? '—', Bus, 'fleet'],
        ['Drivers', data?.drivers ?? '—', Users, 'people'],
        ['Routes', data?.routes ?? '—', RouteIcon, 'routes'],
        ['Students', data?.students ?? '—', GraduationCap, 'students']
      ]
    : [];

  return (
    <>
      <PageHeading
        eyebrow="TRANSPORT OVERVIEW"
        title={`Good day, ${user.name.split(' ')[0]}.`}
        desc="Here is what is happening across your campus transport network."
        action={
          <div className="date-chip">
            <Clock3 size={15} />
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </div>
        }
      />
      {error && <div className="error">{error}</div>}
      {admin ? (
        <>
          <div className="stats-grid">
            {stats.map(([label, value, Icon, kind], i) => (
              <motion.div
                className="stat-card"
                key={label}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <div className={`stat-icon ${kind}`}>
                  <Icon size={19} />
                </div>
                <div className="stat-label">{label}</div>
                <div className="stat-value">{data ? value : '—'}</div>
                <div className="stat-caption">Registered in system</div>
              </motion.div>
            ))}
          </div>
          <div className="dashboard-grid">
            <div className="panel">
              <div className="panel-head">
                <div>
                  <h3>Live operations</h3>
                  <p>Current trip activity reported by drivers</p>
                </div>
                <span className="live-label">
                  <i /> UPDATED DATA
                </span>
              </div>
              <div className="operation-banner">
                <div className="operation-symbol">
                  <Activity />
                </div>
                <div>
                  <b>{data?.active_trips ?? '—'} active trips</b>
                  <span>Assigned, on-route or delayed</span>
                </div>
                <div className="operation-complete">
                  <b>{data?.completed_trips ?? '—'}</b>
                  <span>Completed</span>
                </div>
              </div>
              <h4 className="subheading">Recent trips</h4>
              <TripTable rows={data?.recent_trips || []} />
            </div>
            <div className="panel insight-panel">
              <div className="panel-head">
                <div>
                  <h3>Network snapshot</h3>
                  <p>At a glance</p>
                </div>
                <div className="round-icon">
                  <ArrowUpRight size={17} />
                </div>
              </div>
              <div className="snapshot-row">
                <span>Transport coverage</span>
                <b>{data?.routes ?? 0} routes</b>
              </div>
              <div className="snapshot-row">
                <span>Fleet capacity records</span>
                <b>{data?.vehicles ?? 0} vehicles</b>
              </div>
              <div className="snapshot-row">
                <span>Student allocations</span>
                <b>{data?.students ?? 0} students</b>
              </div>
              <div className="insight-note">
                <MapPin size={17} />
                <span>Vehicle positions and stops are based on the latest manual driver update.</span>
              </div>
            </div>
          </div>
        </>
      ) : (
        <RoleDashboard user={user} data={data} />
      )}
    </>
  );
}

function RoleDashboard({ user, data }) {
  const rows = user.role === 'Driver' ? data?.assigned_trips || [] : data?.trips || [];
  return (
    <div className="panel">
      <div className="panel-head">
        <div>
          <h3>{user.role === 'Driver' ? 'My assigned trips' : 'My transport information'}</h3>
          <p>Latest information retrieved from the transport database.</p>
        </div>
      </div>
      {user.role === 'Student' && (
        <div className="operation-banner">
          <div className="operation-symbol">
            <GraduationCap />
          </div>
          <div>
            <b>{data?.student?.route_name || 'No route assigned'}</b>
            <span>Your current transport route</span>
          </div>
        </div>
      )}
      <TripTable rows={rows} />
    </div>
  );
}

function TripTable({ rows }) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Vehicle</th>
            <th>Driver</th>
            <th>Route</th>
            <th>Date</th>
            <th>Status</th>
            <th>Current stop</th>
          </tr>
        </thead>
        <tbody>
          {rows.length ? (
            rows.map(r => (
              <tr key={r.trip_id}>
                <td>
                  <b>{r.vehicle_registration || '—'}</b>
                </td>
                <td>{r.driver_name || '—'}</td>
                <td>{r.route_name || '—'}</td>
                <td>{r.trip_date || '—'}</td>
                <td>
                  <span className={`status ${statusClass(r.status)}`}>{r.status}</span>
                </td>
                <td>{r.current_stop || 'Not updated'}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6" className="empty">
                No trip information is available right now.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function ResourcePage({ resource, user, refresh, notify }) {
  const cfg = configs[resource];
  const key = RESOURCE_KEYS[resource];
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const canEdit = user.role === 'Admin';
  const hasActions = canEdit || (resource === 'trips' && user.role === 'Driver');

  async function load() {
    setLoading(true);
    try {
      setRows(await api(`/${resource}?search=${encodeURIComponent(search)}`));
      setError('');
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [resource, refresh, search]);

  function defaultStatus() {
    return resource === 'trips' ? 'Scheduled' : resource === 'vehicles' ? 'Available' : 'Active';
  }

  function openForm(row = null) {
    setEditing(row);
    if (row) {
      setForm(Object.fromEntries(cfg.fields.map(([k]) => [k, row[k] ?? ''])));
    } else {
      const initial = {};
      if (cfg.fields.some(([k]) => k === 'status')) {
        initial.status = defaultStatus();
      }
      setForm(initial);
    }
    setShowForm(true);
    setError('');
  }

  async function save(e) {
    e.preventDefault();
    try {
      const payload =
        user.role === 'Driver' && resource === 'trips'
          ? { status: form.status, current_stop: form.current_stop ?? '' }
          : { ...form };
      for (const k of Object.keys(payload)) {
        if (payload[k] === '') payload[k] = null;
      }
      const url = editing ? `/${resource}/${editing[key]}` : `/${resource}`;
      await api(url, {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(payload)
      });
      setShowForm(false);
      notify(editing ? 'Record updated' : 'Record created');
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  async function remove(row) {
    if (!confirm('Delete this record? Linked records may prevent deletion.')) return;
    try {
      await api(`/${resource}/${row[key]}`, { method: 'DELETE' });
      notify('Record deleted');
      load();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <PageHeading
        eyebrow="MANAGE TRANSPORT"
        title={cfg.title}
        desc={cfg.desc}
        action={
          canEdit ? (
            <button className="primary" onClick={() => openForm()}>
              <Plus size={17} /> Add new
            </button>
          ) : null
        }
      />
      <div className="panel">
        <div className="toolbar">
          <div className="search-box">
            <Search size={17} />
            <input placeholder={`Search ${resource}...`} value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <span className="record-count">{rows.length} records</span>
        </div>
        {error && <div className="error">{error}</div>}
        {loading ? (
          <div className="empty">Loading records…</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  {cfg.labels.map(k => (
                    <th key={k}>{k.replaceAll('_', ' ')}</th>
                  ))}
                  {hasActions && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {rows.length ? (
                  rows.map(row => (
                    <tr key={row[key]}>
                      {cfg.labels.map(k => (
                        <td key={k}>
                          {k === 'status' ? (
                            <span className={`status ${statusClass(row[k])}`}>{row[k]}</span>
                          ) : (
                            row[k] ?? '—'
                          )}
                        </td>
                      ))}
                      {hasActions && (
                        <td>
                          <div className="row-actions">
                            {canEdit && <button onClick={() => openForm(row)}>Edit</button>}
                            {canEdit && (
                              <button className="danger-link" onClick={() => remove(row)}>
                                Delete
                              </button>
                            )}
                            {resource === 'trips' && user.role === 'Driver' && (
                              <button onClick={() => openForm(row)}>Update trip</button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={cfg.labels.length + (hasActions ? 1 : 0)} className="empty">
                      No records found. Add a record or change your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <AnimatePresence>
        {showForm && (
          <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && setShowForm(false)}>
            <motion.div
              className="modal"
              initial={{ opacity: 0, y: 25, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 15 }}
            >
              <div className="modal-head">
                <div>
                  <span className="eyebrow">{editing ? 'UPDATE RECORD' : 'NEW RECORD'}</span>
                  <h2>
                    {editing ? 'Edit' : 'Add'} {resource.slice(0, -1)}
                  </h2>
                </div>
                <button className="icon-btn" onClick={() => setShowForm(false)}>
                  <X />
                </button>
              </div>
              <form onSubmit={save}>
                <div className="form-grid">
                  {cfg.fields
                    .filter(([k]) => !(user.role === 'Driver' && resource === 'trips' && !['status', 'current_stop'].includes(k)))
                    .map(([k, label]) => (
                      <label key={k}>
                        {label}
                        {k === 'status' ? (
                          <select
                            value={form[k] ?? defaultStatus()}
                            onChange={e => setForm({ ...form, [k]: e.target.value })}
                          >
                            {(resource === 'trips'
                              ? ['Scheduled', 'Assigned', 'On Route', 'Delayed', 'Completed']
                              : resource === 'vehicles'
                                ? ['Available', 'Assigned', 'On Route', 'Maintenance']
                                : ['Active', 'Inactive']
                            ).map(v => (
                              <option key={v} value={v}>
                                {v}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            required={[
                              'name',
                              'registration_no',
                              'type',
                              'capacity',
                              'route_name',
                              'start_point',
                              'end_point',
                              'license_no',
                              'route_id',
                              'departure_time',
                              'arrival_time',
                              'vehicle_id',
                              'driver_id',
                              'schedule_id',
                              'trip_date'
                            ].includes(k)}
                            type={
                              ['capacity', 'vehicle_id', 'driver_id', 'schedule_id', 'route_id', 'user_id'].includes(k)
                                ? 'number'
                                : k === 'trip_date'
                                  ? 'date'
                                  : 'text'
                            }
                            placeholder={label}
                            value={form[k] ?? ''}
                            onChange={e => setForm({ ...form, [k]: e.target.value })}
                          />
                        )}
                      </label>
                    ))}
                </div>
                {error && <div className="error">{error}</div>}
                <div className="modal-actions">
                  <button type="button" className="secondary" onClick={() => setShowForm(false)}>
                    Cancel
                  </button>
                  <button className="primary">{editing ? 'Save changes' : 'Create record'}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

function Reports({ refresh }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/reports/summary')
      .then(d => {
        setData(d);
        setError('');
      })
      .catch(e => setError(e.message));
  }, [refresh]);

  return (
    <>
      <PageHeading
        eyebrow="INSIGHTS & ANALYTICS"
        title="Transport reports"
        desc="A clear summary of fleet availability and trip activity."
      />
      <div className="report-grid">
        <div className="panel">
          <h3>Vehicles by status</h3>
          {(data?.vehicles_by_status || []).map(x => (
            <div className="bar-row" key={x.status}>
              <span>{x.status}</span>
              <div className="bar-track">
                <i style={{ width: `${Math.min(100, x.count * 12)}%` }} />
              </div>
              <b>{x.count}</b>
            </div>
          ))}
        </div>
        <div className="panel">
          <h3>Trips by status</h3>
          {(data?.trips_by_status || []).map(x => (
            <div className="bar-row" key={x.status}>
              <span>{x.status}</span>
              <div className="bar-track">
                <i style={{ width: `${Math.min(100, x.count * 12)}%` }} />
              </div>
              <b>{x.count}</b>
            </div>
          ))}
        </div>
      </div>
      {error && <div className="error">{error}</div>}
    </>
  );
}

export default App;
