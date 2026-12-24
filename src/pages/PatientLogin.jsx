import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { consumeSessionExpired, useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import Icon from '../components/Icon';
import { Alert, Logo, Spinner } from '../components/ui';

const RESEND_SECONDS = 60;
const onlyDigits = (value, max) => value.replace(/\D/g, '').slice(0, max);

export default function PatientLogin() {
  const [step, setStep] = useState('request'); // request | verify
  const [cedula, setCedula] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const codeRef = useRef(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Aviso si se llegó aquí porque la sesión anterior venció
  useEffect(() => {
    if (consumeSessionExpired()) setNotice('Tu sesión venció. Solicita un nuevo código para continuar.');
  }, []);

  // Cuenta regresiva para permitir el reenvío del código
  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (step === 'verify') codeRef.current?.focus();
  }, [step]);

  const requestCode = async () => {
    setLoading(true);
    setError('');
    setNotice('');
    try {
      await api('/auth/request-password', { method: 'POST', body: { cedula } });
      setStep('verify');
      setCode('');
      setCooldown(RESEND_SECONDS);
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  };

  const handleRequest = (e) => {
    e.preventDefault();
    requestCode();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { token } = await api('/auth/login', { method: 'POST', body: { cedula, code } });
      if (!login(token)) throw new Error('No se pudo iniciar la sesión. Intenta de nuevo.');
      navigate('/dashboard', { replace: true });
      return;
    } catch (e) {
      setError(e.message);
      setCode('');
      codeRef.current?.focus();
    }
    setLoading(false);
  };

  const changeCedula = () => {
    setStep('request');
    setCode('');
    setError('');
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Panel editorial (solo escritorio) */}
      <aside className="relative hidden overflow-hidden bg-pine-900 text-paper lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div className="contour pointer-events-none absolute inset-0 text-paper/[0.07]" aria-hidden="true" />
        <div className="relative">
          <Logo light subtitle="Portal de pacientes" />
        </div>
        <div className="relative">
          <p className="reveal font-display text-6xl leading-[0.98] tracking-tight xl:text-7xl">
            Sin contraseñas.
            <br />
            <em className="text-ember-400">Solo tu cédula y un código.</em>
          </p>
          <ol className="reveal mt-12 max-w-sm" style={{ '--i': 1 }}>
            {['Ingresa tu cédula', 'Recibe el código en tu correo', 'Consulta y descarga tus resultados'].map((text, n) => (
              <li key={text} className="flex items-baseline gap-5 border-t border-paper/20 py-4 last:border-b">
                <span className="font-mono text-xs text-ember-400">0{n + 1}</span>
                <span className="text-paper/85">{text}</span>
              </li>
            ))}
          </ol>
        </div>
        <p className="eyebrow relative text-paper/50">IPS Salud Ocupacional de los Andes</p>
      </aside>

      {/* Formulario */}
      <main className="flex flex-col px-5 py-8 sm:px-10 lg:px-16">
        <div className="flex items-center justify-between">
          <div className="lg:invisible">
            <Logo subtitle="Portal de pacientes" />
          </div>
          <Link to="/" className="eyebrow inline-flex items-center gap-2 py-3 hover:text-ink">
            <Icon name="arrow-left" className="h-4 w-4" />
            Inicio
          </Link>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <p className="eyebrow">
            <span className="text-ember-700">Paso {step === 'request' ? '1' : '2'} de 2</span> — {step === 'request' ? 'Identificación' : 'Verificación'}
          </p>
          <div className="mt-3 flex gap-1.5" aria-hidden="true">
            <span className="h-[3px] flex-1 bg-ink" />
            <span className={`h-[3px] flex-1 transition-colors ${step === 'verify' ? 'bg-ink' : 'bg-ink/15'}`} />
          </div>

          {step === 'request' ? (
            <form onSubmit={handleRequest} className="mt-10 space-y-6" noValidate>
              <div>
                <h1 className="font-display text-5xl leading-none tracking-tight">Consulta tus resultados</h1>
                <p className="mt-4 leading-relaxed text-muted">
                  Ingresa tu cédula y te enviaremos un código de acceso al correo registrado.
                </p>
              </div>

              <Alert type="info">{notice}</Alert>
              <Alert>{error}</Alert>

              <div>
                <label htmlFor="cedula" className="label">Número de cédula</label>
                <input
                  id="cedula"
                  type="text"
                  inputMode="numeric"
                  autoComplete="username"
                  autoFocus
                  value={cedula}
                  onChange={(e) => setCedula(onlyDigits(e.target.value, 15))}
                  placeholder="1005523753"
                  className="input font-mono text-lg tracking-wider"
                />
              </div>

              <button type="submit" disabled={loading || cedula.length < 5} className="btn-primary w-full py-3.5 text-base">
                {loading ? <Spinner /> : null}
                {loading ? 'Enviando código…' : 'Enviar código'}
                {!loading && <Icon name="arrow-right" className="h-4 w-4" />}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="mt-10 space-y-6" noValidate>
              <div>
                <h1 className="font-display text-5xl leading-none tracking-tight">Ingresa tu código</h1>
                <p className="mt-4 leading-relaxed text-muted">
                  Si la cédula <strong className="font-mono font-medium text-ink">{cedula}</strong> está registrada,
                  enviamos un código de 6 dígitos a su correo. Vence en 10 minutos.
                </p>
              </div>

              <Alert>{error}</Alert>

              <div>
                <label htmlFor="code" className="label">Código de acceso</label>
                <input
                  id="code"
                  ref={codeRef}
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={code}
                  onChange={(e) => setCode(onlyDigits(e.target.value, 6))}
                  placeholder="000000"
                  className="input py-4 text-center font-mono text-3xl tracking-[0.45em]"
                />
              </div>

              <button type="submit" disabled={loading || code.length !== 6} className="btn-primary w-full py-3.5 text-base">
                {loading ? <Spinner /> : null}
                {loading ? 'Verificando…' : 'Ingresar'}
              </button>

              <div className="flex items-center justify-between border-t border-line pt-4 text-sm">
                <button type="button" onClick={changeCedula} className="py-2 font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
                  Cambiar cédula
                </button>
                <button
                  type="button"
                  onClick={requestCode}
                  disabled={cooldown > 0 || loading}
                  className="py-2 font-medium text-pine-600 underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-muted disabled:no-underline"
                >
                  {cooldown > 0 ? `Reenviar en ${cooldown}s` : 'Reenviar código'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
