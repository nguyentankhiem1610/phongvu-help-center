import { useEffect, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, CalendarDays, CheckCircle2, CircleDollarSign, Wrench } from 'lucide-react';
import { PageHeading, PanelHeading, StatCard } from '../../../components/common/WorkspaceUI';
import { requireSupabase } from '../../../services/supabase';

export default function AdminReportsPage() {
  const [period, setPeriod] = useState('7 ngày qua');
  const [bookings, setBookings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      requireSupabase().from('bookings').select('id, status, created_at, service:services(name)'),
      requireSupabase().from('repair_orders').select('id, total_amount, received_at'),
    ]).then(([bookingResult, orderResult]) => {
      if (!active) return;
      if (bookingResult.error) throw bookingResult.error;
      if (orderResult.error) throw orderResult.error;
      setBookings(bookingResult.data || []);
      setOrders(orderResult.data || []);
    }).catch((loadError) => { if (active) setError(loadError.message || 'Không tải được báo cáo.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const daysBack = period === '30 ngày qua' ? 30 : 7;
  const cutoff = new Date();
  cutoff.setHours(0, 0, 0, 0);
  cutoff.setDate(cutoff.getDate() - (daysBack - 1));
  const inPeriod = bookings.filter((booking) => new Date(booking.created_at) >= cutoff);
  const doneCount = inPeriod.filter((booking) => booking.status === 'completed').length;
  const completionRate = inPeriod.length ? (doneCount / inPeriod.length * 100).toFixed(1) : '0.0';
  const periodOrders = orders.filter((order) => new Date(order.received_at) >= cutoff);
  const estimateTotal = periodOrders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);

  const count = daysBack === 7 ? 7 : 5;
  const labels = daysBack === 7 ? Array.from({ length: 7 }, (_, index) => {
      const day = new Date(cutoff);
      day.setDate(day.getDate() + index);
      return { label: new Intl.DateTimeFormat('vi-VN', { weekday: 'short' }).format(day), start: day, end: new Date(day.getTime() + 86400000) };
    }) : Array.from({ length: count }, (_, index) => {
      const start = new Date(cutoff);
      start.setDate(start.getDate() + index * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      return { label: `Tuần ${index + 1}`, start, end };
    });
  const bars = labels.map(({ label, start, end }) => {
    const group = inPeriod.filter((booking) => { const date = new Date(booking.created_at); return date >= start && date < end; });
    return { label, total: group.length, completed: group.filter((booking) => booking.status === 'completed').length };
  });
  const maxValue = Math.max(1, ...bars.map((item) => item.total));

  const serviceCounts = inPeriod.reduce((counts, booking) => {
    const name = booking.service?.name || 'Chưa phân loại';
    counts.set(name, (counts.get(name) || 0) + 1);
    return counts;
  }, new Map());
  const serviceRows = [...serviceCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const pendingCount = bookings.filter((booking) => booking.status === 'pending').length;

  return <div className="workspace-page"><PageHeading eyebrow="PHÂN TÍCH HOẠT ĐỘNG" title="Báo cáo & thống kê" description="Chỉ số được tính từ lịch hẹn và lệnh sửa chữa trên Supabase." action={<label className="report-period"><CalendarDays size={16} /><select value={period} onChange={(event) => setPeriod(event.target.value)}><option>7 ngày qua</option><option>30 ngày qua</option></select></label>} />
    {error && <p className="role-feedback error" role="alert">{error}</p>}
    <div className="workspace-stat-grid"><StatCard icon={CalendarDays} label="Lịch hẹn mới" value={inPeriod.length} detail={`Trong ${period.toLowerCase()}`} /><StatCard icon={CheckCircle2} label="Tỷ lệ hoàn tất" value={`${completionRate}%`} detail={`${doneCount} lịch hoàn tất`} tone="green" /><StatCard icon={CircleDollarSign} label="Tổng báo giá" value={`${estimateTotal.toLocaleString('vi-VN')}đ`} detail="Từ lệnh sửa chữa" tone="purple" /><StatCard icon={Wrench} label="Dịch vụ phổ biến" value={serviceRows[0]?.[0] || '—'} detail={`${serviceRows[0]?.[1] || 0} lịch hẹn`} tone="amber" /></div>
    <section className="workspace-panel report-chart-panel"><PanelHeading title="Lịch hẹn & hoàn tất" description={`Số liệu theo ${period.toLowerCase()}`} /><div className="report-legend"><span><i className="legend-booking" />Lịch hẹn mới</span><span><i className="legend-done" />Hoàn tất</span></div><div className="report-chart-body"><div className="report-axis" aria-label="Số lịch hẹn"><span>{maxValue}</span><span>{Math.ceil(maxValue * 3 / 4)}</span><span>{Math.ceil(maxValue / 2)}</span><span>{Math.ceil(maxValue / 4)}</span><span>0</span></div><div className="report-bar-chart">{bars.map((bar) => <div className="report-bar-group" key={bar.label}><div className="report-bars"><i className="bar-booking" style={{ height: `${Math.max(2, bar.total / maxValue * 100)}%` }} title={`${bar.total} lịch hẹn`} /><i className="bar-done" style={{ height: `${bar.total ? bar.completed / maxValue * 100 : 0}%` }} title={`${bar.completed} hoàn tất`} /></div><small>{bar.label}</small></div>)}</div></div></section>
    <div className="report-bottom-grid"><section className="workspace-panel"><PanelHeading title="Dịch vụ được quan tâm" description="Tỷ trọng trong kỳ đã chọn." />{serviceRows.length ? <div className="service-share">{serviceRows.map(([name, count]) => { const percent = inPeriod.length ? Math.round(count / inPeriod.length * 100) : 0; return <div key={name}><span>{name}</span><strong>{percent}%</strong><i><b style={{ width: `${percent}%` }} /></i></div>; })}</div> : <div className="role-empty">Chưa có lịch hẹn trong kỳ.</div>}</section><section className="workspace-panel"><PanelHeading title="Điểm cần theo dõi" /><div className="report-insight"><span className="insight-icon green"><ArrowUpRight size={17} /></span><div><strong>{doneCount} lịch đã hoàn tất</strong><p>{loading ? 'Đang tổng hợp dữ liệu.' : 'Số liệu trong khoảng thời gian đã chọn.'}</p></div></div><div className="report-insight"><span className="insight-icon amber"><ArrowDownRight size={17} /></span><div><strong>{pendingCount} yêu cầu chờ tiếp nhận</strong><p>Kiểm tra phân công để xử lý các lịch hẹn mới.</p></div></div></section></div>
  </div>;
}
