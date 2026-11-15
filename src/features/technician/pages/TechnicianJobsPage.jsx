import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, ClipboardList, Search } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';
import { useAuth } from '../../../hooks/useAuth';
import { requireSupabase } from '../../../services/supabase';
import { formatDateTime } from '../../../utils/formatDate';
import { REPAIR_STATUS_LABELS, REPAIR_STATUS_TONES } from '../../../utils/bookingPresentation';

export default function TechnicianJobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    requireSupabase().from('repair_orders')
      .select('id, code, device_info, status, received_at, booking:bookings(code, customer_name, scheduled_at, service:services(name))')
      .eq('technician_id', user.id)
      .order('received_at', { ascending: false })
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) throw queryError;
        setJobs(data || []);
      })
      .catch((queryError) => { if (active) setError(queryError.message || 'Không tải được công việc.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user.id]);

  const rows = useMemo(() => jobs.filter((job) => {
    const booking = job.booking || {};
    const text = `${job.code} ${job.device_info} ${booking.customer_name || ''} ${booking.code || ''}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (filter === 'all' || job.status === filter);
  }), [jobs, query, filter]);
  const countByStatus = (status) => jobs.filter((job) => job.status === status).length;

  return <div className="workspace-page"><PageHeading eyebrow="KHÔNG GIAN KỸ THUẬT VIÊN" title="Công việc được giao" description="Danh sách lệnh sửa chữa được phân công cho tài khoản của bạn." />
    <div className="job-summary"><div><span>Chờ tiếp nhận</span><strong>{countByStatus('received')}</strong></div><div><span>Đang kiểm tra</span><strong>{countByStatus('diagnosing')}</strong></div><div><span>Chờ báo giá</span><strong>{countByStatus('pending_approval')}</strong></div><div><span>Hoàn tất</span><strong>{countByStatus('completed') + countByStatus('delivered')}</strong></div></div>
    <section className="workspace-panel">{error && <p className="role-feedback error" role="alert">{error}</p>}<div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm mã, khách hàng hoặc thiết bị" /></label><label className="toolbar-select"><ClipboardList size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">Tất cả công việc</option>{Object.entries(REPAIR_STATUS_LABELS).map(([status, label]) => <option key={status} value={status}>{label}</option>)}</select></label></div>
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Mã sửa chữa</th><th>Dịch vụ & thiết bị</th><th>Khách hàng</th><th>Lịch tiếp nhận</th><th>Trạng thái</th></tr></thead><tbody>{rows.map((job) => <tr key={job.id}><td><strong className="table-code">{job.code}</strong><small>{job.booking?.code || 'Không có lịch hẹn'}</small></td><td><strong>{job.booking?.service?.name || 'Sửa chữa'}</strong><small>{job.device_info}</small></td><td>{job.booking?.customer_name || 'Khách hàng'}</td><td><span className="table-date"><CalendarDays size={14} />{formatDateTime(job.booking?.scheduled_at || job.received_at)}</span></td><td><StatusPill tone={REPAIR_STATUS_TONES[job.status] || 'gray'}>{REPAIR_STATUS_LABELS[job.status] || job.status}</StatusPill></td></tr>)}</tbody></table>{loading && <div className="table-no-results">Đang tải công việc từ Supabase…</div>}{!loading && !error && !rows.length && <div className="table-no-results">Chưa có công việc được giao cho bạn.</div>}</div><div className="table-footer">Hiển thị {rows.length} trên {jobs.length} công việc</div></section>
  </div>;
}
