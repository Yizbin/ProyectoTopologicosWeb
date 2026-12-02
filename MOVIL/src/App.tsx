import { useState, type FormEvent, type ReactNode } from 'react';
import { IonApp, IonContent, IonPage, IonIcon, IonAlert } from '@ionic/react';
import { arrowBackOutline, arrowForwardOutline, calendarOutline, checkmarkCircleOutline, homeOutline, personOutline, qrCodeOutline, scanOutline, timeOutline, peopleOutline, businessOutline, desktopOutline, leafOutline, logOutOutline } from 'ionicons/icons';
import { Link, Navigate, NavLink, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { dateLabel, endHour, initialBookings, localDate, money, spaces, type Booking, type Space } from './demo';

function Icon({ icon }: { icon: string }) { return <IonIcon icon={icon} aria-hidden="true" />; }
function Brand() { return <div className="brand"><span className="brand-mark">CN</span><span><strong>Casa Norte</strong><small>ESPACIOS Y RESERVAS</small></span></div>; }
function SpaceArt({ space }: { space: Space }) { return <div className={`space-art ${space.tone}`}><span className="art-orbit" /><Icon icon={space.type === 'PC' ? desktopOutline : space.type === 'Sala' ? businessOutline : leafOutline} /><span className="art-caption">CASA NORTE / {space.type.toUpperCase()}</span></div>; }
function Heading({ title, subtitle, back }: { title: string; subtitle?: string; back?: string }) { return <div className="page-heading">{back && <Link className="back" to={back}><Icon icon={arrowBackOutline} /> Volver</Link>}<h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>; }
function ButtonLink({ to, children, secondary = false }: { to: string; children: ReactNode; secondary?: boolean }) { return <Link className={`button ${secondary ? 'secondary' : ''}`} to={to}>{children}</Link>; }
function Notice({ children }: { children: ReactNode }) { return <div className="notice" role="status">{children}</div>; }
function SpaceCard({ space }: { space: Space }) { return <Link to={`/espacios/${space.id}`} className="space-card"><SpaceArt space={space} /><div className="space-card-body"><div className="row"><span className="eyebrow">{space.type}</span><span className="available">Disponible · ejemplo</span></div><h3>{space.name}</h3><p><Icon icon={peopleOutline} /> Hasta {space.capacity} {space.capacity === 1 ? 'persona' : 'personas'} · Sede Centro</p><div className="row"><span><strong>{money(space.price)}</strong><small> / hora</small></span><span className="round-arrow"><Icon icon={arrowForwardOutline} /></span></div></div></Link>; }
function BookingCard({ booking }: { booking: Booking }) { const space = spaces.find(s => s.id === booking.spaceId)!; return <Link to={`/reservas/${booking.id}`} className="booking-card"><div className="row"><span className={`badge ${booking.status.toLowerCase()}`}>{booking.status}</span><small>{booking.id}</small></div><h3>{space.name}</h3><p><Icon icon={calendarOutline} /> {dateLabel(booking.date)}</p><p><Icon icon={timeOutline} /> {booking.hour} – {endHour(booking.hour, booking.duration)}</p><div className="row booking-bottom"><span>Ver reservación</span><Icon icon={arrowForwardOutline} /></div></Link>; }

export function App() {
  const [signedIn, setSignedIn] = useState(false);
  const [name, setName] = useState('Andrea');
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const navigate = useNavigate();
  function enter(value: string) { setName(value.trim() || 'Andrea'); setSignedIn(true); navigate('/inicio', { replace: true }); }
  function logout() { setSignedIn(false); setBookings(initialBookings); navigate('/login', { replace: true }); }
  return <IonApp><IonPage><IonContent><div className="app-shell"><header className="app-header"><Brand /><span className="demo-pill">Vista previa</span></header><div className="demo-banner">Datos de ejemplo · sin conexión al servicio</div><main id="main-content"><Routes>
    <Route path="/login" element={signedIn ? <Navigate to="/inicio" replace /> : <Login onEnter={enter} />} />
    <Route path="/registro" element={signedIn ? <Navigate to="/inicio" replace /> : <Register onEnter={enter} />} />
    <Route path="/*" element={signedIn ? <Routes>
      <Route path="inicio" element={<Home name={name} bookings={bookings} />} />
      <Route path="escanear" element={<Scanner />} />
      <Route path="espacios" element={<Catalog />} />
      <Route path="espacios/:id" element={<SpaceDetail />} />
      <Route path="espacios/:id/reservar" element={<Reserve onCreate={b => setBookings(current => [b, ...current])} />} />
      <Route path="reservas" element={<Bookings bookings={bookings} />} />
      <Route path="reservas/:id" element={<BookingDetail bookings={bookings} onCancel={id => setBookings(current => current.map(b => b.id === id ? { ...b, status: 'Cancelada' } : b))} />} />
      <Route path="perfil" element={<Profile name={name} onLogout={logout} />} />
      <Route path="*" element={<Navigate to="/inicio" replace />} />
    </Routes> : <Navigate to="/login" replace />} />
  </Routes></main>{signedIn && <nav className="bottom-nav" aria-label="Navegación principal"><NavLink to="/inicio"><Icon icon={homeOutline} /><span>Inicio</span></NavLink><NavLink to="/escanear"><Icon icon={scanOutline} /><span>Escanear</span></NavLink><NavLink to="/reservas"><Icon icon={calendarOutline} /><span>Mis reservas</span></NavLink><NavLink to="/perfil"><Icon icon={personOutline} /><span>Mi cuenta</span></NavLink></nav>}</div></IonContent></IonPage></IonApp>;
}

function Login({ onEnter }: { onEnter: (name: string) => void }) {
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); onEnter('Andrea'); }
  return <div className="auth-page"><div className="auth-art"><Icon icon={leafOutline} /><span>Un lugar para tus ideas.</span></div><Heading title="Qué bueno verte." subtitle="Tu próximo espacio está a unos pasos." /><form onSubmit={submit} className="stack"><label>Correo electrónico<input type="email" autoComplete="email" placeholder="tu@correo.com" required /></label><label>Contraseña<input type="password" autoComplete="current-password" placeholder="Escribe tu contraseña" required /></label><button className="button" type="submit">Iniciar sesión <Icon icon={arrowForwardOutline} /></button></form><div className="divider"><span>o explora el diseño</span></div><button className="button secondary" onClick={() => onEnter('Andrea')}>Entrar a la demostración</button><p className="auth-footer">¿Aún no tienes cuenta? <Link to="/registro">Regístrate</Link></p><Notice>Acceso simulado. No se envían ni guardan tus credenciales.</Notice></div>;
}

