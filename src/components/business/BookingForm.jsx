import { useState } from 'react';
import { CalendarDays, ShieldCheck } from 'lucide-react';

export default function BookingForm({ onSubmit }) {
  const [form, setForm] = useState({ name: '', phone: '', email: '', service: '', device: '', date: '', note: '' });
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => { event.preventDefault(); onSubmit?.(form); };
  return <form className="booking-form-card" onSubmit={submit}>
    <div className="booking-step-title"><span>01</span><div><h2>Thông tin liên hệ</h2><p>Để chúng tôi xác nhận lịch hẹn với bạn.</p></div></div>
    <div className="form-grid"><label>Họ và tên <em>*</em><input name="name" value={form.name} onChange={update} required /></label><label>Số điện thoại <em>*</em><input name="phone" type="tel" value={form.phone} onChange={update} required /></label><label>Email<input name="email" type="email" value={form.email} onChange={update} /></label><label>Thiết bị <em>*</em><input name="device" value={form.device} onChange={update} required /></label><label className="form-span-2">Dịch vụ cần hỗ trợ <em>*</em><select name="service" value={form.service} onChange={update} required><option value="">Chọn dịch vụ</option><option>Vệ sinh & bảo dưỡng</option><option>Kiểm tra & sửa chữa</option><option>Nâng cấp RAM & SSD</option><option>Cài đặt phần mềm</option></select></label><label>Ngày hẹn <em>*</em><input name="date" type="date" min={new Date().toISOString().slice(0, 10)} value={form.date} onChange={update} required /></label><label className="form-span-2">Mô tả tình trạng<textarea name="note" rows="3" value={form.note} onChange={update} placeholder="Mô tả ngắn tình trạng thiết bị" /></label></div>
    <div className="booking-form-note"><ShieldCheck size={18} /> Báo giá sẽ được trao đổi trước khi thực hiện dịch vụ.</div><button className="home-button booking-submit" type="submit">Gửi yêu cầu <CalendarDays size={17} /></button>
  </form>;
}
