import { useState } from 'react';
import { CalendarDays, ClipboardList, Search } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';

const jobs = [
  ['PV-24A8BX', 'Kiểm tra & sửa chữa', 'ASUS Vivobook', 'Nguyễn Minh Anh', '08/11/2026 · 10:00', 'Đang kiểm tra', 'amber'],
  ['PV-25F2LA', 'Vệ sinh & bảo dưỡng', 'MacBook Air', 'Trần Gia Hân', '08/11/2026 · 13:30', 'Chờ tiếp nhận', 'blue'],
  ['PV-21C8MN', 'Nâng cấp RAM & SSD', 'Dell Inspiron', 'Lê Quốc Bảo', '07/11/2026 · 15:00', 'Chờ báo giá', 'purple'],
  ['PV-19C6DY', 'Vệ sinh & bảo dưỡng', 'Lenovo IdeaPad', 'Phạm Thu Hà', '06/11/2026 · 09:30', 'Hoàn tất', 'green'],
];

export default function TechnicianJobsPage() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Tất cả công việc');
  const rows = jobs.filter((job) => job.join(' ').toLowerCase().includes(query.toLowerCase()) && (filter === 'Tất cả công việc' || job[5] === filter));
  return <div className="workspace-page"><PageHeading eyebrow="KHÔNG GIAN KỸ THUẬT VIÊN" title="Công việc được giao" description="Danh sách yêu cầu dịch vụ và lịch tiếp nhận thiết bị." />
    <div className="job-summary"><div><span>Chờ tiếp nhận</span><strong>01</strong></div><div><span>Đang kiểm tra</span><strong>01</strong></div><div><span>Chờ báo giá</span><strong>01</strong></div><div><span>Hoàn tất</span><strong>05</strong></div></div>
    <section className="workspace-panel"><div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm mã, khách hàng hoặc thiết bị" /></label><label className="toolbar-select"><ClipboardList size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>Tất cả công việc</option>{['Chờ tiếp nhận', 'Đang kiểm tra', 'Chờ báo giá', 'Hoàn tất'].map((status) => <option key={status}>{status}</option>)}</select></label></div>
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Mã lịch hẹn</th><th>Dịch vụ & thiết bị</th><th>Khách hàng</th><th>Lịch tiếp nhận</th><th>Trạng thái</th></tr></thead><tbody>{rows.map(([code, service, device, customer, date, state, tone]) => <tr key={code}><td><strong className="table-code">{code}</strong></td><td><strong>{service}</strong><small>{device}</small></td><td>{customer}</td><td><span className="table-date"><CalendarDays size={14} />{date}</span></td><td><StatusPill tone={tone}>{state}</StatusPill></td></tr>)}</tbody></table>{!rows.length && <div className="table-no-results">Không tìm thấy công việc phù hợp.</div>}</div><div className="table-footer">Hiển thị {rows.length} công việc mẫu</div></section>
    <p className="workspace-demo-note">Dữ liệu hiển thị dùng để minh họa giao diện kỹ thuật viên.</p>
  </div>;
}
