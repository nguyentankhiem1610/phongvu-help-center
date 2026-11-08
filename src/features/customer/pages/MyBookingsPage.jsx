import { useState } from 'react';
import { CalendarDays, Download, Filter, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';

const bookings = [
  ['PV-24A8BX', 'Kiểm tra & sửa chữa', 'ASUS Vivobook', '08/11/2026', 'Đang kiểm tra', 'amber'],
  ['PV-19C6DY', 'Vệ sinh & bảo dưỡng', 'Lenovo IdeaPad', '02/11/2026', 'Hoàn tất', 'green'],
  ['PV-17B3KP', 'Nâng cấp RAM & SSD', 'Dell Inspiron', '21/10/2026', 'Hoàn tất', 'green'],
  ['PV-11D7QM', 'Cài đặt phần mềm', 'HP Pavilion', '12/10/2026', 'Đã hủy', 'gray'],
];

export default function MyBookingsPage() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Tất cả trạng thái');
  const rows = bookings.filter((row) => (row.join(' ').toLowerCase().includes(query.toLowerCase())) && (status === 'Tất cả trạng thái' || row[4] === status));
  return <div className="workspace-page"><PageHeading eyebrow="KHÔNG GIAN KHÁCH HÀNG" title="Lịch hẹn của tôi" description="Xem lịch sử và trạng thái các yêu cầu dịch vụ." action={<Link className="home-button" to="/booking"><Plus size={17} /> Đặt lịch mới</Link>} />
    <div className="booking-summary"><div><span>Tổng lịch hẹn</span><strong>04</strong></div><div><span>Đang xử lý</span><strong>01</strong></div><div><span>Đã hoàn tất</span><strong>03</strong></div></div>
    <section className="workspace-panel"><div className="workspace-list-toolbar"><div className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm mã lịch hẹn hoặc dịch vụ" /></div><label className="toolbar-select"><Filter size={15} /><select value={status} onChange={(event) => setStatus(event.target.value)}><option>Tất cả trạng thái</option><option>Đang kiểm tra</option><option>Hoàn tất</option><option>Đã hủy</option></select></label><button className="button secondary toolbar-export" onClick={() => window.print()}><Download size={15} /> Xuất / In</button></div>
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Mã lịch hẹn</th><th>Dịch vụ & thiết bị</th><th>Ngày hẹn</th><th>Trạng thái</th><th></th></tr></thead><tbody>{rows.map(([code, service, device, date, state, tone]) => <tr key={code}><td><strong className="table-code">{code}</strong></td><td><strong>{service}</strong><small>{device}</small></td><td><span className="table-date"><CalendarDays size={14} />{date}</span></td><td><StatusPill tone={tone}>{state}</StatusPill></td><td><Link className="table-link" to="/tracking">Chi tiết</Link></td></tr>)}</tbody></table>{!rows.length && <div className="table-no-results">Không tìm thấy lịch hẹn phù hợp.</div>}</div>
      <div className="table-footer">Hiển thị {rows.length} trên {bookings.length} lịch hẹn</div>
    </section><p className="workspace-demo-note">Các mục hiển thị là dữ liệu minh họa cho giao diện.</p>
  </div>;
}
