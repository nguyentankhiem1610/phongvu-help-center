import { ArrowUpRight, Search } from 'lucide-react';

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="workspace-heading"><div><span className="workspace-eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <div className="workspace-heading-action">{action}</div>}</div>;
}

export function StatCard({ icon: Icon, label, value, detail, tone = 'blue' }) {
  return <article className={`workspace-stat tone-${tone}`}><div className="workspace-stat-icon"><Icon size={19} /></div><div className="workspace-stat-copy"><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></article>;
}

export function SearchField({ value, onChange, placeholder = 'Tìm kiếm' }) {
  return <label className="workspace-search"><Search size={17} /><input value={value} onChange={onChange} placeholder={placeholder} /></label>;
}

export function StatusPill({ children, tone = 'blue' }) {
  return <span className={`workspace-status status-tone-${tone}`}><i />{children}</span>;
}

export function PanelHeading({ title, description, action }) {
  return <div className="workspace-panel-heading"><div><h2>{title}</h2>{description && <p>{description}</p>}</div>{action}</div>;
}

export function TableEmpty({ title = 'Chưa có dữ liệu', description = 'Các mục mới sẽ xuất hiện ở đây.' }) {
  return <div className="workspace-empty"><span><ArrowUpRight size={20} /></span><strong>{title}</strong><p>{description}</p></div>;
}
