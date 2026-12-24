import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { DOC_TYPES, STATUS, docSummary, formatDate, typeLabel } from '../lib/documents';
import Icon from '../components/Icon';
import { Alert, LoadingBlock, Logo, Spinner, StatusBadge, TypeMark } from '../components/ui';

const EMPTY_EXAMEN = { nombre: '', resultado: '', valorReferencia: '', unidad: '' };

const EMPTY_DOC = {
  cedula: '',
  paciente: '',
  type: 'concepto_medico',
  status: 'activo',
  fecha: '',
  medico: '',
  diagnostico: '',
  concepto: '',
  recomendaciones: '',
  restricciones: '',
  laboratorio: '',
  observaciones: '',
  tipoExamen: '',
  hallazgos: '',
  conclusion: '',
};

const TABS = [
  { value: 'manage', label: 'Documentos' },
  { value: 'docs', label: 'Crear documento' },
  { value: 'patients', label: 'Registrar paciente' },
];

const onlyDigits = (value) => value.replace(/\D/g, '').slice(0, 15);

/** Arma el `content` que espera la API según el tipo de documento. */
function buildContent(doc, examenes) {
  const base = { paciente: doc.paciente.trim(), cedula: doc.cedula, fecha: doc.fecha };
  if (doc.type === 'concepto_medico') {
    const { medico, diagnostico, concepto, recomendaciones, restricciones } = doc;
    return { ...base, medico, diagnostico, concepto, recomendaciones, restricciones };
  }
  if (doc.type === 'paraclinico') {
    return { ...base, laboratorio: doc.laboratorio, examenes, observaciones: doc.observaciones };
  }
  const { tipoExamen, medico, hallazgos, conclusion, recomendaciones } = doc;
  return { ...base, tipoExamen, medico, hallazgos, conclusion, recomendaciones };
}

export default function Admin() {
  const { adminKey } = useAuth();
  return adminKey ? <AdminPanel /> : <AdminLogin />;
}

function AdminLogin() {
  const { loginAdmin } = useAuth();
  const [key, setKey] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const value = key.trim();
    if (!value) return;
    setLoading(true);
    setError('');
    try {
      // La clave se valida contra el backend antes de dejar entrar.
      await api('/admin/verify', { adminKey: value });
      loginAdmin(value);
    } catch (err) {
      setError(err.status === 403 ? 'Clave de administrador incorrecta.' : err.message);
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-ink px-5 py-10">
      <div className="contour pointer-events-none absolute inset-0 text-paper/[0.05]" aria-hidden="true" />
      <div className="relative mb-8">
        <Logo light subtitle="Panel administrativo" />
      </div>
      <form onSubmit={handleSubmit} className="sheet reveal relative w-full max-w-md space-y-6 p-7 sm:p-10">
        <div>
          <p className="eyebrow text-ember-700">Acceso restringido</p>
          <h1 className="mt-3 font-display text-5xl leading-none tracking-tight">Panel administrativo</h1>
          <p className="mt-4 text-muted">Ingresa la clave para gestionar pacientes y documentos.</p>
        </div>
        <Alert>{error}</Alert>
        <div>
          <label htmlFor="admin-key" className="label">Clave de administrador</label>
          <input
            id="admin-key"
            type="password"
            autoComplete="current-password"
            autoFocus
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className="input font-mono"
            required
          />
        </div>
        <button type="submit" disabled={loading || !key.trim()} className="btn-primary w-full py-3.5 text-base">
          {loading ? <Spinner /> : <Icon name="lock" className="h-4 w-4" />}
          {loading ? 'Verificando…' : 'Ingresar'}
        </button>
      </form>
      <Link to="/" className="eyebrow relative mt-6 inline-flex items-center gap-2 py-3 text-paper/60 hover:text-paper">
        <Icon name="arrow-left" className="h-4 w-4" />
        Volver al inicio
      </Link>
    </div>
  );
}

