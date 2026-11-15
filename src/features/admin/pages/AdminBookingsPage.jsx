import { useCallback, useEffect, useMemo, useState } from 'react';
import { Filter, Search } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';
import { requireSupabase } from '../../../services/supabase';
import { formatDateTime } from '../../../utils/formatDate';
import { BOOKING_STATUS_LABELS, BOOKING_STATUS_OPTIONS, BOOKING_STATUS_TONES } from '../../../utils/bookingPresentation';

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    const { data, error: loadError } = await requireSupabase().from('bookings')
      .select('id, code, customer_name, email, device_model, scheduled_at, status, service:services(name)')
      .order('created_at', { ascending: false });
    if (loadError) setError(loadError.message);
    else { setBookings(data || []); setError(''); }
    setLoading(false);
  }, []);

  useEffect(() => { void loadBookings(); }, [loadBookings]);

  const rows = useMemo(() => bookings.filter((booking) => {
    const haystack = `${booking.code} ${booking.customer_name} ${booking.email || ''} ${booking.device_model} ${booking.service?.name || ''}`.toLowerCase();
    return haystack.includes(query.toLowerCase()) && (statusFilter === 'all' || booking.status === statusFilter);
  }), [bookings, query, statusFilter]);

  const updateStatus = async (booking, nextStatus) => {
    if (nextStatus === booking.status) return;
    setPendingId(booking.id);
    setError('');
    setMessage('');
    const patch = { status: nextStatus, updated_at: new Date().toISOString() };
    if (nextStatus === 'confirmed') {
      const { data: { user } } = await requireSupabase().auth.getUser();
      patch.confirmed_by = user?.id || null;
      patch.confirmed_at = new Date().toISOString();
    }
    const { error: updateError } = await requireSupabase().from('bookings').update(patch).eq('id', booking.id);
    if (updateError) setError(updateError.message);
    else {
      setBookings((current) => current.map((item) => item.id === booking.id ? { ...item, ...patch } : item));
      setMessage(`Đã cập nhật ${booking.code} thành ${BOOKING_STATUS_LABELS[nextStatus]}.`);
    }
    setPendingId('');
  };

  const pendingCount = bookings.filter((booking) => booking.status === 'pending').length;
  const activeCount = bookings.filter((booking) => ['confirmed', 'in_progress', 'quoted', 'approved'].includes(booking.status)).length;
  const completedCount = bookings.filter((booking) => booking.status === 'completed').length;

  return <div className="workspace-page"><PageHeading eyebrow="QUẢN LÝ DỊCH VỤ" title="Quản lý lịch hẹn" description="Lịch hẹn và trạng thái được đồng bộ từ Supabase." />
    <div className="booking-summary"><div><span>Tổng lịch hẹn</span><strong>{bookings.length}</strong></div><div><span>Chờ tiếp nhận</span><strong>{pendingCount}</strong></div><div><span>Đang xử lý</span><strong>{activeCount}</strong></div><div><span>Hoàn tất</span><strong>{completedCount}</strong></div></div>
    <section className="workspace-panel"><div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm mã hẹn, tên hoặc email khách hàng..." /></label><label className="toolbar-select"><Filter size={15} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">Tất cả trạng thái</option>{BOOKING_STATUS_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button className="button secondary" onClick={() => void loadBookings()}>Làm mới</button></div>
      {error && <p className="role-feedback error" role="alert">{error}</p>}{message && <p className="role-feedback success" role="status">{message}</p>}
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Mã lịch hẹn</th><th>Khách hàng</th><th>Dịch vụ & thiết bị</th><th>Lịch tiếp nhận</th><th>Trạng thái</th><th>Cập nhật</th></tr></thead><tbody>{rows.map((booking) => <tr key={booking.id}><td><strong className="table-code">{booking.code}</strong></td><td><strong>{booking.customer_name}</strong><small>{booking.email || '—'}</small></td><td><strong>{booking.service?.name || 'Dịch vụ'}</strong><small>{booking.device_model}</small></td><td>{formatDateTime(booking.scheduled_at)}</td><td><StatusPill tone={BOOKING_STATUS_TONES[booking.status] || 'gray'}>{BOOKING_STATUS_LABELS[booking.status] || booking.status}</StatusPill></td><td><select className="row-status-select" value={booking.status} disabled={pendingId === booking.id} onChange={(event) => void updateStatus(booking, event.target.value)} aria-label={`Cập nhật ${booking.code}`}>{BOOKING_STATUS_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>{pendingId === booking.id && <small className="role-saving">Đang lưu…</small>}</td></tr>)}</tbody></table>{loading && <div className="table-no-results">Đang tải lịch hẹn từ Supabase…</div>}{!loading && !error && !rows.length && <div className="table-no-results">Chưa có lịch hẹn phù hợp.</div>}</div><div className="table-footer">Hiển thị {rows.length} trên {bookings.length} lịch hẹn</div></section>
  </div>;
}
