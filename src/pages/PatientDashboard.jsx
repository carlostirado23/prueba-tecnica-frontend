import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { triggerDownload } from '../lib/api';
import { DOC_TYPES, docSummary, formatDate, isDownloadable, typeLabel } from '../lib/documents';
import AppHeader from '../components/AppHeader';
import Icon from '../components/Icon';
import { Alert, LoadingBlock, Spinner, StatusBadge, TypeMark } from '../components/ui';

export default function PatientDashboard() {
  const { request, user } = useAuth();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [downloading, setDownloading] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    request('/documents')
      .then((data) => active && setDocuments(data))
      .catch((e) => active && e.status !== 401 && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [request, reloadKey]);

  const handleDownload = async (id) => {
    setDownloading(id);
    setError('');
    try {
      const { url } = await request(`/documents/${id}/download`);
      triggerDownload(url);
    } catch (e) {
      if (e.status !== 401) setError(e.message);
    }
    setDownloading(null);
  };

  const stats = useMemo(
    () => ({
      total: documents.length,
      available: documents.filter(isDownloadable).length,
      pending: documents.filter((d) => d.status === 'pendiente').length,
    }),
    [documents],
  );

  // Solo se ofrecen como filtro los tipos que el paciente realmente tiene.
  const filters = useMemo(() => {
    const present = DOC_TYPES.filter((t) => documents.some((d) => d.type === t.value));
    return present.length > 1 ? [{ value: 'all', label: 'Todos' }, ...present] : [];
  }, [documents]);

  const visible = filter === 'all' ? documents : documents.filter((d) => d.type === filter);

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <p className="eyebrow reveal">
          <span className="text-ember-700">Expediente</span> — Cédula {user.cedula}
        </p>
        <h1 className="reveal mt-3 font-display text-6xl leading-none tracking-tight sm:text-7xl" style={{ '--i': 1 }}>
          Mis documentos
        </h1>

        {!loading && documents.length > 0 && (
          <dl className="mt-10 grid grid-cols-3 border-y border-ink/15">
            <Stat label="Documentos" value={stats.total} />
            <Stat label="Disponibles" value={stats.available} />
            <Stat label="En proceso" value={stats.pending} />
          </dl>
        )}

        <div className="mt-8 space-y-6">
          <Alert onClose={() => setError('')}>{error}</Alert>

          {loading ? (
            <LoadingBlock label="Cargando documentos…" />
          ) : error && documents.length === 0 ? (
            <div className="sheet p-10 text-center">
              <p className="text-muted">No pudimos cargar tus documentos.</p>
              <button type="button" onClick={() => setReloadKey((k) => k + 1)} className="btn-primary mt-5">
                Reintentar
              </button>
            </div>
          ) : documents.length === 0 ? (
            <div className="sheet px-6 py-16 text-center">
              <p className="font-display text-4xl">Aún no tienes documentos</p>
              <p className="mx-auto mt-3 max-w-sm text-muted">Cuando la IPS cargue tus resultados, aparecerán aquí.</p>
            </div>
          ) : (
            <>
              {filters.length > 0 && (
                <div className="flex gap-6 overflow-x-auto border-b border-line" role="group" aria-label="Filtrar por tipo">
                  {filters.map((f) => (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => setFilter(f.value)}
                      aria-pressed={filter === f.value}
                      className={`-mb-px min-h-[44px] whitespace-nowrap border-b-2 px-0.5 text-sm font-semibold transition ${
                        filter === f.value ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              )}

              <ul className="sheet divide-y divide-line overflow-hidden">
                {visible.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex flex-col gap-4 p-5 transition-colors hover:bg-paper/60 sm:flex-row sm:items-center sm:p-6"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-5">
                      <TypeMark type={doc.type} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                          <Link to={`/documents/${doc.id}`} className="font-display text-3xl leading-none hover:text-pine-600">
                            {typeLabel(doc.type)}
                          </Link>
                          <StatusBadge status={doc.status} />
                        </div>
                        <p className="mt-2 truncate text-sm text-muted">
                          <span className="font-mono text-xs uppercase tracking-wider">{formatDate(doc.created_at)}</span>
                          {docSummary(doc) && <> · {docSummary(doc)}</>}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <Link to={`/documents/${doc.id}`} className="btn-secondary flex-1 sm:flex-none">
                        Ver detalle
                      </Link>
                      {isDownloadable(doc) && (
                        <button
                          type="button"
                          onClick={() => handleDownload(doc.id)}
                          disabled={downloading === doc.id}
                          aria-label={`Descargar PDF de ${typeLabel(doc.type)}`}
                          className="btn-primary flex-1 sm:flex-none"
                        >
                          {downloading === doc.id ? <Spinner /> : <Icon name="download" className="h-4 w-4" />}
                          PDF
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="flex flex-col-reverse gap-1 border-r border-ink/15 py-5 pl-5 first:pl-0 last:border-r-0 sm:pl-8">
      <dt className="eyebrow">{label}</dt>
      <dd className="font-display text-5xl leading-none text-pine-700">{value}</dd>
    </div>
  );
}
