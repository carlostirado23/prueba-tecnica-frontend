import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Icon from '../components/Icon';
import { Logo } from '../components/ui';

const NAV = [
  { href: '#servicios', label: 'Servicios' },
  { href: '#portal', label: 'Portal' },
  { href: '#nosotros', label: 'Nosotros' },
  { href: '#contacto', label: 'Contacto' },
];

const SERVICES = [
  {
    title: 'Exámenes Ocupacionales',
    text: 'Evaluaciones periódicas y pre-ocupacionales adaptadas a tu sector laboral.',
  },
  {
    title: 'Paraclínicos',
    text: 'Laboratorio, radiografías y pruebas especializadas de alta precisión.',
  },
  {
    title: 'Evaluaciones Médicas',
    text: 'Diagnóstico integral con especialistas en medicina ocupacional.',
  },
];

// Describe el flujo real del portal de pacientes.
const STEPS = [
  { title: 'Ingresa tu cédula', text: 'No hay contraseñas que recordar: solo tu número de documento.' },
  { title: 'Recibe tu código', text: 'Llega un código de 6 dígitos al correo registrado. Vence en 10 minutos.' },
  { title: 'Descarga tus resultados', text: 'Consulta el detalle de cada documento y descárgalo en PDF.' },
];

const STATS = [
  { value: '500+', label: 'Pacientes activos' },
  { value: '50+', label: 'Empresas asociadas' },
  { value: '98%', label: 'Satisfacción' },
  { value: '24/7', label: 'Atención disponible' },
];

const CONTACT = [
  { title: 'Teléfono', text: '(1) 234 5678 - Ext. 100' },
  { title: 'Email', text: 'info@saludocupacional.co' },
  { title: 'Ubicación', text: 'Cra 5 # 12-45, Bogotá D.C.' },
];

const PREVIEW = [
  { code: 'CM', title: 'Concepto Médico', state: 'Disponible', tone: 'border-pine-300 bg-pine-50 text-pine-700' },
  { code: 'PC', title: 'Paraclínico', state: 'Disponible', tone: 'border-pine-300 bg-pine-50 text-pine-700' },
  { code: 'EC', title: 'Examen Complementario', state: 'En proceso', tone: 'border-ember-400/50 bg-ember-100 text-ember-700' },
];