function AdminPanel() {
  const { adminKey, logoutAdmin } = useAuth();
  const [tab, setTab] = useState('docs');
  const [feedback, setFeedback] = useState(null); // { type, text }
  const [submitting, setSubmitting] = useState(false);

  const [patient, setPatient] = useState({ cedula: '', email: '' });
  const [doc, setDoc] = useState(EMPTY_DOC);
  const [examenes, setExamenes] = useState([{ ...EMPTY_EXAMEN }]);

  // Pacientes ya registrados: alimentan el selector de cédula al crear un documento.
  const [patients, setPatients] = useState([]);
  const [patientsState, setPatientsState] = useState('loading'); // loading | ready | error

  const loadPatients = useCallback(async () => {
    setPatientsState('loading');
    try {
      setPatients(await api('/admin/patients', { adminKey }));
      setPatientsState('ready');
    } catch (e) {
      if (e.status === 403) logoutAdmin();
      else setPatientsState('error');
    }
  }, [adminKey, logoutAdmin]);

  useEffect(() => {
    loadPatients();
  }, [loadPatients]);

  const setField = (name) => (e) => setDoc((d) => ({ ...d, [name]: e.target.value }));

  const submit = async (path, body, successText, onSuccess) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      await api(path, { method: 'POST', body, adminKey });
      setFeedback({ type: 'success', text: successText });
      onSuccess();
    } catch (e) {
      // 403: la clave dejó de ser válida → se cierra la sesión administrativa.
      if (e.status === 403) {
        logoutAdmin();
        return;
      }
      setFeedback({ type: 'error', text: e.message });
    }
    setSubmitting(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreatePatient = (e) => {
    e.preventDefault();
    submit('/admin/patients', patient, `Paciente ${patient.cedula} registrado correctamente.`, () => {
      setPatient({ cedula: '', email: '' });
      loadPatients(); // el nuevo paciente queda disponible en el selector
    });
  };

  const handleCreateDoc = (e) => {
    e.preventDefault();
    submit(
      '/admin/documents',
      { cedula: doc.cedula, type: doc.type, status: doc.status, content: buildContent(doc, examenes) },
      'Documento creado correctamente.',
      () => {
        // Se conservan tipo y estado para cargar varios documentos seguidos.
        setDoc({ ...EMPTY_DOC, type: doc.type, status: doc.status });
        setExamenes([{ ...EMPTY_EXAMEN }]);
      },
    );
  };

  const updateExamen = (i, field, value) =>
    setExamenes((list) => list.map((ex, idx) => (idx === i ? { ...ex, [field]: value } : ex)));

  const changeTab = (value) => {
    setTab(value);
    setFeedback(null);
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-[72px] max-w-4xl items-center justify-between gap-4 px-5 sm:px-8">
          <Logo to="/admin" subtitle="Panel administrativo" />
          <button type="button" onClick={logoutAdmin} className="btn-secondary px-3 sm:px-4">
            <Icon name="logout" className="h-4 w-4" />
            <span className="hidden sm:inline">Cerrar sesión</span>
            <span className="sr-only sm:hidden">Cerrar sesión</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-8 px-5 py-10 sm:px-8 sm:py-14">
        <div>
          <p className="eyebrow"><span className="text-ember-700">Gestión</span> — Pacientes y documentos</p>
          <h1 className="mt-3 font-display text-6xl leading-none tracking-tight">Administración</h1>
        </div>

        <div className="flex gap-8 overflow-x-auto border-b border-line" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.value}
              type="button"
              role="tab"
              aria-selected={tab === t.value}
              onClick={() => changeTab(t.value)}
              className={`-mb-px min-h-[44px] whitespace-nowrap border-b-2 text-sm font-semibold transition ${
                tab === t.value ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {feedback && (
          <Alert type={feedback.type} onClose={() => setFeedback(null)}>
            {feedback.text}
          </Alert>
        )}

        {tab === 'manage' && <DocumentsManager onCreate={() => changeTab('docs')} />}

        {tab === 'patients' && (
          <form onSubmit={handleCreatePatient} className="sheet max-w-xl space-y-6 p-6 sm:p-10">
            <FormTitle title="Registrar paciente" text="El paciente usará su cédula y recibirá el código de acceso en este correo." />
            <Input
              label="Cédula"
              inputMode="numeric"
              value={patient.cedula}
              onChange={(e) => setPatient((p) => ({ ...p, cedula: onlyDigits(e.target.value) }))}
              minLength={5}
              required
            />
            <Input
              label="Correo electrónico"
              type="email"
              value={patient.email}
              onChange={(e) => setPatient((p) => ({ ...p, email: e.target.value }))}
              required
            />
            <SubmitButton submitting={submitting} label="Registrar paciente" />
          </form>
        )}

        {tab === 'docs' && (
          <form onSubmit={handleCreateDoc} className="sheet space-y-8 p-6 sm:p-10">
            <FormTitle title="Crear documento" text="El PDF se genera automáticamente a partir de estos datos." />

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <Select
                  label="Cédula del paciente"
                  value={doc.cedula}
                  onChange={setField('cedula')}
                  disabled={patientsState !== 'ready' || patients.length === 0}
                  required
                >
                  <option value="">
                    {patientsState === 'loading'
                      ? 'Cargando pacientes…'
                      : patientsState === 'error'
                        ? 'No se pudo cargar la lista'
                        : patients.length === 0
                          ? 'No hay pacientes registrados'
                          : 'Selecciona un paciente'}
                  </option>
                  {patients.map((p) => (
                    <option key={p.id} value={p.cedula}>
                      {p.cedula} · {p.email}
                    </option>
                  ))}
                </Select>
                {patientsState === 'error' && (
                  <button type="button" onClick={loadPatients} className="mt-2 text-sm font-semibold text-pine-600 underline-offset-4 hover:underline">
                    Reintentar
                  </button>
                )}
                {patientsState === 'ready' && patients.length === 0 && (
                  <button type="button" onClick={() => changeTab('patients')} className="mt-2 text-sm font-semibold text-pine-600 underline-offset-4 hover:underline">
                    Registrar el primer paciente
                  </button>
                )}
              </div>
              <Input label="Nombre del paciente" value={doc.paciente} onChange={setField('paciente')} required />
              <Select label="Tipo de documento" value={doc.type} onChange={setField('type')}>
                {DOC_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </Select>
              <Select label="Estado" value={doc.status} onChange={setField('status')}>
                <option value="activo">Disponible para el paciente</option>
                <option value="pendiente">En proceso (sin descarga)</option>
              </Select>
              <Input label="Fecha de atención" type="date" value={doc.fecha} onChange={setField('fecha')} required />
            </div>

            <div className="space-y-5 border-t border-line pt-8">
              {doc.type === 'concepto_medico' && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Médico evaluador" value={doc.medico} onChange={setField('medico')} required />
                    <Input label="Diagnóstico" value={doc.diagnostico} onChange={setField('diagnostico')} required />
                  </div>
                  <Textarea label="Concepto de aptitud" rows={3} value={doc.concepto} onChange={setField('concepto')} required />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Textarea label="Recomendaciones" optional value={doc.recomendaciones} onChange={setField('recomendaciones')} />
                    <Textarea label="Restricciones" optional value={doc.restricciones} onChange={setField('restricciones')} />
                  </div>
                </>
              )}

              {doc.type === 'paraclinico' && (
                <>
                  <Input label="Laboratorio" value={doc.laboratorio} onChange={setField('laboratorio')} required />
                  <fieldset>
                    <legend className="label">Exámenes</legend>
                    <div className="space-y-3">
                      {examenes.map((ex, i) => (
                        <div key={i} className="grid grid-cols-2 gap-2 rounded-md border border-line bg-paper/60 p-3 sm:grid-cols-[2fr_1fr_1fr_1fr_auto]">
                          <input aria-label={`Nombre del examen ${i + 1}`} placeholder="Nombre" value={ex.nombre}
                            onChange={(e) => updateExamen(i, 'nombre', e.target.value)} className="input col-span-2 sm:col-span-1" required />
                          <input aria-label={`Resultado del examen ${i + 1}`} placeholder="Resultado" value={ex.resultado}
                            onChange={(e) => updateExamen(i, 'resultado', e.target.value)} className="input" required />
                          <input aria-label={`Valor de referencia del examen ${i + 1}`} placeholder="Ref. 70 - 100" value={ex.valorReferencia}
                            onChange={(e) => updateExamen(i, 'valorReferencia', e.target.value)} className="input" />
                          <input aria-label={`Unidad del examen ${i + 1}`} placeholder="mg/dL" value={ex.unidad}
                            onChange={(e) => updateExamen(i, 'unidad', e.target.value)} className="input" />
                          <button
                            type="button"
                            onClick={() => setExamenes((list) => list.filter((_, idx) => idx !== i))}
                            disabled={examenes.length === 1}
                            aria-label={`Quitar examen ${i + 1}`}
                            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md text-muted hover:bg-danger-50 hover:text-danger-600 disabled:invisible"
                          >
                            <Icon name="close" />
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => setExamenes((list) => [...list, { ...EMPTY_EXAMEN }])}
                      className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-pine-600 underline-offset-4 hover:underline"
                    >
                      <Icon name="plus" className="h-4 w-4" />
                      Agregar examen
                    </button>
                  </fieldset>
                  <Textarea label="Observaciones" optional value={doc.observaciones} onChange={setField('observaciones')} />
                </>
              )}

              {doc.type === 'examen_complementario' && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input label="Tipo de examen" value={doc.tipoExamen} onChange={setField('tipoExamen')} required />
                    <Input label="Médico" value={doc.medico} onChange={setField('medico')} required />
                  </div>
                  <Textarea label="Hallazgos" rows={3} value={doc.hallazgos} onChange={setField('hallazgos')} required />
                  <Textarea label="Conclusión" rows={3} value={doc.conclusion} onChange={setField('conclusion')} required />
                  <Textarea label="Recomendaciones" optional value={doc.recomendaciones} onChange={setField('recomendaciones')} />
                </>
              )}
            </div>

            <SubmitButton submitting={submitting} label="Crear documento" />
          </form>
        )}
      </main>
    </div>
  );
}

/** Lista de documentos cargados, con cambio de estado en línea. */
function DocumentsManager({ onCreate }) {
  const { adminKey, logoutAdmin } = useAuth();
  const [docs, setDocs] = useState([]);
  const [state, setState] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(null);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setState('loading');
    try {
      setDocs(await api('/admin/documents', { adminKey }));
      setState('ready');
    } catch (e) {
      if (e.status === 403) logoutAdmin();
      else setState('error');
    }
  }, [adminKey, logoutAdmin]);

  useEffect(() => {
    load();
  }, [load]);

  const changeStatus = async (id, status) => {
    setSaving(id);
    setError('');
    try {
      const updated = await api(`/admin/documents/${id}`, { method: 'PATCH', body: { status }, adminKey });
      setDocs((list) => list.map((d) => (d.id === id ? { ...d, status: updated.status } : d)));
    } catch (e) {
      if (e.status === 403) logoutAdmin();
      else setError(e.message);
    }
    setSaving(null);
  };

  if (state === 'loading') return <LoadingBlock label="Cargando documentos…" />;

  if (state === 'error') {
    return (
      <div className="sheet p-10 text-center">
        <p className="text-muted">No se pudo cargar la lista de documentos.</p>
        <button type="button" onClick={load} className="btn-primary mt-5">Reintentar</button>
      </div>
    );
  }

  if (docs.length === 0) {
    return (
      <div className="sheet px-6 py-16 text-center">
        <p className="font-display text-4xl">Aún no hay documentos</p>
        <button type="button" onClick={onCreate} className="btn-primary mt-6">Crear documento</button>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const visible = q
    ? docs.filter((d) => [d.patient?.cedula, d.metadata?.paciente, typeLabel(d.type)].some((v) => String(v || '').toLowerCase().includes(q)))
    : docs;

  return (
    <div className="space-y-5">
      <Alert onClose={() => setError('')}>{error}</Alert>

      <label className="block max-w-sm">
        <span className="label">Buscar por cédula, nombre o tipo</span>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="input" />
      </label>

      {visible.length === 0 ? (
        <p className="py-8 text-muted">Ningún documento coincide con la búsqueda.</p>
      ) : (
        <ul className="sheet divide-y divide-line overflow-hidden">
          {visible.map((d) => (
            <li key={d.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
              <div className="flex min-w-0 flex-1 items-center gap-5">
                <TypeMark type={d.type} />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                    <p className="font-display text-3xl leading-none">{typeLabel(d.type)}</p>
                    <StatusBadge status={d.status} />
                  </div>
                  <p className="mt-2 truncate text-sm text-muted">
                    <span className="font-mono text-xs tracking-wider">{d.patient?.cedula}</span>
                    {d.metadata?.paciente && <> · {d.metadata.paciente}</>}
                    {' · '}
                    {formatDate(d.created_at)}
                    {docSummary(d) && <> · {docSummary(d)}</>}
                  </p>
                </div>
              </div>

              <label className="flex shrink-0 items-center gap-3 sm:w-56">
                <span className="sr-only">Estado de {typeLabel(d.type)} de {d.patient?.cedula}</span>
                <select
                  value={d.status}
                  onChange={(e) => changeStatus(d.id, e.target.value)}
                  disabled={saving === d.id}
                  className="input py-2.5 text-sm disabled:opacity-60"
                >
                  {Object.entries(STATUS).map(([value, s]) => (
                    <option key={value} value={value}>{s.label}</option>
                  ))}
                </select>
                {saving === d.id && <Spinner className="h-4 w-4 shrink-0 text-pine-600" />}
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FormTitle({ title, text }) {
  return (
    <div>
      <h2 className="font-display text-4xl leading-none">{title}</h2>
      <p className="mt-3 text-muted">{text}</p>
    </div>
  );
}

function FieldLabel({ label, optional }) {
  return (
    <span className="label">
      {label}
      {optional && <span className="ml-1.5 normal-case tracking-normal text-muted/70">(opcional)</span>}
    </span>
  );
}

function Input({ label, optional, ...props }) {
  return (
    <label className="block">
      <FieldLabel label={label} optional={optional} />
      <input type="text" className="input" {...props} />
    </label>
  );
}

function Textarea({ label, optional, rows = 2, ...props }) {
  return (
    <label className="block">
      <FieldLabel label={label} optional={optional} />
      <textarea rows={rows} className="input" {...props} />
    </label>
  );
}

function Select({ label, children, ...props }) {
  return (
    <label className="block">
      <FieldLabel label={label} />
      <select className="input disabled:cursor-not-allowed disabled:opacity-60" {...props}>{children}</select>
    </label>
  );
}

function SubmitButton({ submitting, label }) {
  return (
    <button type="submit" disabled={submitting} className="btn-primary w-full py-3.5 text-base sm:w-auto sm:px-10">
      {submitting ? <Spinner /> : null}
      {submitting ? 'Guardando…' : label}
    </button>
  );
}
