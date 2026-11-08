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

const services = [
  {
    id: 'cleaning',
    name: 'Vệ sinh & bảo dưỡng',
    description: 'Làm sạch linh kiện, thay keo tản nhiệt, kiểm tra tổng thể.',
    price: 'Từ 150.000đ',
    Icon: Fan,
  },
  {
    id: 'repair',
    name: 'Kiểm tra & sửa chữa',
    description: 'Chẩn đoán lỗi nguồn, màn hình, bàn phím và phần cứng.',
    price: 'Theo chẩn đoán',
    Icon: Wrench,
  },
  {
    id: 'upgrade',
    name: 'Nâng cấp RAM & SSD',
    description: 'Tư vấn cấu hình, nâng cấp hiệu năng phù hợp với máy.',
    price: 'Từ 250.000đ',
    Icon: Cpu,
  },
  {
    id: 'software',
    name: 'Cài đặt phần mềm',
    description: 'Cài đặt hệ điều hành và phần mềm có bản quyền của bạn.',
    price: 'Từ 100.000đ',
    Icon: ShieldCheck,
  },
];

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
  return (
    <div className="container home-page">
      <div className="breadcrumbs">Trang chủ <ChevronRight size={13} /><span>Trung tâm dịch vụ</span></div>
      <section className="hero-grid">
        <aside className="service-menu">
          <h2><Wrench size={17} /> DỊCH VỤ LAPTOP</h2>
          {services.map(({ id, name, Icon }) => (
            <Link key={id} to={`/booking?service=${id}`}>
              <Icon size={18} /><span>{name}</span><ChevronRight size={14} />
            </Link>
          ))}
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
          {services.map(({ id, name, description, price, Icon }, index) => (
            <Link className="service-card" key={id} to={`/booking?service=${id}`}>
              <div className={`service-visual visual-${index}`}><Icon size={52} strokeWidth={1.3} /><span>0{index + 1}</span></div>
              <div className="service-card-body">
                <h3>{name}</h3><p>{description}</p>
                <div><strong>{price}</strong><span className="round-arrow"><ArrowRight size={17} /></span></div>
              </div>
            </Link>
          ))}
        </div>
        <p className="price-note">Chi phí tham khảo; báo giá cụ thể được ghi nhận sau khi kiểm tra thiết bị.</p>
      </section>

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
