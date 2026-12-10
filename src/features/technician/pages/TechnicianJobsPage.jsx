import { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarDays, ClipboardList, Search, Wrench } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';
import QuoteEditor from '../../../components/business/QuoteEditor';
import QuoteTable from '../../../components/business/QuoteTable';
import { useAuth } from '../../../hooks/useAuth';
import { requireSupabase } from '../../../services/supabase';
import { formatDateTime } from '../../../utils/formatDate';
import { REPAIR_STATUS_LABELS, REPAIR_STATUS_TONES } from '../../../utils/bookingPresentation';
import { canSaveRepairQuote, REPAIR_PROGRESS_ACTIONS } from '../../../utils/repairWorkflow';

export default function TechnicianJobsPage() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [quoteCatalog, setQuoteCatalog] = useState([]);
  const [quoteCatalogError, setQuoteCatalogError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [selectedJobId, setSelectedJobId] = useState('');
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadJobs = useCallback(async () => {
    const { data, error: queryError } = await requireSupabase().from('repair_orders')
      .select('id, code, device_info, status, total_amount, pickup_scheduled_at, quote_approval_note, received_at, booking:bookings(code, customer_name, scheduled_at, service:services(name)), details:repair_order_details(id, component_id, item_name, quantity, unit_price, line_total, warranty_months, note)')
      .eq('technician_id', user.id)
      .order('received_at', { ascending: false });
    if (queryError) throw queryError;
    setJobs(data || []);
    return data || [];
  }, [user.id]);

  useEffect(() => {
    let active = true;
    loadJobs()
      .catch((queryError) => { if (active) setError(queryError.message || 'Không tải được công việc.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [loadJobs]);

  useEffect(() => {
    let active = true;
    Promise.all([
      requireSupabase().from('services').select('id, name, base_price').eq('is_active', true).order('name'),
      requireSupabase().from('components').select('id, name, category, unit_price, warranty_months, stock_quantity').eq('is_active', true).gt('stock_quantity', 0).order('category').order('name'),
    ]).then(([serviceResult, componentResult]) => {
      if (!active) return;
      if (serviceResult.error) throw serviceResult.error;
      if (componentResult.error) throw componentResult.error;
      setQuoteCatalog([
        ...(serviceResult.data || []).map((service) => ({
          catalog_id: `service-${service.id}`,
          category: 'Dịch vụ',
          name: service.name,
          price: Number(service.base_price) || 0,
          warranty_months: 0,
        })),
        ...(componentResult.data || []).map((component) => ({
          catalog_id: `component-${component.id}`,
          component_id: component.id,
          category: component.category,
          name: component.name,
          price: Number(component.unit_price) || 0,
          warranty_months: component.warranty_months || 0,
        })),
      ]);
      setQuoteCatalogError('');
    }).catch((catalogError) => {
      if (active) setQuoteCatalogError(catalogError.message || 'Không tải được danh mục giá. Bạn vẫn có thể nhập hạng mục thủ công.');
    });
    return () => { active = false; };
  }, []);

  const rows = useMemo(() => jobs.filter((job) => {
    const booking = job.booking || {};
    const text = `${job.code} ${job.device_info} ${booking.customer_name || ''} ${booking.code || ''}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (filter === 'all' || job.status === filter);
  }), [jobs, query, filter]);
  const selectedJob = jobs.find((job) => job.id === selectedJobId);
  const countByStatus = (status) => jobs.filter((job) => job.status === status).length;

  const refreshAfterAction = async (successMessage) => {
    setMessage(successMessage);
    setError('');
    await loadJobs();
  };

  const updateProgress = async (job, nextStatus) => {
    setPending(true);
    setError('');
    setMessage('');
    try {
      const { error: updateError } = await requireSupabase().rpc('technician_update_repair_status', {
        p_repair_order_id: job.id,
        p_new_status: nextStatus,
      });
      if (updateError) throw updateError;
      await refreshAfterAction(`${job.code} đã chuyển sang “${REPAIR_STATUS_LABELS[nextStatus]}”.`);
    } catch (updateError) {
      setError(updateError.message || 'Không thể cập nhật tiến độ sửa chữa.');
    } finally {
      setPending(false);
    }
  };

  const saveQuote = async ({ items }) => {
    if (!selectedJob) return;
    setPending(true);
    setError('');
    setMessage('');
    try {
      const quoteItems = items.map((item) => ({
        item_name: item.name.trim(),
        quantity: Number(item.quantity),
        unit_price: Number(item.price),
        ...(item.component_id ? { component_id: Number(item.component_id) } : {}),
        warranty_months: Number(item.warranty_months) || 0,
        note: null,
      }));
      const { error: quoteError } = await requireSupabase().rpc('technician_save_repair_quote', {
        p_repair_order_id: selectedJob.id,
        p_items: quoteItems,
      });
      if (quoteError) throw quoteError;
      await refreshAfterAction(`Đã lưu báo giá ${selectedJob.code} và gửi khách hàng duyệt.`);
    } catch (quoteError) {
      setError(quoteError.message || 'Không thể lưu báo giá.');
    } finally {
      setPending(false);
    }
  };

  return <div className="workspace-page"><PageHeading eyebrow="KHÔNG GIAN KỸ THUẬT VIÊN" title="Công việc được giao" description="Cập nhật tiến độ sửa chữa và gửi báo giá cho khách hàng duyệt." />
    <div className="job-summary"><div><span>Chờ tiếp nhận</span><strong>{countByStatus('received')}</strong></div><div><span>Đang kiểm tra</span><strong>{countByStatus('diagnosing')}</strong></div><div><span>Chờ báo giá</span><strong>{countByStatus('pending_approval')}</strong></div><div><span>Hoàn tất</span><strong>{countByStatus('completed') + countByStatus('delivered')}</strong></div></div>
    <section className="workspace-panel">{error && <p className="role-feedback error" role="alert">{error}</p>}{message && <p className="role-feedback success" role="status">{message}</p>}<div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm mã, khách hàng hoặc thiết bị" /></label><label className="toolbar-select"><ClipboardList size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">Tất cả công việc</option>{Object.entries(REPAIR_STATUS_LABELS).map(([status, label]) => <option key={status} value={status}>{label}</option>)}</select></label></div>
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Mã sửa chữa</th><th>Dịch vụ & thiết bị</th><th>Khách hàng</th><th>Lịch tiếp nhận</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{rows.map((job) => <tr key={job.id}><td><strong className="table-code">{job.code}</strong><small>{job.booking?.code || 'Không có lịch hẹn'}</small></td><td><strong>{job.booking?.service?.name || 'Sửa chữa'}</strong><small>{job.device_info}</small></td><td>{job.booking?.customer_name || 'Khách hàng'}</td><td><span className="table-date"><CalendarDays size={14} />{formatDateTime(job.booking?.scheduled_at || job.received_at)}</span></td><td><StatusPill tone={REPAIR_STATUS_TONES[job.status] || 'gray'}>{REPAIR_STATUS_LABELS[job.status] || job.status}</StatusPill></td><td><button className="button secondary job-open-button" onClick={() => { setSelectedJobId(job.id); setError(''); setMessage(''); }}>Chi tiết & cập nhật</button></td></tr>)}</tbody></table>{loading && <div className="table-no-results">Đang tải công việc từ Supabase…</div>}{!loading && !error && !rows.length && <div className="table-no-results">Chưa có công việc được giao cho bạn.</div>}</div><div className="table-footer">Hiển thị {rows.length} trên {jobs.length} công việc</div>
      {selectedJob && <section className="technician-job-detail"><div className="technician-job-detail-head"><div><span className="workspace-eyebrow">CHI TIẾT CÔNG VIỆC</span><h2>{selectedJob.code} · {selectedJob.device_info}</h2><p>{selectedJob.booking?.customer_name || 'Khách hàng'} · {selectedJob.booking?.service?.name || 'Dịch vụ sửa chữa'}</p></div><StatusPill tone={REPAIR_STATUS_TONES[selectedJob.status] || 'gray'}>{REPAIR_STATUS_LABELS[selectedJob.status] || selectedJob.status}</StatusPill></div>
        {REPAIR_PROGRESS_ACTIONS[selectedJob.status] && <button className="home-button technician-progress-button" onClick={() => void updateProgress(selectedJob, REPAIR_PROGRESS_ACTIONS[selectedJob.status].nextStatus)} disabled={pending}><Wrench size={16} />{pending ? 'Đang lưu…' : REPAIR_PROGRESS_ACTIONS[selectedJob.status].label}</button>}
        {canSaveRepairQuote(selectedJob.status) && <>{quoteCatalogError && <p className="quote-status-note">{quoteCatalogError}</p>}<QuoteEditor key={selectedJob.id} initialItems={selectedJob.details?.map((item) => ({ id: item.id, component_id: item.component_id, name: item.item_name, quantity: item.quantity, price: item.unit_price, warranty_months: item.warranty_months })) || []} catalogItems={quoteCatalog} onSave={saveQuote} saving={pending} /></>}
        {selectedJob.status === 'pending_approval' && <><p className="quote-status-note">Đang chờ khách hàng duyệt báo giá. Khi được duyệt, trạng thái sẽ chuyển sang đang sửa chữa.</p>{selectedJob.details?.length > 0 && <QuoteTable quotes={selectedJob.details} />}</>}
        {selectedJob.status === 'rejected' && <p className="quote-status-note rejected">Khách hàng đã từ chối sửa chữa{selectedJob.pickup_scheduled_at ? ` và hẹn lấy lại máy lúc ${formatDateTime(selectedJob.pickup_scheduled_at)}` : ''}.{selectedJob.quote_approval_note ? ` Lý do: ${selectedJob.quote_approval_note}` : ''}</p>}
        {!['diagnosing', 'pending_approval'].includes(selectedJob.status) && selectedJob.details?.length > 0 && <QuoteTable quotes={selectedJob.details} />}
        {selectedJob.status === 'delivered' && <p className="quote-status-note">Thiết bị đã được bàn giao và công việc đã hoàn tất.</p>}
      </section>}
    </section>
  </div>;
}
