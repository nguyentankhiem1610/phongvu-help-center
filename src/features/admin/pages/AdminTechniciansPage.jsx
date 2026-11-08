import { useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';

const team = [
  ['NA', 'Nguyễn Anh Tuấn', 'Phần cứng · Laptop', '8', 'Đang hoạt động', 'green'],
  ['LT', 'Lê Minh Trí', 'Phần mềm · Hệ điều hành', '6', 'Đang hoạt động', 'green'],
  ['PH', 'Phạm Hoàng Long', 'Linh kiện · Nâng cấp', '4', 'Đang hoạt động', 'green'],
  ['VM', 'Võ Thành Minh', 'Phần cứng · Laptop', '0', 'Nghỉ phép', 'gray'],
];

export default function AdminTechniciansPage() {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState('Tất cả');
  const [people, setPeople] = useState(team);
  const filtered = useMemo(() => people.filter((person) => person.join(' ').toLowerCase().includes(query.toLowerCase()) && (active === 'Tất cả' || (active === 'Đang hoạt động' ? person[4] === active : person[4] !== 'Đang hoạt động'))), [people, query, active]);
  const toggle = (name) => setPeople((current) => current.map((person) => person[1] === name ? [...person.slice(0, 4), person[4] === 'Đang hoạt động' ? 'Tạm ngưng' : 'Đang hoạt động', person[4] === 'Đang hoạt động' ? 'gray' : 'green'] : person));
  return <div className="workspace-page"><PageHeading eyebrow="ĐỘI NGŨ DỊCH VỤ" title="Kỹ thuật viên" description="Danh sách nhân sự và trạng thái phân công công việc." />
    <div className="team-summary"><div><Users size={19} /><span>Tổng nhân sự</span><strong>12</strong></div><div><i className="status-dot green" /><span>Đang hoạt động</span><strong>10</strong></div><div><i className="status-dot amber" /><span>Đang có việc</span><strong>7</strong></div><div><i className="status-dot gray" /><span>Tạm nghỉ</span><strong>2</strong></div></div>
    <section className="workspace-panel"><div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm tên hoặc chuyên môn" /></label><div className="filter-tabs">{['Tất cả', 'Đang hoạt động', 'Tạm nghỉ'].map((item) => <button className={active === item ? 'selected' : ''} key={item} onClick={() => setActive(item)}>{item}</button>)}</div></div>
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Kỹ thuật viên</th><th>Chuyên môn</th><th>Công việc đang mở</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{filtered.map(([initials, name, skill, count, status, tone]) => <tr key={name}><td><div className="person-cell"><span className="person-avatar">{initials}</span><strong>{name}</strong></div></td><td>{skill}</td><td><strong>{count}</strong> <small>công việc</small></td><td><StatusPill tone={tone}>{status}</StatusPill></td><td><button className="table-link" onClick={() => toggle(name)}>{status === 'Đang hoạt động' ? 'Tạm ngưng' : 'Kích hoạt'}</button></td></tr>)}</tbody></table>{!filtered.length && <div className="table-no-results">Không có nhân sự phù hợp.</div>}</div><div className="table-footer">Hiển thị {filtered.length} kỹ thuật viên mẫu</div></section><p className="workspace-demo-note">Thao tác trạng thái chỉ tác động lên dữ liệu minh họa trong phiên này.</p>
  </div>;
}
