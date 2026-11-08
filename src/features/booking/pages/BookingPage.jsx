import { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Clock3, MapPin, ShieldCheck, Wrench } from 'lucide-react';

const options = [
  ['cleaning', 'Vệ sinh & bảo dưỡng'],
  ['repair', 'Kiểm tra & sửa chữa'],
  ['upgrade', 'Nâng cấp RAM & SSD'],
  ['software', 'Cài đặt phần mềm'],
];

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const [submitted, setSubmitted] = useState(false);
  const [bookingCode, setBookingCode] = useState('');
  const [form, setForm] = useState({ name: '', phone: '', email: '', service: searchParams.get('service') || '', device: '', date: '', time: '', note: '' });
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    const code = `PV-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    setBookingCode(code);
    setSubmitted(true);
  };

  if (submitted) return <div className="container page-space"><div className="booking-success"><CheckCircle2 size={54} /><span className="workspace-eyebrow">ĐÃ GHI NHẬN THÔNG TIN</span><h1>Cảm ơn bạn đã đặt lịch</h1><p>Yêu cầu hẹn của bạn đã được tạo trong bản xem trước giao diện.</p><div className="booking-success-code"><small>MÃ LỊCH HẸN</small><strong>{bookingCode}</strong></div><div className="booking-success-actions"><Link className="home-button" to="/tracking">Tra cứu tiến độ</Link><Link className="button secondary" to="/">Về trang chủ</Link></div><button className="text-button" onClick={() => setSubmitted(false)}>Tạo lịch hẹn khác</button></div></div>;

  return <div className="container page-space booking-page">
    <div className="breadcrumbs">Trang chủ <span>›</span> <Link to="/services">Dịch vụ</Link> <span>›</span> Đặt lịch hẹn</div>
    <header className="page-heading"><span className="workspace-eyebrow">CHỦ ĐỘNG THỜI GIAN CỦA BẠN</span><h1>Đặt lịch sửa chữa</h1><p>Để lại thông tin, chúng tôi sẽ xác nhận lịch hẹn và tiếp nhận thiết bị.</p></header>
    <div className="booking-layout">
      <form className="booking-form-card" onSubmit={submit}>
        <div className="booking-step-title"><span>01</span><div><h2>Thông tin liên hệ</h2><p>Nhập thông tin để chúng tôi liên lạc xác nhận.</p></div></div>
        <div className="form-grid"><label>Họ và tên <em>*</em><input name="name" value={form.name} onChange={update} placeholder="Tên của bạn" required /></label><label>Số điện thoại <em>*</em><input name="phone" type="tel" value={form.phone} onChange={update} placeholder="09xx xxx xxx" required /></label><label>Email <span>(không bắt buộc)</span><input name="email" type="email" value={form.email} onChange={update} placeholder="ban@email.com" /></label><label>Thiết bị <em>*</em><input name="device" value={form.device} onChange={update} placeholder="Ví dụ: Laptop ASUS Vivobook" required /></label></div>
        <div className="booking-step-title"><span>02</span><div><h2>Chọn dịch vụ và thời gian</h2><p>Chọn khung giờ bạn muốn mang thiết bị đến.</p></div></div>
        <div className="form-grid"><label className="form-span-2">Dịch vụ cần hỗ trợ <em>*</em><select name="service" value={form.service} onChange={update} required><option value="">Chọn dịch vụ</option>{options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label>Ngày hẹn <em>*</em><input type="date" name="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={update} required /></label><label>Khung giờ <em>*</em><select name="time" value={form.time} onChange={update} required><option value="">Chọn khung giờ</option>{['08:00 – 10:00', '10:00 – 12:00', '13:00 – 15:00', '15:00 – 17:00', '17:00 – 20:00'].map((time) => <option key={time}>{time}</option>)}</select></label><label className="form-span-2">Mô tả tình trạng <span>(không bắt buộc)</span><textarea name="note" value={form.note} onChange={update} placeholder="Mô tả nhanh tình trạng hoặc yêu cầu của bạn..." rows="4" /></label></div>
        <div className="booking-form-note"><ShieldCheck size={18} /><span>Chúng tôi sẽ xác nhận lịch và trao đổi chi phí trước khi thực hiện dịch vụ.</span></div>
        <button className="home-button booking-submit" type="submit">Gửi yêu cầu đặt lịch <CalendarDays size={17} /></button>
      </form>
      <aside className="booking-side"><section className="booking-side-card"><div className="booking-side-icon"><MapPin size={20} /></div><span className="workspace-eyebrow">ĐIỂM TIẾP NHẬN</span><h2>Phong Vũ Help Center</h2><p>132E Cách Mạng Tháng Tám<br />Quận 3, TP. Hồ Chí Minh</p><div className="booking-side-meta"><Clock3 size={16} />08:00 – 20:00 mỗi ngày</div></section><section className="booking-side-card booking-benefits"><h3><Wrench size={18} /> Quy trình tiếp nhận</h3><ul><li>Ghi nhận thông tin thiết bị</li><li>Kiểm tra và trao đổi phương án</li><li>Xác nhận chi phí trước khi sửa</li></ul></section><div className="booking-help"><strong>Cần tư vấn trước?</strong><p>Gửi yêu cầu đặt lịch, đội ngũ sẽ liên hệ xác nhận với bạn.</p><Link to="/services">Xem danh sách dịch vụ →</Link></div></aside>
    </div>
  </div>;
}