function Register({ onEnter }: { onEnter: (name: string) => void }) {
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); const values = new FormData(e.currentTarget); onEnter(String(values.get('nombre'))); }
  return <><Heading back="/login" title="Haz espacio para ti." subtitle="Crea tu cuenta de Casa Norte." /><form className="stack" onSubmit={submit}><label>Nombre completo<input name="nombre" autoComplete="name" required placeholder="¿Cómo te llamas?" maxLength={80} /></label><label>Correo electrónico<input type="email" autoComplete="email" required placeholder="tu@correo.com" /></label><label>Teléfono<input type="tel" autoComplete="tel" required placeholder="Tu número de contacto" /></label><label>Contraseña<input type="password" autoComplete="new-password" minLength={8} required placeholder="Al menos 8 caracteres" /></label><button className="button">Crear cuenta de ejemplo</button></form><Notice>Este formulario solo muestra la experiencia. No crea una cuenta real.</Notice></>;
}

function Home({ name, bookings }: { name: string; bookings: Booking[] }) {
  const next = [...bookings].filter(b => ['Pendiente', 'Confirmada'].includes(b.status) && b.date >= localDate()).sort((a, b) => `${a.date}${a.hour}`.localeCompare(`${b.date}${b.hour}`))[0];
  return <><Heading title={`Hola, ${name.split(' ')[0]}.`} subtitle="Encuentra tu espacio para hoy." /><section className="scan-hero"><div className="hero-icon"><Icon icon={qrCodeOutline} /></div><span className="eyebrow">YA ESTÁS EN CASA NORTE</span><h2>Escanea.<br />Elige. Reserva.</h2><p>Encuentra el QR de tu espacio y consulta sus horarios.</p><ButtonLink to="/escanear">Escanear un espacio <Icon icon={scanOutline} /></ButtonLink><Link className="hero-link" to="/espacios">Prefiero elegir un espacio</Link></section><div className="section-title"><h2>Tu próxima visita</h2><Link to="/reservas">Ver todas</Link></div>{next ? <BookingCard booking={next} /> : <div className="empty-inline">Todavía no tienes una próxima visita. Elige un espacio para comenzar.</div>}<div className="section-title"><h2>Un espacio para cada plan</h2></div><SpaceCard space={spaces[0]} /></>;
}

