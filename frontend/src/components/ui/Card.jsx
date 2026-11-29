// Panel = the main white surface. Sections inside it are split by hairlines, not nested cards.
export default function Card({ as: Tag = 'section', className = '', children, ...props }) {
  return (
    <Tag className={`rounded-panel border border-line bg-white ${className}`} {...props}>
      {children}
    </Tag>
  );
}

export function CardHeader({ title, description, action, className = '' }) {
  return (
    <div className={`flex items-start justify-between gap-4 px-5 pt-5 pb-4 sm:px-6 ${className}`}>
      <div className="min-w-0">
        <h2 className="text-[15px] font-semibold text-ink">{title}</h2>
        {description && <p className="mt-0.5 text-[13px] text-ink-faint">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className = '', children }) {
  return <div className={`px-5 pb-5 sm:px-6 sm:pb-6 ${className}`}>{children}</div>;
}

// Kept for older imports
export function CardTitle({ children, action }) {
  return <CardHeader title={children} action={action} className="!px-0 !pt-0" />;
}
