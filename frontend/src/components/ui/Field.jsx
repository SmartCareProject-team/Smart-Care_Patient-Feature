const control =
  'w-full rounded-xl border border-line-strong bg-white px-3.5 text-[15px] text-ink placeholder:text-ink-faint transition-colors hover:border-ink-faint focus:border-brand-500 focus:ring-3 focus:ring-brand-500/15 focus:outline-none disabled:bg-mist disabled:text-ink-faint';

function Wrapper({ label, hint, error, htmlFor, children, className = '' }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-semibold text-ink-soft">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-[13px] text-brick-700">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-[13px] text-ink-faint">{hint}</p>
      )}
    </div>
  );
}

export function Input({ label, hint, error, className, id, name, trailing, ...props }) {
  const fieldId = id || name;
  return (
    <Wrapper label={label} hint={hint} error={error} htmlFor={fieldId} className={className}>
      <div className="relative">
        <input id={fieldId} name={name} className={`${control} h-11 ${trailing ? 'pr-24' : ''}`} {...props} />
        {trailing && <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>}
      </div>
    </Wrapper>
  );
}

export function Textarea({ label, hint, error, className, id, name, rows = 3, ...props }) {
  const fieldId = id || name;
  return (
    <Wrapper label={label} hint={hint} error={error} htmlFor={fieldId} className={className}>
      <textarea id={fieldId} name={name} rows={rows} className={`${control} resize-none py-2.5 leading-relaxed`} {...props} />
    </Wrapper>
  );
}