function Scanner() {
  const [state, setState] = useState<'ready' | 'denied' | 'unavailable' | 'invalid'>('ready');
  return <><Heading title="Encuentra tu espacio" subtitle="Escanea el QR para elegir personas, tiempo y revisar el precio de tu reserva." /><div className="scanner"><div className="scan-frame"><Icon icon={qrCodeOutline} /><span className="scan-line" /></div><span>Coloca el código dentro del recuadro</span></div><Notice>Vista previa del escáner. La cámara no se activa en este avance.</Notice>{state !== 'ready' && <div className="error-panel" role="alert"><h3>{state === 'denied' ? 'No tenemos acceso a tu cámara' : state === 'unavailable' ? 'Cámara no disponible' : 'No reconocemos este código'}</h3><p>{state === 'denied' ? 'Puedes habilitar el permiso en los ajustes del dispositivo o elegir tu espacio manualmente.' : state === 'unavailable' ? 'No pudimos abrir una cámara. Puedes continuar seleccionando un espacio.' : 'El QR debe corresponder a un espacio de Casa Norte. Inténtalo otra vez o busca el espacio.'}</p><button className="text-button" onClick={() => setState('ready')}>Volver al escáner</button></div>}<ButtonLink to="/espacios" secondary>Elegir espacio manualmente</ButtonLink><details className="demo-controls"><summary>Probar estados de la maqueta</summary><div className="stack"><ButtonLink to="/espacios/cubiculo-01/reservar?origen=qr">Simular QR válido</ButtonLink><button className="button secondary" onClick={() => setState('denied')}>Simular permiso denegado</button><button className="button secondary" onClick={() => setState('unavailable')}>Simular cámara no disponible</button><button className="button secondary" onClick={() => setState('invalid')}>Simular QR inválido</button></div></details></>;
}

function Catalog() {
  const [filter, setFilter] = useState('Todos'); const [query, setQuery] = useState('');
  const results = spaces.filter(s => (filter === 'Todos' || s.type === filter) && s.name.toLocaleLowerCase('es').includes(query.toLocaleLowerCase('es')));
  return <><Heading back="/inicio" title="Elige tu espacio" subtitle="Sede Centro · Espacios para trabajar a tu ritmo." /><label className="search-label">Buscar espacio<input type="search" placeholder="Nombre del espacio" value={query} onChange={e => setQuery(e.target.value)} /></label><div className="chips" role="group" aria-label="Tipo de espacio">{['Todos', 'Sala', 'Cubículo', 'PC'].map(type => <button key={type} aria-pressed={filter === type} className={filter === type ? 'selected' : ''} onClick={() => setFilter(type)}>{type}</button>)}</div><div className="stack">{results.map(space => <SpaceCard key={space.id} space={space} />)}</div>{!results.length && <Empty title="No encontramos espacios" text="Prueba con otro nombre o tipo de espacio." />}</>;
}

function SpaceDetail() {
  const { id } = useParams(); const space = spaces.find(s => s.id === id);
  if (!space) return <Missing />;
  return <><Heading back="/espacios" title={space.name} subtitle="Casa Norte · Sede Centro" /><SpaceArt space={space} /><div className="detail-intro"><span className="eyebrow">{space.type} · HASTA {space.capacity} PERSONAS</span><h2>Tu siguiente buena idea empieza aquí.</h2><p>{space.description}</p></div><div className="amenities">{space.amenities.map(a => <span key={a}><Icon icon={checkmarkCircleOutline} /> {a}</span>)}</div><section className="info-card"><h3>Antes de reservar</h3><p>Horario de ejemplo: 08:00 a 20:00.</p><p>Reserva de 1 a 4 horas, según disponibilidad.</p></section><div className="price-line"><div><strong>{money(space.price)}</strong><span> MXN / hora</span></div><span className="available">Precio de ejemplo</span></div><ButtonLink to={`/espacios/${space.id}/reservar`}>Elegir horario <Icon icon={arrowForwardOutline} /></ButtonLink></>;
}

