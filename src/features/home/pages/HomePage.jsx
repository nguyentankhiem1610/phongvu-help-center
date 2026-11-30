import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Cpu,
  Fan,
  MapPin,
  NotebookPen,
  PackageCheck,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { requireSupabase } from '../../../services/supabase';

function serviceIcon(name) {
  if (/vệ sinh|bảo dưỡng/i.test(name)) return Fan;
  if (/nâng cấp|ram|ssd/i.test(name)) return Cpu;
  if (/phần mềm|cài đặt/i.test(name)) return ShieldCheck;
  return Wrench;
}

const benefits = [
  [CalendarDays, 'Đặt lịch trực tuyến', 'Chọn thời gian phù hợp'],
  [ClipboardCheck, 'Báo giá minh bạch', 'Hạng mục và chi phí rõ ràng'],
  [Clock3, 'Theo dõi chủ động', 'Cập nhật trong tài khoản'],
  [ShieldCheck, 'Chăm sóc tận tâm', 'Từ tiếp nhận đến bàn giao'],
];

const steps = [
  [CalendarDays, 'Đặt lịch hẹn', 'Chọn dịch vụ và khung giờ mang máy đến.'],
  [NotebookPen, 'Tiếp nhận & kiểm tra', 'Ghi nhận tình trạng, phân công kỹ thuật viên.'],
  [Wrench, 'Sửa chữa & cập nhật', 'Theo dõi tiến độ và xem báo giá chi tiết.'],
  [PackageCheck, 'Hoàn tất & bàn giao', 'Nhận lại thiết bị và xem lịch sử dịch vụ.'],
];

