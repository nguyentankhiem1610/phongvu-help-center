import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BatteryCharging, Check, Cpu, Fan, Keyboard, Monitor, ShieldCheck, Wrench } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { requireSupabase } from '../../../services/supabase';

function serviceIcon(name) {
  if (/vệ sinh|bảo dưỡng/i.test(name)) return Fan;
  if (/nâng cấp|ram|ssd/i.test(name)) return Cpu;
  if (/phần mềm|cài đặt/i.test(name)) return ShieldCheck;
  if (/pin/i.test(name)) return BatteryCharging;
  if (/màn hình/i.test(name)) return Monitor;
  if (/bàn phím|touchpad/i.test(name)) return Keyboard;
  return Wrench;
}

export default function ServicesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const updateQuery = (nextValue) => {
    const nextParams = new URLSearchParams(searchParams);
    if (nextValue) nextParams.set('q', nextValue);
    else nextParams.delete('q');
    setSearchParams(nextParams, { replace: true });
  };

  useEffect(() => {
    let active = true;
    requireSupabase().from('services').select('id, code, name, description, base_price').eq('is_active', true).order('name')
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) throw queryError;
        setServices(data || []);
      })
      .catch((queryError) => { if (active) setError(queryError.message || 'Không tải được danh mục dịch vụ.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    return services.filter((service) => `${service.name} ${service.description || ''}`.toLowerCase().includes(keyword));
  }, [services, query]);

  return <div className="container page-space service-catalog-page">
    <div className="breadcrumbs">Trang chủ <span>›</span> Dịch vụ sửa chữa</div>
    <header className="catalog-hero"><div><span className="workspace-eyebrow">PHONG VŨ HELP CENTER</span><h1>Dịch vụ chăm sóc laptop</h1><p>Danh mục dịch vụ hiện hoạt được tải từ Supabase.</p></div><div className="catalog-hero-mark"><Wrench size={38} /></div></header>
    <div className="catalog-toolbar"><div><h2>Danh mục dịch vụ</h2><p>{loading ? 'Đang tải…' : `${filtered.length} dịch vụ đang hiển thị`}</p></div><label className="catalog-search"><input value={query} onChange={(event) => updateQuery(event.target.value)} placeholder="Tìm dịch vụ..." aria-label="Tìm dịch vụ" /><span>⌕</span></label></div>
    {error && <p className="role-feedback error" role="alert">{error}</p>}
    <div className="catalog-grid">{filtered.map((service, index) => { const Icon = serviceIcon(service.name); return <article className="catalog-card" key={service.id}>
      <div className={`catalog-card-art visual-${index % 4}`}><Icon size={32} /><span>{String(index + 1).padStart(2, '0')}</span></div>
      <div className="catalog-card-content"><div className="catalog-card-title"><div><h3>{service.name}</h3><p>{service.description || 'Dịch vụ sửa chữa và chăm sóc thiết bị.'}</p></div><span className="catalog-price">{Number(service.base_price) > 0 ? `Từ ${Number(service.base_price).toLocaleString('vi-VN')}đ` : 'Theo chẩn đoán'}</span></div>
        <ul><li><Check size={15} />Thông tin và chi phí tham khảo</li><li><Check size={15} />Xác nhận trước khi thực hiện</li></ul>
        <div className="catalog-card-footer"><span>Chi tiết theo tình trạng máy</span><Link to={`/booking?service=${encodeURIComponent(service.code)}`}>Đặt lịch <ArrowRight size={15} /></Link></div>
      </div>
    </article>; })}</div>
    {!loading && !error && !filtered.length && <div className="catalog-no-results"><h3>Chưa có dịch vụ phù hợp</h3><p>Thử từ khóa khác hoặc thêm dịch vụ trong Supabase.</p><button onClick={() => updateQuery('')}>Xóa tìm kiếm</button></div>}
    <div className="catalog-note"><ShieldCheck size={19} /><span><strong>Báo giá minh bạch</strong><small>Chi phí hiển thị lấy từ danh mục Supabase. Mọi hạng mục sẽ được xác nhận trước khi thực hiện.</small></span></div>
  </div>;
}
