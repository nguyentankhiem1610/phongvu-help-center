import { useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, CheckCircle2, Clock3, Plus, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeading, PanelHeading, StatCard, StatusPill } from '../../../components/common/WorkspaceUI';
import { useAuth } from '../../../hooks/useAuth';
import { requireSupabase } from '../../../services/supabase';
import { formatDateTime } from '../../../utils/formatDate';
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_TONES } from '../../../utils/bookingPresentation';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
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

  const activeCount = bookings.filter((booking) => !['completed', 'cancelled'].includes(booking.status)).length;
  const completedCount = bookings.filter((booking) => booking.status === 'completed').length;

  return <div className="workspace-page"><PageHeading eyebrow="TỔNG QUAN TÀI KHOẢN" title={`Xin chào, ${user.name || 'bạn'}!`} description="Lịch hẹn và trạng thái thiết bị được đồng bộ từ Supabase." action={<Link className="home-button" to="/booking"><Plus size={17} /> Đặt lịch mới</Link>} />
    <div className="workspace-stat-grid"><StatCard icon={CalendarDays} label="Tổng lịch hẹn" value={bookings.length} detail="Trong tài khoản" /><StatCard icon={Clock3} label="Đang xử lý" value={activeCount} detail="Chưa hoàn tất" tone="amber" /><StatCard icon={CheckCircle2} label="Đã hoàn tất" value={completedCount} detail="Đã bàn giao" tone="green" /></div>
    <section className="workspace-panel"><PanelHeading title="Lịch hẹn gần đây" description="Các lịch hẹn mới nhất trong tài khoản của bạn." action={<Link className="workspace-text-link" to="/customer/bookings">Tất cả lịch hẹn <ArrowRight size={15} /></Link>} />
      {error && <p className="role-feedback error" role="alert">{error}</p>}
      {loading ? <div className="role-empty">Đang tải dữ liệu Supabase…</div> : bookings.slice(0, 3).map((booking) => <div className="appointment-preview" key={booking.id}><div className={`appointment-service-icon${booking.status === 'completed' ? ' tone-green' : ''}`}>{booking.status === 'completed' ? <CheckCircle2 size={19} /> : <Wrench size={19} />}</div><div className="appointment-main"><strong>{booking.service?.name || 'Dịch vụ'}</strong><span>{booking.code} · {booking.device_model}</span></div><div className="appointment-date"><CalendarDays size={15} />{formatDateTime(booking.scheduled_at)}</div><StatusPill tone={BOOKING_STATUS_TONES[booking.status] || 'gray'}>{BOOKING_STATUS_LABELS[booking.status] || booking.status}</StatusPill><Link to={`/tracking?code=${booking.code}`} className="row-more" aria-label={`Xem ${booking.code}`}><ArrowRight size={17} /></Link></div>)}
      {!loading && !error && bookings.length === 0 && <div className="role-empty">Bạn chưa có lịch hẹn. Hãy tạo lịch hẹn đầu tiên.</div>}
    </section>
    <div className="workspace-bottom-grid"><section className="workspace-panel"><PanelHeading title="Bắt đầu nhanh" /><div className="quick-action-grid"><Link to="/booking"><span><CalendarDays size={19} /></span><strong>Đặt lịch sửa chữa</strong><small>Chọn dịch vụ và thời gian</small><ArrowRight size={16} /></Link><Link to="/tracking"><span><Clock3 size={19} /></span><strong>Tra cứu tiến độ</strong><small>Xem tình trạng thiết bị</small><ArrowRight size={16} /></Link></div></section><section className="workspace-tip"><span><Wrench size={19} /></span><strong>Cần hỗ trợ thiết bị?</strong><p>Đặt lịch trước để đội ngũ sắp xếp thời gian tiếp nhận phù hợp.</p><Link to="/services">Khám phá dịch vụ <ArrowRight size={14} /></Link></section></div>
  </div>;
}
