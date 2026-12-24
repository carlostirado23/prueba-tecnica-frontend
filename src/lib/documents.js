// `code` es el monograma que identifica el tipo en listas y encabezados.
export const DOC_TYPES = [
  { value: 'concepto_medico', label: 'Concepto Médico', code: 'CM' },
  { value: 'paraclinico', label: 'Paraclínico', code: 'PC' },
  { value: 'examen_complementario', label: 'Examen Complementario', code: 'EC' },
];

const TYPE_BY_VALUE = Object.fromEntries(DOC_TYPES.map((t) => [t.value, t]));

export const typeLabel = (type) => TYPE_BY_VALUE[type]?.label || type;
export const typeCode = (type) => TYPE_BY_VALUE[type]?.code || 'DOC';

export const STATUS = {
  activo: { label: 'Disponible', className: 'border-pine-300 bg-pine-50 text-pine-700', dot: 'bg-pine-500' },
  pendiente: { label: 'En proceso', className: 'border-ember-400/50 bg-ember-100 text-ember-700', dot: 'bg-ember-500' },
  inactivo: { label: 'No disponible', className: 'border-line bg-ink/5 text-muted', dot: 'bg-muted' },
};

export const isDownloadable = (doc) => doc.status === 'activo';

export const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' });
};

/** Línea de resumen de un documento según su tipo. */
export const docSummary = (doc) => {
  const m = doc.metadata || {};
  if (doc.type === 'paraclinico') {
    const n = Array.isArray(m.examenes) ? m.examenes.length : 0;
    return [m.laboratorio, n ? `${n} ${n === 1 ? 'examen' : 'exámenes'}` : null].filter(Boolean).join(' · ');
  }
  if (doc.type === 'examen_complementario') return [m.tipoExamen, m.medico].filter(Boolean).join(' · ');
  return [m.medico, m.diagnostico].filter(Boolean).join(' · ');
};