export default function Home() {
  const { user } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cta = user
    ? { to: '/dashboard', label: 'Mis documentos' }
    : { to: '/login', label: 'Consultar resultados' };

  return (
    <div className="min-h-screen bg-paper">
      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          scrolled || menuOpen ? 'border-line bg-paper/95 backdrop-blur' : 'border-transparent'
        }`}
      >
        <div className="mx-auto flex h-[72px] max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Logo />

          <nav className="hidden items-center gap-9 md:flex" aria-label="Principal">
            {NAV.map((item) => (
              <a key={item.href} href={item.href} className="eyebrow py-3 transition hover:text-ink">
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to={cta.to} className="btn-primary hidden sm:inline-flex">
              {cta.label}
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
              className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-ink/5 md:hidden"
            >
              <Icon name={menuOpen ? 'close' : 'menu'} className="h-6 w-6" />
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-line bg-paper px-5 pb-5 pt-2 md:hidden" aria-label="Móvil">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="block border-b border-line py-4 font-display text-2xl"
              >
                {item.label}
              </a>
            ))}
            <Link to={cta.to} className="btn-primary mt-5 w-full">
              {cta.label}
            </Link>
          </nav>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="contour pointer-events-none absolute inset-0 text-pine-600/[0.13]" aria-hidden="true" />

          <div className="relative mx-auto grid max-w-6xl gap-14 px-5 pb-20 pt-36 sm:px-8 lg:grid-cols-12 lg:gap-8 lg:pb-32 lg:pt-48">
            <div className="lg:col-span-7">
              <p className="eyebrow reveal">Salud Ocupacional de los Andes · IPS</p>
              <h1 className="reveal mt-6 font-display text-[3.4rem] leading-[0.95] tracking-tight sm:text-7xl lg:text-[5.5rem]" style={{ '--i': 1 }}>
                Tus resultados clínicos,{' '}
                <em className="text-pine-600">siempre a la mano.</em>
              </h1>
              <p className="reveal mt-8 max-w-lg text-lg leading-relaxed text-muted" style={{ '--i': 2 }}>
                Servicios integrales en salud ocupacional. Consulta y descarga tus conceptos médicos,
                paraclínicos y exámenes desde cualquier dispositivo.
              </p>
              <div className="reveal mt-10 flex flex-col gap-3 sm:flex-row sm:items-center" style={{ '--i': 3 }}>
                <Link to={cta.to} className="btn-primary px-7 py-3.5 text-base">
                  {cta.label}
                  <Icon name="arrow-right" className="h-4 w-4" />
                </Link>
                <a href="#portal" className="btn px-4 text-base underline decoration-ember-500 decoration-2 underline-offset-[6px] hover:text-pine-600">
                  Cómo funciona
                </a>
              </div>
            </div>

            {/* Vista previa ilustrativa del portal: dos hojas superpuestas */}
            <div className="reveal relative hidden self-center lg:col-span-5 lg:block" style={{ '--i': 4 }} aria-hidden="true">
              <div className="absolute inset-0 translate-x-5 translate-y-6 rotate-[4deg] rounded-lg bg-pine-700" />
              <div className="sheet relative -rotate-[1.5deg] p-7 shadow-[0_30px_60px_-30px_rgb(0_0_0/0.35)]">
                <div className="flex items-baseline justify-between border-b border-line pb-4">
                  <p className="font-display text-3xl">Mis documentos</p>
                  <p className="eyebrow">Expediente</p>
                </div>
                <ul>
                  {PREVIEW.map((row) => (
                    <li key={row.code} className="flex items-center gap-4 border-b border-line py-4 last:border-0 last:pb-0">
                      <span className="flex h-11 w-11 items-center justify-center rounded-[5px] border border-ink/15 bg-paper font-mono text-xs font-medium text-pine-700">
                        {row.code}
                      </span>
                      <span className="flex-1 font-medium">{row.title}</span>
                      <span className={`rounded-full border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] ${row.tone}`}>
                        {row.state}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 01 · Servicios */}
        <section id="servicios" className="border-t border-line">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
            <SectionHead n="01" eyebrow="Servicios" title="Nuestros Servicios" className="lg:col-span-4" />
            <ol className="lg:col-span-8">
              {SERVICES.map((s, i) => (
                <li key={s.title} className="group grid gap-2 border-t border-ink/15 py-8 last:border-b sm:grid-cols-[4rem_1fr] sm:gap-6">
                  <span className="font-mono text-sm text-ember-700">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="font-display text-3xl transition-colors group-hover:text-pine-600 sm:text-4xl">{s.title}</h3>
                    <p className="mt-2 max-w-md leading-relaxed text-muted">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 02 · Portal */}
        <section id="portal" className="relative overflow-hidden bg-pine-900 text-paper">
          <div className="contour pointer-events-none absolute inset-0 text-paper/[0.06]" aria-hidden="true" />
          <div className="relative mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <SectionHead n="02" eyebrow="Portal de pacientes" title="Tus resultados en tres pasos" light />
            <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
              {STEPS.map((step, i) => (
                <li key={step.title} className="border-t border-paper/25 pt-6">
                  <span className="font-display text-7xl leading-none text-ember-400">{i + 1}</span>
                  <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-paper/75">{step.text}</p>
                </li>
              ))}
            </ol>
            <Link to={cta.to} className="btn-accent mt-14 px-7 py-3.5 text-base">
              {cta.label}
              <Icon name="arrow-right" className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* 03 · Nosotros */}
        <section id="nosotros">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:py-28">
            <div className="lg:col-span-6">
              <SectionHead n="03" eyebrow="Nosotros" title="Sobre Nosotros" />
              <div className="mt-8 space-y-5 text-lg leading-relaxed text-muted">
                <p>
                  Salud Ocupacional de los Andes es una institución prestadora de salud (IPS) con más de 10 años
                  de experiencia en el cuidado integral de la salud laboral.
                </p>
                <p>
                  Nuestro equipo de profesionales altamente capacitados se dedica a brindar servicios de calidad,
                  utilizando la tecnología más avanzada en medicina ocupacional.
                </p>
                <p>
                  Contamos con laboratorios acreditados y personal certificado para asegurar resultados confiables
                  y oportunos a nuestros pacientes.
                </p>
              </div>
            </div>
            <dl className="grid grid-cols-2 self-start border-l border-t border-ink/15 lg:col-span-5 lg:col-start-8">
              {STATS.map((stat) => (
                <div key={stat.label} className="flex flex-col-reverse justify-end gap-2 border-b border-r border-ink/15 p-6 sm:p-8">
                  <dt className="eyebrow">{stat.label}</dt>
                  <dd className="font-display text-6xl leading-none text-pine-700 sm:text-7xl">{stat.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* 04 · Contacto */}
        <section id="contacto" className="border-t border-line">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:py-28">
            <SectionHead n="04" eyebrow="Contacto" title="Contacto" />
            <dl className="mt-12 grid gap-8 md:grid-cols-3">
              {CONTACT.map((c) => (
                <div key={c.title} className="border-t-2 border-ink pt-5">
                  <dt className="eyebrow">{c.title}</dt>
                  <dd className="mt-3 font-display text-2xl sm:text-3xl">{c.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <footer className="bg-ink text-paper/70">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-10 text-sm sm:flex-row sm:items-center sm:px-8">
          <p>&copy; {new Date().getFullYear()} Salud Ocupacional de los Andes. Todos los derechos reservados.</p>
          <Link to="/admin" className="eyebrow py-3 text-paper/70 hover:text-paper">
            Acceso administrativo
          </Link>
        </div>
      </footer>
    </div>
  );
}

function SectionHead({ n, eyebrow, title, light = false, className = '' }) {
  return (
    <div className={className}>
      <p className={`eyebrow ${light ? 'text-paper/60' : ''}`}>
        <span className={light ? 'text-ember-400' : 'text-ember-700'}>{n}</span> — {eyebrow}
      </p>
      <h2 className="mt-4 font-display text-5xl leading-none tracking-tight sm:text-6xl">{title}</h2>
    </div>
  );
}
