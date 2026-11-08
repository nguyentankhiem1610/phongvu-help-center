import { useMemo, useState } from 'react';
import { ArrowRight, Check, Cpu, Fan, ShieldCheck, Wrench } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';

const services = [
  { id: 'cleaning', name: 'Vệ sinh & bảo dưỡng', description: 'Làm sạch bụi, thay keo tản nhiệt và kiểm tra tổng thể để máy vận hành mát, ổn định hơn.', price: '150.000đ', duration: '60–90 phút', Icon: Fan, features: ['Vệ sinh quạt và khe tản nhiệt', 'Kiểm tra nhiệt độ, hiệu năng', 'Tư vấn tình trạng thiết bị'] },
  { id: 'repair', name: 'Kiểm tra & sửa chữa', description: 'Kiểm tra lỗi nguồn, màn hình, bàn phím và linh kiện; xác nhận phương án trước khi sửa.', price: 'Theo chẩn đoán', duration: 'Tùy tình trạng máy', Icon: Wrench, features: ['Tiếp nhận và kiểm tra lỗi', 'Báo giá trước khi thực hiện', 'Cập nhật tình trạng xử lý'] },
  { id: 'upgrade', name: 'Nâng cấp RAM & SSD', description: 'Tư vấn cấu hình tương thích để cải thiện tốc độ khởi động và khả năng đa nhiệm.', price: 'Từ 250.000đ', duration: '30–60 phút', Icon: Cpu, features: ['Kiểm tra khả năng nâng cấp', 'Tư vấn linh kiện phù hợp', 'Hỗ trợ cài đặt và kiểm tra'] },
  { id: 'software', name: 'Cài đặt phần mềm', description: 'Cài đặt hệ điều hành, driver và phần mềm theo nhu cầu sử dụng của bạn.', price: 'Từ 100.000đ', duration: 'Tùy yêu cầu', Icon: ShieldCheck, features: ['Cài đặt phần mềm cần thiết', 'Cập nhật driver', 'Kiểm tra sau khi cài đặt'] },
];

export default function ServicesPage() {
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const filtered = useMemo(() => services.filter((service) => `${service.name} ${service.description}`.toLowerCase().includes(query.toLowerCase())), [query]);

  return <div className="container page-space service-catalog-page">
    <div className="breadcrumbs">Trang chủ <span>›</span> Dịch vụ sửa chữa</div>
    <header className="catalog-hero"><div><span className="workspace-eyebrow">PHONG VŨ HELP CENTER</span><h1>Dịch vụ chăm sóc laptop</h1><p>Chọn dịch vụ phù hợp. Đội ngũ tiếp nhận sẽ kiểm tra và trao đổi phương án với bạn.</p></div><div className="catalog-hero-mark"><Wrench size={38} /></div></header>
    <div className="catalog-toolbar"><div><h2>Danh mục dịch vụ</h2><p>{filtered.length} dịch vụ đang hiển thị</p></div><label className="catalog-search"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm dịch vụ..." aria-label="Tìm dịch vụ" /><span>⌕</span></label></div>
    <div className="catalog-grid">{filtered.map(({ id, name, description, price, duration, Icon, features }, index) => <article className="catalog-card" key={id}>
      <div className={`catalog-card-art visual-${index % 4}`}><Icon size={32} /><span>0{index + 1}</span></div>
      <div className="catalog-card-content"><div className="catalog-card-title"><div><h3>{name}</h3><p>{description}</p></div><span className="catalog-price">{price}</span></div>
        <ul>{features.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}</ul>
        <div className="catalog-card-footer"><span>◷ {duration}</span><Link to={`/booking?service=${id}`}>Đặt lịch <ArrowRight size={15} /></Link></div>
      </div>
    </article>)}</div>
    {!filtered.length && <div className="catalog-no-results"><h3>Chưa tìm thấy dịch vụ phù hợp</h3><p>Thử từ khóa khác hoặc xem toàn bộ dịch vụ.</p><button onClick={() => setQuery('')}>Xóa tìm kiếm</button></div>}
    <div className="catalog-note"><ShieldCheck size={19} /><span><strong>Báo giá minh bạch</strong><small>Chi phí hiển thị mang tính tham khảo. Mọi hạng mục sẽ được trao đổi trước khi thực hiện.</small></span></div>
  </div>;
}
