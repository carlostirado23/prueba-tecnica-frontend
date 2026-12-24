import { Link } from 'react-router-dom';
import Icon from './Icon';
import { STATUS, typeCode } from '../lib/documents';

export function Logo({ to = '/', light = false, subtitle = 'de los Andes' }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-ember-400">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] ${light ? 'bg-paper text-pine-900' : 'bg-ink text-paper'}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="square">
          <path d="M12 4v16M4 12h16" />
        </svg>
      </span>
      <span className="leading-none">
        <span className={`block font-display text-[22px] leading-none ${light ? 'text-paper' : 'text-ink'}`}>Salud Ocupacional</span>
        <span className={`mt-1 block font-mono text-[10px] uppercase tracking-[0.18em] ${light ? 'text-paper/70' : 'text-muted'}`}>
          {subtitle}
        </span>
      </span>
    </Link>
  );
}

const ALERT_STYLES = {
  error: { box: 'border-danger-600/40 bg-danger-50 text-danger-600', icon: 'alert' },
  success: { box: 'border-pine-300 bg-pine-50 text-pine-700', icon: 'check-circle' },
  info: { box: 'border-ember-400/50 bg-ember-100 text-ember-700', icon: 'clock' },
};

export function Alert({ type = 'error', children, onClose }) {
  if (!children) return null;
  const style = ALERT_STYLES[type];
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`flex items-start gap-3 rounded-md border px-4 py-3 text-sm font-medium ${style.box}`}>
      <Icon name={style.icon} className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="flex-1">{children}</div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Cerrar aviso" className="-m-2 rounded-md p-2 opacity-70 hover:opacity-100">
          <Icon name="close" className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function Spinner({ className = 'h-4 w-4' }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      aria-hidden="true"
    />
  );
}

export function LoadingBlock({ label }) {
  return (
    <div className="flex items-center justify-center gap-3 py-20 text-muted" role="status">
      <Spinner className="h-5 w-5 text-pine-600" />
      <p className="eyebrow">{label}</p>
    </div>
  );
}

export function StatusBadge({ status }) {
  const s = STATUS[status] || STATUS.inactivo;
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] ${s.className}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

/** Monograma del tipo de documento (CM, PC, EC). */
export function TypeMark({ type, size = 'md' }) {
  const sizes = { md: 'h-12 w-12 text-sm', lg: 'h-16 w-16 text-base' };
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-[5px] border border-ink/15 bg-paper font-mono font-medium tracking-wider text-pine-700 ${sizes[size]}`}
      aria-hidden="true"
    >
      {typeCode(type)}
    </span>
  );
}