export default function HomePage() {
  const [services, setServices] = useState([]);
  const [laptops, setLaptops] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      requireSupabase().from('services').select('id, code, name, description, base_price').eq('is_active', true).order('name'),
      requireSupabase().from('popular_laptops').select('id, brand, model_name, image_url, image_source_url').eq('is_active', true).order('brand'),
    ]).then(([serviceResult, laptopResult]) => {
      if (!active) return;
      if (!serviceResult.error) setServices(serviceResult.data || []);
      if (!laptopResult.error) setLaptops(laptopResult.data || []);
    }).catch(() => { if (active) { setServices([]); setLaptops([]); } });
    return () => { active = false; };
  }, []);

  return (
    <div className="container home-page">
      <div className="breadcrumbs">Trang chủ <ChevronRight size={13} /><span>Trung tâm dịch vụ</span></div>
      <section className="hero-grid">
        <aside className="service-menu">
          <h2><Wrench size={17} /> DỊCH VỤ LAPTOP</h2>
          {services.map((service) => {
            const Icon = serviceIcon(service.name);
            return <Link key={service.id} to={`/booking?service=${encodeURIComponent(service.code)}`}>
              <Icon size={18} /><span>{service.name}</span><ChevronRight size={14} />
            </Link>;
          })}
          <div className="sidebar-help">
            <ShieldCheck size={28} />
            <strong>Thiết bị của bạn.<br />Sự tận tâm của chúng tôi.</strong>
            <p>Kiểm tra rõ ràng.<br />Báo giá minh bạch.</p>
            <Link to="/services">Khám phá dịch vụ <ArrowRight size={14} /></Link>
          </div>
        </aside>

        <div className="home-hero">
          <div className="hero-copy">
            <span className="eyebrow">PHONG VŨ HELP CENTER</span>
            <h1>Laptop khỏe.<br />Công việc <em>mượt mà.</em></h1>
            <p>Đặt lịch sửa chữa và bảo trì laptop.<br />Chủ động thời gian, an tâm theo dõi.</p>
            <Link to="/booking" className="home-button white">Đặt lịch ngay <ArrowRight size={17} /></Link>
            <div className="hero-small"><CheckCircle2 size={14} /> Đăng ký trước · Tiếp nhận thuận tiện</div>
          </div>
          <img className="hero-art" src="/laptop-care.svg" alt="Laptop được kiểm tra và bảo dưỡng" />
          <div className="hero-bottom"><span>01 <i>/ 01</i></span><span>DỊCH VỤ CHĂM SÓC LAPTOP</span><span className="hero-dots">● ━</span></div>
        </div>

        <aside className="hero-aside">
          <div className="quick-track">
            <Search size={27} />
            <h2>Máy của bạn<br />đang đến đâu?</h2>
            <p>Theo dõi từng bước xử lý<br />ngay trên tài khoản.</p>
            <Link to="/tracking">Tra cứu tiến độ <ArrowRight size={16} /></Link>
          </div>
          <div className="store-mini">
            <MapPin size={21} />
            <strong>Một điểm tiếp nhận</strong>
            <p>132E Cách Mạng Tháng Tám<br />TP. Hồ Chí Minh</p>
            <span><i /> 08:00 – 20:00 mỗi ngày</span>
          </div>
        </aside>
      </section>

      <section className="trust-strip" aria-label="Cam kết dịch vụ">
        {benefits.map(([Icon, title, detail]) => (
          <div key={title}><Icon /><span><strong>{title}</strong><small>{detail}</small></span></div>
        ))}
      </section>

      <section className="home-section">
        <div className="section-heading">
          <div><span className="overline">GIẢI PHÁP CHO THIẾT BỊ CỦA BẠN</span><h2>Bạn cần hỗ trợ điều gì?</h2></div>
          <Link to="/services">Tất cả dịch vụ <ArrowRight size={16} /></Link>
        </div>
        <div className="service-cards">
          {services.map((service, index) => {
            const Icon = serviceIcon(service.name);
            return <Link className="service-card" key={service.id} to={`/booking?service=${encodeURIComponent(service.code)}`}>
              <div className={`service-visual visual-${index % 4}`}><Icon size={52} strokeWidth={1.3} /><span>{String(index + 1).padStart(2, '0')}</span></div>
              <div className="service-card-body">
                <h3>{service.name}</h3><p>{service.description || 'Dịch vụ chăm sóc và sửa chữa thiết bị.'}</p>
                <div><strong>{Number(service.base_price) > 0 ? `Từ ${Number(service.base_price).toLocaleString('vi-VN')}đ` : 'Theo chẩn đoán'}</strong><span className="round-arrow"><ArrowRight size={17} /></span></div>
              </div>
            </Link>;
          })}
        </div>
        <p className="price-note">Chi phí tham khảo; báo giá cụ thể được ghi nhận sau khi kiểm tra thiết bị.</p>
      </section>

      {laptops.length > 0 && <section className="home-section laptop-catalog-section">
        <div className="section-heading"><div><span className="overline">THIẾT BỊ ĐƯỢC QUAN TÂM</span><h2>Một số dòng laptop phổ biến</h2></div><Link to="/booking">Đặt lịch kiểm tra <ArrowRight size={16} /></Link></div>
        <div className="home-product-grid">{laptops.map((laptop) => <article className="home-product-card" key={laptop.id}><img src={laptop.image_url || '/laptop-care.svg'} alt={`${laptop.brand} ${laptop.model_name}`} loading="lazy" onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/laptop-care.svg'; }} /><div><span>{laptop.brand}</span><h3>{laptop.model_name}</h3>{laptop.image_source_url && <a className="image-credit" href={laptop.image_source_url} target="_blank" rel="noreferrer">Nguồn ảnh</a>}</div></article>)}</div>
      </section>}

      <section className="process-section">
        <div className="section-heading"><div><span className="overline">ĐƠN GIẢN TỪ BƯỚC ĐẦU TIÊN</span><h2>4 bước, an tâm trọn hành trình</h2></div><span className="soft-text">Chủ động theo dõi trên một tài khoản</span></div>
        <div className="process-grid">
          {steps.map(([Icon, title, description], index) => (
            <div className="process" key={title}><span className="process-no">0{index + 1}</span><Icon size={26} /><h3>{title}</h3><p>{description}</p></div>
          ))}
        </div>
      </section>

      <section className="bottom-cta">
        <div><span>LAPTOP CẦN CHĂM SÓC?</span><h2>Để Phong Vũ đồng hành cùng bạn.</h2><p>Bắt đầu bằng một lịch hẹn phù hợp với thời gian của bạn.</p></div>
        <Link className="home-button" to="/booking">Đặt lịch sửa chữa <ArrowRight size={17} /></Link>
      </section>
    </div>
  );
}
