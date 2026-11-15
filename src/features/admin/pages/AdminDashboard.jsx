import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, CalendarDays, CheckCircle2, Clock3, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeading, PanelHeading, StatCard, StatusPill } from '../../../components/common/WorkspaceUI';
import { requireSupabase } from '../../../services/supabase';
import { formatDateTime } from '../../../utils/formatDate';
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_TONES } from '../../../utils/bookingPresentation';

export default function AdminDashboard() {
  const [bookings, setBookings] = useState([]);
  const [technicianCount, setTechnicianCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      requireSupabase().from('bookings').select('id, code, customer_name, status, created_at, service:services(name)'),
      requireSupabase().from('users').select('id', { count: 'exact', head: true }).eq('role', 'technician').eq('is_active', true),
    ]).then(([bookingResult, userResult]) => {
      if (!active) return;
      if (bookingResult.error) throw bookingResult.error;
      if (userResult.error) throw userResult.error;
      setBookings(bookingResult.data || []);
      setTechnicianCount(userResult.count || 0);
    }).catch((loadError) => { if (active) setError(loadError.message || 'Không tải được tổng quan.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const now = new Date();
  const monthBookings = bookings.filter((booking) => {
    const created = new Date(booking.created_at);
    return created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear();
  });
  const activeCount = bookings.filter((booking) => ['confirmed', 'in_progress', 'quoted', 'approved'].includes(booking.status)).length;
  const completedCount = bookings.filter((booking) => booking.status === 'completed').length;
  const days = Array.from({ length: 7 }, (_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const count = bookings.filter((booking) => new Date(booking.created_at).toDateString() === day.toDateString()).length;
    return { label: new Intl.DateTimeFormat('vi-VN', { weekday: 'short' }).format(day), count };
  });
  const maxDayCount = Math.max(1, ...days.map((day) => day.count));
  const statuses = ['pending', 'confirmed', 'in_progress', 'quoted', 'completed'];

  return <div className="workspace-page"><PageHeading eyebrow="TRUNG TÂM VẬN HÀNH" title="Tổng quan hệ thống" description="Thống kê lịch hẹn và đội ngũ lấy từ Supabase." action={<button className="button secondary" onClick={() => window.print()}><CalendarDays size={16} /> Xuất trang</button>} />
    {error && <p className="role-feedback error" role="alert">{error}</p>}
    <div className="workspace-stat-grid"><StatCard icon={CalendarDays} label="Lịch hẹn tháng này" value={monthBookings.length} detail="Theo ngày tạo trên Supabase" /><StatCard icon={Clock3} label="Đang xử lý" value={activeCount} detail="Đã xác nhận hoặc đang làm" tone="amber" /><StatCard icon={CheckCircle2} label="Đã hoàn tất" value={completedCount} detail="Trạng thái hoàn thành" tone="green" /><StatCard icon={Users} label="Kỹ thuật viên hoạt động" value={technicianCount} detail="Tài khoản đang hoạt động" tone="purple" /></div>
    <div className="admin-overview-grid"><section className="workspace-panel"><PanelHeading title="Lịch hẹn trong 7 ngày" description="Số lịch hẹn được tạo theo ngày." action={<Link className="workspace-text-link" to="/admin/reports">Xem báo cáo <ArrowRight size={15} /></Link>} /><div className="chart-summary"><strong>{days.reduce((sum, day) => sum + day.count, 0)}</strong><span>Lịch hẹn mới</span></div><div className="bar-chart" aria-label="Biểu đồ lịch hẹn trong 7 ngày">{days.map(({ label, count }) => <div className="bar-column" key={label}><span>{count}</span><i style={{ height: `${Math.max(3, count / maxDayCount * 100)}%` }} /><small>{label}</small></div>)}</div></section>
      <section className="workspace-panel"><PanelHeading title="Phân bổ trạng thái" description="Tổng lịch hẹn hiện có." /><div className="status-breakdown">{statuses.map((status) => <div key={status}><span className={`status-dot ${BOOKING_STATUS_TONES[status] || 'gray'}`} /><span>{BOOKING_STATUS_LABELS[status]}</span><strong>{bookings.filter((booking) => booking.status === status).length}</strong></div>)}</div><div className="status-total"><span>Tổng lịch hẹn</span><strong>{bookings.length}</strong></div></section></div>
    <section className="workspace-panel"><PanelHeading title="Cập nhật gần đây" description="Các lịch hẹn mới nhất trong Supabase." action={<Link className="workspace-text-link" to="/admin/bookings">Mở quản lý lịch hẹn <ArrowRight size={15} /></Link>} />{loading && <div className="role-empty">Đang tải…</div>}{!loading && bookings.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5).map((booking, index) => <div className="admin-recent-row" key={booking.id}><div className={`recent-avatar${index ? ' green' : ''}`}>{(booking.customer_name || '?').slice(0, 2).toUpperCase()}</div><div><strong>{booking.customer_name}</strong><small>{booking.service?.name || 'Lịch hẹn'} · {booking.code} · {formatDateTime(booking.created_at)}</small></div><StatusPill tone={BOOKING_STATUS_TONES[booking.status] || 'gray'}>{BOOKING_STATUS_LABELS[booking.status] || booking.status}</StatusPill><time>{formatDateTime(booking.created_at)}</time></div>)}{!loading && !error && bookings.length === 0 && <div className="role-empty">Chưa có lịch hẹn.</div>}</section>
  </div>;
}
