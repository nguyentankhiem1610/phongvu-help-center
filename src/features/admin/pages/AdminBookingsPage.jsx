import { useState } from 'react';
import { Download, Filter, Plus, Search } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';

const records = [
  ['PV-24A8BX', 'Nguyễn Minh Anh', 'Kiểm tra & sửa chữa', 'ASUS Vivobook', '08/11/2026 · 10:00', 'Đang kiểm tra', 'amber'],
  ['PV-25F2LA', 'Trần Gia Hân', 'Vệ sinh & bảo dưỡng', 'MacBook Air', '08/11/2026 · 13:30', 'Chờ tiếp nhận', 'blue'],
  ['PV-21C8MN', 'Lê Quốc Bảo', 'Nâng cấp RAM & SSD', 'Dell Inspiron', '07/11/2026 · 15:00', 'Chờ báo giá', 'purple'],
  ['PV-19C6DY', 'Phạm Thu Hà', 'Vệ sinh & bảo dưỡng', 'Lenovo IdeaPad', '06/11/2026 · 09:30', 'Hoàn tất', 'green'],
  ['PV-18E4RX', 'Đỗ Quang Minh', 'Cài đặt phần mềm', 'HP Pavilion', '05/11/2026 · 11:00', 'Đã hủy', 'gray'],
];

export default function AdminBookingsPage() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Tất cả trạng thái');
  const [recordsList, setRecordsList] = useState(records);
  const [showCreate, setShowCreate] = useState(false);
  const [newRecord, setNewRecord] = useState({ customer: '', service: '', device: '', date: '' });
  const filtered = recordsList.filter((record) => record.join(' ').toLowerCase().includes(query.toLowerCase()) && (status === 'Tất cả trạng thái' || record[5] === status));
  const updateStatus = (code, value) => setRecordsList((current) => current.map((row) => row[0] === code ? [...row.slice(0, 5), value, value === 'Hoàn tất' ? 'green' : 'amber'] : row));
  const createBooking = (event) => { event.preventDefault(); const code = `PV-${Math.random().toString(36).slice(2, 8).toUpperCase()}`; setRecordsList((list) => [[code, newRecord.customer, newRecord.service, newRecord.device, newRecord.date, 'Chờ tiếp nhận', 'blue'], ...list]); setNewRecord({ customer: '', service: '', device: '', date: '' }); setShowCreate(false); };
  return <div className="workspace-page"><PageHeading eyebrow="QUẢN LÝ DỊCH VỤ" title="Quản lý lịch hẹn" description="Tiếp nhận, phân loại và cập nhật trạng thái các lịch hẹn." action={<button className="home-button" onClick={() => setShowCreate((open) => !open)}><Plus size={17} /> Thêm lịch hẹn</button>} />
    <div className="booking-summary"><div><span>Tổng lịch hẹn</span><strong>128</strong></div><div><span>Chờ tiếp nhận</span><strong>12</strong></div><div><span>Đang xử lý</span><strong>24</strong></div><div><span>Hoàn tất</span><strong>89</strong></div></div>
    {showCreate && <form className="inline-create-form" onSubmit={createBooking}><label>Tên khách hàng<input required value={newRecord.customer} onChange={(event) => setNewRecord({ ...newRecord, customer: event.target.value })} placeholder="Tên khách hàng" /></label><label>Dịch vụ<input required value={newRecord.service} onChange={(event) => setNewRecord({ ...newRecord, service: event.target.value })} placeholder="Dịch vụ" /></label><label>Thiết bị<input required value={newRecord.device} onChange={(event) => setNewRecord({ ...newRecord, device: event.target.value })} placeholder="Thiết bị" /></label><label>Lịch tiếp nhận<input required value={newRecord.date} onChange={(event) => setNewRecord({ ...newRecord, date: event.target.value })} placeholder="08/11/2026 · 10:00" /></label><button className="home-button" type="submit">Tạo lịch hẹn</button></form>}
    <section className="workspace-panel"><div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm mã hẹn, tên khách hàng..." /></label><label className="toolbar-select"><Filter size={15} /><select value={status} onChange={(event) => setStatus(event.target.value)}><option>Tất cả trạng thái</option>{['Chờ tiếp nhận', 'Đang kiểm tra', 'Chờ báo giá', 'Hoàn tất', 'Đã hủy'].map((item) => <option key={item}>{item}</option>)}</select></label><button className="button secondary toolbar-export" onClick={() => window.print()}><Download size={15} /> Xuất báo cáo</button></div>
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Mã lịch hẹn</th><th>Khách hàng</th><th>Dịch vụ & thiết bị</th><th>Lịch tiếp nhận</th><th>Trạng thái</th><th>Cập nhật</th></tr></thead><tbody>{filtered.map(([code, customer, service, device, date, state, tone]) => <tr key={code}><td><strong className="table-code">{code}</strong></td><td><strong>{customer}</strong><small>Khách hàng</small></td><td><strong>{service}</strong><small>{device}</small></td><td>{date}</td><td><StatusPill tone={tone}>{state}</StatusPill></td><td><select className="row-status-select" value={state} onChange={(event) => updateStatus(code, event.target.value)} aria-label={`Cập nhật ${code}`}><option>{state}</option>{['Chờ tiếp nhận', 'Đang kiểm tra', 'Chờ báo giá', 'Hoàn tất', 'Đã hủy'].filter((option) => option !== state).map((option) => <option key={option}>{option}</option>)}</select></td></tr>)}</tbody></table>{!filtered.length && <div className="table-no-results">Không tìm thấy lịch hẹn phù hợp.</div>}</div><div className="table-footer">Đang hiển thị {filtered.length} lịch hẹn mẫu</div></section>
    <p className="workspace-demo-note">Thay đổi trạng thái chỉ được giữ trong phiên xem trước này.</p>
  </div>;
}
