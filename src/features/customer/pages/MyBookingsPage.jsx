import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Download, Filter, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';
import { useAuth } from '../../../hooks/useAuth';
import { requireSupabase } from '../../../services/supabase';
import { formatDateTime } from '../../../utils/formatDate';
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_OPTIONS, BOOKING_STATUS_TONES } from '../../../utils/bookingPresentation';

export default function MyBookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    requireSupabase().from('bookings')
      .select('id, code, device_model, scheduled_at, status, service:services(name)')
      .eq('customer_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) throw queryError;
        setBookings(data || []);
      })
      .catch((queryError) => { if (active) setError(queryError.message || 'Không tải được lịch hẹn.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user.id]);

  const rows = useMemo(() => bookings.filter((booking) => {
    const searchText = `${booking.code} ${booking.device_model} ${booking.service?.name || ''}`.toLowerCase();
    return searchText.includes(query.toLowerCase()) && (status === 'all' || booking.status === status);
  }), [bookings, query, status]);
  const activeCount = bookings.filter((booking) => !['completed', 'cancelled'].includes(booking.status)).length;
  const completedCount = bookings.filter((booking) => booking.status === 'completed').length;

  return <div className="workspace-page"><PageHeading eyebrow="KHÔNG GIAN KHÁCH HÀNG" title="Lịch hẹn của tôi" description="Dữ liệu được tải trực tiếp từ Supabase." action={<Link className="home-button" to="/booking"><Plus size={17} /> Đặt lịch mới</Link>} />
    <div className="booking-summary"><div><span>Tổng lịch hẹn</span><strong>{bookings.length}</strong></div><div><span>Đang xử lý</span><strong>{activeCount}</strong></div><div><span>Đã hoàn tất</span><strong>{completedCount}</strong></div></div>
    <section className="workspace-panel"><div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm mã lịch hẹn hoặc dịch vụ" /></label><label className="toolbar-select"><Filter size={15} /><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Tất cả trạng thái</option>{BOOKING_STATUS_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button className="button secondary toolbar-export" onClick={() => window.print()}><Download size={15} /> Xuất / In</button></div>
      {error && <p className="role-feedback error" role="alert">{error}</p>}
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Mã lịch hẹn</th><th>Dịch vụ & thiết bị</th><th>Ngày hẹn</th><th>Trạng thái</th><th></th></tr></thead><tbody>{rows.map((booking) => <tr key={booking.id}><td><strong className="table-code">{booking.code}</strong></td><td><strong>{booking.service?.name || 'Dịch vụ'}</strong><small>{booking.device_model}</small></td><td><span className="table-date"><CalendarDays size={14} />{formatDateTime(booking.scheduled_at)}</span></td><td><StatusPill tone={BOOKING_STATUS_TONES[booking.status] || 'gray'}>{BOOKING_STATUS_LABELS[booking.status] || booking.status}</StatusPill></td><td><Link className="table-link" to={`/tracking?code=${booking.code}`}>Chi tiết</Link></td></tr>)}</tbody></table>{loading && <div className="table-no-results">Đang tải dữ liệu Supabase…</div>}{!loading && !error && !rows.length && <div className="table-no-results">Bạn chưa có lịch hẹn phù hợp.</div>}</div><div className="table-footer">Hiển thị {rows.length} trên {bookings.length} lịch hẹn</div>
    </section>
  </div>;
}
