import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { triggerDownload } from '../lib/api';
import { formatDate, isDownloadable, typeLabel } from '../lib/documents';
import AppHeader from '../components/AppHeader';
import Icon from '../components/Icon';
import { Alert, LoadingBlock, Spinner, StatusBadge, TypeMark } from '../components/ui';

function Field({ label, value, wide = false }) {
  return (
    <div className={wide ? 'sm:col-span-2' : ''}>
      <dt className="eyebrow">{label}</dt>
      <dd className="mt-2 whitespace-pre-line text-lg leading-relaxed">{value || '—'}</dd>
    </div>
  );
}

function ConceptoMedico({ m }) {
  return (
    <>
      <Field label="Médico evaluador" value={m.medico} />
      <Field label="Diagnóstico" value={m.diagnostico} />
      <Field label="Concepto de aptitud" value={m.concepto} wide />
      {m.recomendaciones && <Field label="Recomendaciones" value={m.recomendaciones} wide />}
      {m.restricciones && <Field label="Restricciones" value={m.restricciones} wide />}
    </>
  );
}

function Paraclinico({ m }) {
  const examenes = Array.isArray(m.examenes) ? m.examenes : [];
  return (
    <>
      <Field label="Laboratorio" value={m.laboratorio} wide />
      <div className="sm:col-span-2">
        <dt className="eyebrow">Resultados</dt>
        <dd className="mt-3">
          {examenes.length === 0 ? (
            <p className="text-muted">Sin resultados registrados.</p>
          ) : (
            <div className="overflow-x-auto border-y border-ink/20">
              <table className="w-full min-w-[28rem] text-left text-sm">
                <thead className="border-b border-ink/20 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
                  <tr>
                    <th scope="col" className="py-3 pr-4 font-normal">Examen</th>
                    <th scope="col" className="py-3 pr-4 font-normal">Resultado</th>
                    <th scope="col" className="py-3 pr-4 font-normal">Valor de referencia</th>
                    <th scope="col" className="py-3 pr-4 font-normal">Unidad</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {examenes.map((ex, i) => (
                    <tr key={i}>
                      <td className="py-3 pr-4">{ex.nombre || '—'}</td>
                      <td className="py-3 pr-4 font-mono font-medium text-pine-700">{ex.resultado || '—'}</td>
                      <td className="py-3 pr-4 font-mono text-muted">{ex.valorReferencia || '—'}</td>
                      <td className="py-3 pr-4 font-mono text-muted">{ex.unidad || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </dd>
      </div>
      {m.observaciones && <Field label="Observaciones" value={m.observaciones} wide />}
    </>
  );
}

function ExamenComplementario({ m }) {
  return (
    <>
      <Field label="Tipo de examen" value={m.tipoExamen} />
      <Field label="Médico" value={m.medico} />
      <Field label="Hallazgos" value={m.hallazgos} wide />
      <Field label="Conclusión" value={m.conclusion} wide />
      {m.recomendaciones && <Field label="Recomendaciones" value={m.recomendaciones} wide />}
    </>
  );
}

const RENDERERS = {
  concepto_medico: ConceptoMedico,
  paraclinico: Paraclinico,
  examen_complementario: ExamenComplementario,
};

export default function DocumentDetail() {
  const { id } = useParams();
  const { request } = useAuth();
  const [doc, setDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setDoc(null);
    request(`/documents/${id}`)
      .then((data) => active && setDoc(data))
      .catch((e) => {
        if (!active || e.status === 401) return;
        setError(e.status === 404 ? 'No encontramos este documento.' : e.message);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id, request]);

  const handleDownload = async () => {
    setDownloading(true);
    setError('');
    try {
      const { url } = await request(`/documents/${id}/download`);
      triggerDownload(url);
    } catch (e) {
      if (e.status !== 401) setError(e.message);
    }
    setDownloading(false);
  };

  const m = doc?.metadata || {};
  const Body = doc ? RENDERERS[doc.type] : null;

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />

      <main className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <Link to="/dashboard" className="eyebrow inline-flex items-center gap-2 py-3 hover:text-ink">
          <Icon name="arrow-left" className="h-4 w-4" />
          Mis documentos
        </Link>

        <div className="mt-4 space-y-5">
          <Alert onClose={doc ? () => setError('') : undefined}>{error}</Alert>

          {loading && <LoadingBlock label="Cargando documento…" />}

          {doc && (
            <article className="sheet overflow-hidden shadow-[0_30px_60px_-40px_rgb(0_0_0/0.35)]">
              {/* Membrete, como en el PDF */}
              <div className="flex items-center justify-between gap-4 bg-pine-900 px-6 py-3 text-paper sm:px-10">
                <p className="eyebrow text-paper/80">IPS Salud Ocupacional de los Andes</p>
                <p className="eyebrow hidden text-paper/60 sm:block">N.º {doc.id.slice(0, 8)}</p>
              </div>

              <header className="flex items-start gap-5 border-b border-line p-6 sm:p-10">
                <TypeMark type={doc.type} size="lg" />
                <div className="min-w-0 flex-1">
                  <h1 className="font-display text-5xl leading-none tracking-tight sm:text-6xl">{typeLabel(doc.type)}</h1>
                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <StatusBadge status={doc.status} />
                    <p className="font-mono text-xs uppercase tracking-wider text-muted">Emitido el {formatDate(doc.created_at)}</p>
                  </div>
                </div>
              </header>

              <dl className="grid gap-x-10 gap-y-8 p-6 sm:grid-cols-2 sm:p-10">
                <Field label="Paciente" value={m.paciente} />
                <Field label="Cédula" value={m.cedula} />
                <Field label="Fecha de atención" value={m.fecha} wide />
                {Body ? <Body m={m} /> : <Field label="Información" value="Sin información adicional" wide />}
              </dl>

              <footer className="border-t border-line bg-paper/60 p-6 sm:px-10">
                {isDownloadable(doc) ? (
                  <button type="button" onClick={handleDownload} disabled={downloading} className="btn-primary w-full px-7 py-3.5 text-base sm:w-auto">
                    {downloading ? <Spinner /> : <Icon name="download" className="h-4 w-4" />}
                    {downloading ? 'Generando PDF…' : 'Descargar PDF'}
                  </button>
                ) : (
                  <Alert type="info">
                    {doc.status === 'pendiente'
                      ? 'Este documento está en proceso. Podrás descargarlo cuando esté disponible.'
                      : 'Este documento no está disponible para descarga.'}
                  </Alert>
                )}
              </footer>
            </article>
          )}
        </div>
      </main>
    </div>
  );
}