function Reserve({ onCreate }: { onCreate: (booking: Booking) => void }) {
  const { id } = useParams(); const space = spaces.find(s => s.id === id); const navigate = useNavigate();
  const [params] = useSearchParams(); const fromQr = params.get('origen') === 'qr';
  const [date, setDate] = useState(localDate()); const [hour, setHour] = useState('10:00'); const [duration, setDuration] = useState(1); const [people, setPeople] = useState(1); const [review, setReview] = useState(false);
  if (!space) return <Missing />;
  const hours = Array.from({ length: 13 - duration }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`);
  function submit(e: FormEvent<HTMLFormElement>) { e.preventDefault(); setReview(true); }
  function confirm() { const booking: Booking = { id: `CN-DEMO-${Date.now()}`, spaceId: space!.id, date, hour, duration, people, status: 'Pendiente' }; onCreate(booking); navigate(`/reservas/${booking.id}?nueva=1`, { replace: true }); }
  return <><Heading back={fromQr ? '/escanear' : `/espacios/${space.id}`} title={review ? 'Revisa tu reservación' : fromQr ? 'Prepara tu reserva' : 'Hazlo parte de tu día'} subtitle={`${space.name} · ${money(space.price)} MXN / hora`} />{fromQr && !review && <Notice>Espacio identificado por QR. Elige las personas y el tiempo de tu reserva; el precio se actualiza con la duración.</Notice>}{review ? <><section className="info-card"><span className="eyebrow">RESUMEN</span><h2>{space.name}</h2><dl className="detail-list"><dt>Fecha</dt><dd>{dateLabel(date)}</dd><dt>Horario</dt><dd>{hour} – {endHour(hour, duration)}</dd><dt>Personas</dt><dd>{people}</dd><dt>Duración</dt><dd>{duration} {duration === 1 ? 'hora' : 'horas'}</dd><dt>Total de ejemplo</dt><dd><strong>{money(space.price * duration)} MXN</strong></dd></dl></section><Notice>Esta reservación es de demostración. No bloquea horarios, no cobra y se pierde al recargar.</Notice><button className="button" onClick={confirm}>Crear reserva de ejemplo</button><button className="button secondary" onClick={() => setReview(false)}>Editar selección</button></> : <form className="stack" onSubmit={submit}><label>¿Qué día?<input type="date" required min={localDate()} value={date} onChange={e => setDate(e.target.value)} /></label><div className="form-grid"><label>Duración<select value={duration} onChange={e => { const next = Number(e.target.value); setDuration(next); if (Number(hour.split(':')[0]) + next > 20) setHour('10:00'); }}>{[1, 2, 3, 4].map(n => <option key={n} value={n}>{n} {n === 1 ? 'hora' : 'horas'}</option>)}</select></label><label>Personas<select value={people} onChange={e => setPeople(Number(e.target.value))}>{Array.from({ length: space.capacity }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}</select></label></div><fieldset><legend>Hora de inicio</legend><p className="muted">Horarios ilustrativos; disponibilidad sin verificar.</p><div className="time-grid">{hours.map(h => <button type="button" key={h} className={hour === h ? 'selected' : ''} aria-pressed={hour === h} onClick={() => setHour(h)}>{h}</button>)}</div></fieldset><section className="total-card"><span>{duration} {duration === 1 ? 'hora' : 'horas'} × {money(space.price)}</span><strong>{money(space.price * duration)} MXN</strong></section><button className="button" type="submit">Revisar reservación <Icon icon={arrowForwardOutline} /></button></form>}</>;
}

function Empty({ title, text }: { title: string; text: string }) { return <div className="empty-state"><Icon icon={calendarOutline} /><h2>{title}</h2><p>{text}</p><ButtonLink to="/espacios">Explorar espacios</ButtonLink></div>; }
function Missing() { return <><Heading back="/inicio" title="No encontramos este elemento" /><p>Vuelve al inicio para continuar con la demostración.</p></>; }

function Bookings({ bookings }: { bookings: Booking[] }) {
  const [tab, setTab] = useState('Próximas');
  const filtered = bookings.filter(b => tab === 'Próximas' ? ['Pendiente', 'Confirmada'].includes(b.status) : ['Cancelada', 'Completada'].includes(b.status));
  return <><Heading title="Mis reservaciones" subtitle="Un espacio en tu agenda, un lugar para ti." /><div className="segmented">{['Próximas', 'Historial'].map(t => <button key={t} aria-pressed={tab === t} className={tab === t ? 'selected' : ''} onClick={() => setTab(t)}>{t}</button>)}</div><div className="stack">{filtered.map(b => <BookingCard key={b.id} booking={b} />)}</div>{!filtered.length && <Empty title={tab === 'Próximas' ? 'Tu próxima visita está por llegar' : 'Todavía no hay historial'} text="Aquí encontrarás las reservaciones de esta demostración." />}</>;
}

function BookingDetail({ bookings, onCancel }: { bookings: Booking[]; onCancel: (id: string) => void }) {
  const { id } = useParams(); const booking = bookings.find(b => b.id === id); const [confirmCancel, setConfirmCancel] = useState(false);
  if (!booking) return <Missing />;
  const space = spaces.find(s => s.id === booking.spaceId)!;
  return <><Heading back="/reservas" title="Tu reservación" subtitle="Todos los detalles de tu visita." />{booking.id.startsWith('CN-DEMO-') && booking.status === 'Pendiente' && <Notice>Reserva de ejemplo creada. No se ha enviado al servicio.</Notice>}<section className="reservation-ticket"><div className="ticket-top"><Icon icon={checkmarkCircleOutline} /><span className={`badge ${booking.status.toLowerCase()}`}>{booking.status}</span></div><h2>{space.name}</h2><p>Sede Centro · Casa Norte</p><dl className="detail-list"><dt>Fecha</dt><dd>{dateLabel(booking.date)}</dd><dt>Horario</dt><dd>{booking.hour} – {endHour(booking.hour, booking.duration)}</dd><dt>Personas</dt><dd>{booking.people}</dd><dt>Total de ejemplo</dt><dd>{money(space.price * booking.duration)} MXN</dd><dt>Referencia</dt><dd className="reference">{booking.id}</dd></dl></section><Notice>Los estados y montos son ilustrativos. No hay cobros ni confirmaciones reales.</Notice><ButtonLink to={`/espacios/${space.id}`} secondary>Ver espacio</ButtonLink>{['Pendiente', 'Confirmada'].includes(booking.status) && <button className="button danger" onClick={() => setConfirmCancel(true)}>Cancelar reserva de ejemplo</button>}<IonAlert isOpen={confirmCancel} onDidDismiss={() => setConfirmCancel(false)} header="¿Cancelar esta reserva?" message="Solo cambiará el estado en esta demostración." buttons={[{ text: 'Conservar', role: 'cancel' }, { text: 'Cancelar reserva', role: 'destructive', handler: () => onCancel(booking.id) }]} /></>;
}

function Profile({ name, onLogout }: { name: string; onLogout: () => void }) {
  return <><Heading title="Mi cuenta" subtitle="Tu lugar en Casa Norte." /><section className="profile-card"><div className="avatar">{name.charAt(0).toUpperCase()}</div><h2>{name}</h2><p>Cliente · cuenta de demostración</p></section><section className="info-card"><h3>Acerca de esta versión</h3><p>Interfaz móvil de Casa Norte, desarrollada con React, Ionic y Capacitor.</p><p>Puedes explorar espacios y simular reservaciones. Los cambios duran hasta recargar la aplicación.</p></section><section className="info-card"><h3>¿Necesitas ayuda?</h3><p>Acércate a recepción para consultar los horarios y las condiciones de tu espacio.</p></section><button className="button secondary" onClick={onLogout}><Icon icon={logOutOutline} /> Salir de la demostración</button></>;
}
