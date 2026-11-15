import { useEffect, useState } from 'react';
import { ArrowRight, CalendarDays, CheckCircle2, Clock3, ListChecks, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageHeading, PanelHeading, StatCard, StatusPill } from '../../../components/common/WorkspaceUI';
import { useAuth } from '../../../hooks/useAuth';
import { requireSupabase } from '../../../services/supabase';
import { formatDateTime } from '../../../utils/formatDate';
import { REPAIR_STATUS_LABELS, REPAIR_STATUS_TONES } from '../../../utils/bookingPresentation';

export default function TechnicianDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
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

  const currentMonth = new Date();
  const monthJobs = jobs.filter((job) => {
    const date = new Date(job.received_at);
    return date.getMonth() === currentMonth.getMonth() && date.getFullYear() === currentMonth.getFullYear();
  });
  const activeJobs = jobs.filter((job) => !['completed', 'delivered'].includes(job.status));
  const completed = jobs.filter((job) => ['completed', 'delivered'].includes(job.status)).length;
  const openCount = (status) => jobs.filter((job) => job.status === status).length;

  return <div className="workspace-page"><PageHeading eyebrow="KHÔNG GIAN KỸ THUẬT VIÊN" title={`Xin chào, ${user.name || 'kỹ thuật viên'}!`} description="Công việc và lịch tiếp nhận được đồng bộ từ Supabase." action={<Link className="button secondary" to="/technician/jobs"><ListChecks size={16} /> Danh sách công việc</Link>} />
    <div className="workspace-stat-grid"><StatCard icon={ListChecks} label="Công việc tháng này" value={monthJobs.length} detail="Theo ngày tiếp nhận" /><StatCard icon={Clock3} label="Đang xử lý" value={activeJobs.length} detail="Được phân công cho bạn" tone="amber" /><StatCard icon={CheckCircle2} label="Đã hoàn tất" value={completed} detail="Trong danh sách của bạn" tone="green" /></div>
    <div className="technician-overview-grid"><section className="workspace-panel"><PanelHeading title="Công việc cần xử lý" description="Các lệnh sửa chữa mới nhất được giao cho bạn." action={<Link className="workspace-text-link" to="/technician/jobs">Xem tất cả <ArrowRight size={15} /></Link>} />
      {error && <p className="role-feedback error" role="alert">{error}</p>}{loading && <div className="role-empty">Đang tải công việc…</div>}
      {!loading && !error && activeJobs.slice(0, 3).map((job) => <div className="job-preview" key={job.id}><div className="job-preview-top"><span className="job-code">{job.code}</span><StatusPill tone={REPAIR_STATUS_TONES[job.status] || 'gray'}>{REPAIR_STATUS_LABELS[job.status] || job.status}</StatusPill></div><strong>{job.booking?.service?.name || 'Sửa chữa'}</strong><p>{job.device_info} · Khách hàng: {job.booking?.customer_name || '—'}</p><div className="job-preview-foot"><span><CalendarDays size={14} />{formatDateTime(job.booking?.scheduled_at || job.received_at)}</span><Link to="/technician/jobs">Mở công việc <ArrowRight size={14} /></Link></div></div>)}
      {!loading && !error && !activeJobs.length && <div className="role-empty">Chưa có công việc đang mở được giao.</div>}
    </section><aside className="workspace-panel technician-day"><PanelHeading title="Tình hình công việc" description="Số liệu theo danh sách được phân công." /><div className="day-progress"><span>Đang xử lý</span><strong>{activeJobs.length} / {jobs.length}</strong><div><i style={{ width: `${jobs.length ? (completed / jobs.length) * 100 : 0}%` }} /></div><small>{completed} công việc đã hoàn tất</small></div>{jobs.slice(0, 3).map((job) => <div className="day-schedule" key={job.id}><span>{new Date(job.received_at).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span><div><strong>{job.code}</strong><small>{job.booking?.service?.name || job.device_info}</small></div></div>)}<Link className="workspace-text-link" to="/technician/jobs">Mở danh sách công việc <ArrowRight size={15} /></Link></aside></div>
    <p className="workspace-demo-note"><Wrench size={14} /> Dữ liệu công việc lấy từ Supabase.</p>
  </div>;
}
