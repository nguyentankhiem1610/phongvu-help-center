import { useCallback, useEffect, useMemo, useState } from 'react';
import { Filter, Search, Wrench } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';
import { requireSupabase } from '../../../services/supabase';
import { formatDateTime } from '../../../utils/formatDate';
import {
  BOOKING_STATUS_LABELS,
  BOOKING_STATUS_OPTIONS,
  BOOKING_STATUS_TONES,
  REPAIR_STATUS_LABELS,
  REPAIR_STATUS_TONES,
} from '../../../utils/bookingPresentation';

const manageableBookingStatuses = new Set(['pending', 'confirmed']);
const editableBookingStatuses = new Set(['pending', 'confirmed']);

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [technicianSelections, setTechnicianSelections] = useState({});
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const client = requireSupabase();
      const [bookingResult, technicianResult] = await Promise.all([
        client.from('bookings')
          .select('id, code, customer_name, email, device_model, issue_description, scheduled_at, status, service:services(name), repair_order:repair_orders(id, code, status, technician_id, technician:users!repair_orders_technician_id_fkey(full_name, email))')
          .order('created_at', { ascending: false }),
        client.from('users')
          .select('id, full_name, email')
          .eq('role', 'technician')
          .eq('is_active', true)
          .order('full_name'),
      ]);

      if (bookingResult.error) throw bookingResult.error;
      if (technicianResult.error) throw technicianResult.error;
      setBookings(bookingResult.data || []);
      setTechnicians(technicianResult.data || []);
      setError('');
    } catch (loadError) {
      setError(loadError.message || 'Không tải được lịch hẹn hoặc danh sách kỹ thuật viên.');
    } finally {
      setLoading(false);
    }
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
    try {
      const client = requireSupabase();
      const patch = { status: nextStatus, updated_at: new Date().toISOString() };
      if (nextStatus === 'confirmed') {
        const { data: { user } } = await client.auth.getUser();
        patch.confirmed_by = user?.id || null;
        patch.confirmed_at = new Date().toISOString();
      }
      const { error: updateError } = await client.from('bookings').update(patch).eq('id', booking.id);
      if (updateError) throw updateError;
      setBookings((current) => current.map((item) => item.id === booking.id ? { ...item, ...patch } : item));
      setMessage(`Đã cập nhật ${booking.code} thành ${BOOKING_STATUS_LABELS[nextStatus]}.`);
    } catch (updateError) {
      setError(updateError.message || 'Không thể cập nhật trạng thái lịch hẹn.');
    } finally {
      setPendingId('');
    }
  };

  const createRepairOrder = async (booking) => {
    const technicianId = technicianSelections[booking.id];
    if (!technicianId) {
      setError('Hãy chọn kỹ thuật viên trước khi tiếp nhận lịch hẹn.');
      return;
    }

    const technician = technicians.find((item) => item.id === technicianId);
    setPendingId(booking.id);
    setError('');
    setMessage('');
    try {
      const { error: createError } = await requireSupabase().rpc('admin_create_repair_order', {
        p_booking_id: booking.id,
        p_technician_id: technicianId,
      });
      if (createError) throw createError;

      setMessage(`Đã tiếp nhận ${booking.code} và giao cho ${technician?.full_name || 'kỹ thuật viên'}.`);
      setTechnicianSelections((current) => ({ ...current, [booking.id]: '' }));
      await loadBookings();
    } catch (createError) {
      setError(createError.message || 'Không thể tạo phiếu sửa chữa. Hãy kiểm tra RPC admin_create_repair_order trên Supabase.');
    } finally {
      setPendingId('');
    }
  };

  const pendingCount = bookings.filter((booking) => booking.status === 'pending').length;
  const activeCount = bookings.filter((booking) => ['confirmed', 'in_progress', 'quoted', 'approved'].includes(booking.status)).length;
  const completedCount = bookings.filter((booking) => booking.status === 'completed').length;

  return <div className="workspace-page"><PageHeading eyebrow="QUẢN LÝ DỊCH VỤ" title="Quản lý lịch hẹn" description="Xác nhận lịch, tiếp nhận laptop và giao phiếu sửa chữa cho kỹ thuật viên." />
    <div className="booking-summary"><div><span>Tổng lịch hẹn</span><strong>{bookings.length}</strong></div><div><span>Chờ tiếp nhận</span><strong>{pendingCount}</strong></div><div><span>Đang xử lý</span><strong>{activeCount}</strong></div><div><span>Hoàn tất</span><strong>{completedCount}</strong></div></div>
    <section className="workspace-panel"><div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm mã hẹn, tên hoặc email khách hàng..." /></label><label className="toolbar-select"><Filter size={15} /><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option value="all">Tất cả trạng thái</option>{BOOKING_STATUS_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><button className="button secondary" onClick={() => void loadBookings()}>Làm mới</button></div>
      {error && <p className="role-feedback error" role="alert">{error}</p>}{message && <p className="role-feedback success" role="status">{message}</p>}
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Mã lịch hẹn</th><th>Khách hàng</th><th>Dịch vụ & thiết bị</th><th>Lịch tiếp nhận</th><th>Trạng thái lịch</th><th>Cập nhật</th><th>Phiếu sửa chữa & kỹ thuật viên</th></tr></thead><tbody>{rows.map((booking) => {
        const repairOrder = Array.isArray(booking.repair_order) ? booking.repair_order[0] : booking.repair_order;
        const canCreateRepairOrder = manageableBookingStatuses.has(booking.status) && !repairOrder;
        const currentStatusOption = BOOKING_STATUS_OPTIONS.find(([value]) => value === booking.status);
        const hasEditableStatus = editableBookingStatuses.has(booking.status);
        return <tr key={booking.id}>
          <td><strong className="table-code">{booking.code}</strong></td>
          <td><strong>{booking.customer_name}</strong><small>{booking.email || '—'}</small></td>
          <td><strong>{booking.service?.name || 'Dịch vụ'}</strong><small>{booking.device_model}</small></td>
          <td>{formatDateTime(booking.scheduled_at)}</td>
          <td><StatusPill tone={BOOKING_STATUS_TONES[booking.status] || 'gray'}>{BOOKING_STATUS_LABELS[booking.status] || booking.status}</StatusPill></td>
          <td><select className="row-status-select" value={booking.status} disabled={pendingId === booking.id || !hasEditableStatus} onChange={(event) => void updateStatus(booking, event.target.value)} aria-label={`Cập nhật ${booking.code}`}>
            {!hasEditableStatus && currentStatusOption && <option value={booking.status} disabled>{currentStatusOption[1]}</option>}
            {BOOKING_STATUS_OPTIONS.filter(([value]) => editableBookingStatuses.has(value)).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>{pendingId === booking.id && <small className="role-saving">Đang lưu…</small>}</td>
          <td><div className="booking-assignment-cell">
            {repairOrder ? <><div className="booking-assignment-order"><Wrench size={14} /><strong>{repairOrder.code}</strong><StatusPill tone={REPAIR_STATUS_TONES[repairOrder.status] || 'gray'}>{REPAIR_STATUS_LABELS[repairOrder.status] || repairOrder.status}</StatusPill></div><small>Phụ trách: {repairOrder.technician?.full_name || 'KTV không còn hoạt động'}</small></>
              : canCreateRepairOrder ? <><select className="assignment-select" value={technicianSelections[booking.id] || ''} onChange={(event) => setTechnicianSelections((current) => ({ ...current, [booking.id]: event.target.value }))} disabled={!technicians.length || pendingId === booking.id} aria-label={`Chọn kỹ thuật viên cho ${booking.code}`}><option value="">Chọn kỹ thuật viên</option>{technicians.map((technician) => <option key={technician.id} value={technician.id}>{technician.full_name} · {technician.email}</option>)}</select><button className="button secondary assignment-submit" onClick={() => void createRepairOrder(booking)} disabled={!technicians.length || !technicianSelections[booking.id] || pendingId === booking.id}>{pendingId === booking.id ? 'Đang tiếp nhận…' : 'Tiếp nhận & giao việc'}</button>{!technicians.length && <small>Chưa có kỹ thuật viên đang hoạt động.</small>}</>
                : booking.status === 'cancelled' ? <small>Lịch đã hủy.</small>
                  : <><small>Chưa có phiếu sửa chữa (lệch trạng thái {BOOKING_STATUS_LABELS[booking.status] || booking.status}).</small><button className="button secondary assignment-submit" onClick={() => void updateStatus(booking, 'confirmed')} disabled={pendingId === booking.id}>{pendingId === booking.id ? 'Đang khôi phục…' : 'Khôi phục về Đã xác nhận'}</button></>}
          </div></td>
        </tr>;
      })}</tbody></table>{loading && <div className="table-no-results">Đang tải lịch hẹn từ Supabase…</div>}{!loading && !error && !rows.length && <div className="table-no-results">Chưa có lịch hẹn phù hợp.</div>}</div><div className="table-footer">Hiển thị {rows.length} trên {bookings.length} lịch hẹn</div></section>
  </div>;
}
