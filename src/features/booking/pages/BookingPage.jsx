import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CalendarDays, CheckCircle2, Clock3, MapPin, ShieldCheck, Wrench } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { requireSupabase } from '../../../services/supabase';
import { bookingService } from '../services/bookingService';
import { CONTACT_PHONE_PATTERN, isTimeSlotPast, isValidContactPhone } from '../../../utils/validators';

const times = ['08:00', '10:00', '13:00', '15:00', '17:00'];

function localDateTime(date, time) {
  return new Date(`${date}T${time}:00`).toISOString();
}

function formatBookingErrorMessage(submitError) {
  const rawMessage = submitError?.message || '';
  if (/bookings_phone_number_check|phone_number/i.test(rawMessage)) {
    return 'Số điện thoại không đúng định dạng. Vui lòng nhập 8–15 chữ số (ví dụ: 0901234567).';
  }
  if (/scheduled_at|tương lai|quá khứ/i.test(rawMessage)) {
    return 'Khung giờ hẹn đã qua. Vui lòng chọn ngày hoặc khung giờ trong tương lai.';
  }
  return rawMessage || 'Không thể lưu lịch hẹn lên Supabase.';
}

export default function BookingPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [initialNow] = useState(() => new Date());
  const [services, setServices] = useState([]);
  const [form, setForm] = useState({ name: '', phone: '', email: '', service: searchParams.get('service') || '', device: '', date: '', time: '', note: '' });
  const [phoneError, setPhoneError] = useState('');
  const [bookingCode, setBookingCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      requireSupabase().from('services').select('id, code, name, base_price').eq('is_active', true).order('name'),
      user ? requireSupabase().from('users').select('full_name, email, phone_number').eq('id', user.id).maybeSingle() : Promise.resolve({ data: null, error: null }),
    ]).then(([serviceResult, profileResult]) => {
      if (!active) return;
      if (serviceResult.error) throw serviceResult.error;
      if (profileResult.error) throw profileResult.error;
      const serviceRows = serviceResult.data || [];
      setServices(serviceRows);
      setForm((current) => ({
        ...current,
        service: serviceRows.find((service) => service.code === current.service)?.id.toString() || current.service,
        ...(profileResult.data ? { name: profileResult.data.full_name || '', email: profileResult.data.email || '', phone: profileResult.data.phone_number || '' } : {}),
      }));
      setError('');
    }).catch((loadError) => { if (active) setError(loadError.message || 'Không tải được danh sách dịch vụ.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);

  const update = (event) => {
    const { name, value } = event.target;
    if (name === 'phone') {
      if (!value.trim() || isValidContactPhone(value)) setPhoneError('');
    }
    setForm((current) => {
      const next = { ...current, [name]: value };
      if (name === 'date' && current.time && isTimeSlotPast(value, current.time)) {
        next.time = '';
      }
      return next;
    });
  };

  const validatePhoneField = () => {
    if (!form.phone.trim()) {
      setPhoneError('Vui lòng nhập số điện thoại liên hệ.');
      return false;
    }
    if (!isValidContactPhone(form.phone)) {
      setPhoneError('Số điện thoại không hợp lệ. Vui lòng nhập 8–15 chữ số (ví dụ: 0901234567 hoặc +84901234567).');
      return false;
    }
    setPhoneError('');
    return true;
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (!user) { setError('Vui lòng đăng nhập tài khoản khách hàng trước khi đặt lịch.'); return; }
    if (!validatePhoneField()) {
      setError('Vui lòng kiểm tra lại số điện thoại liên hệ.');
      return;
    }
    const selectedService = services.find((service) => String(service.id) === form.service || service.code === form.service);
    if (!selectedService) { setError('Vui lòng chọn dịch vụ đang hoạt động.'); return; }
    if (!form.date || !form.time || isTimeSlotPast(form.date, form.time)) {
      setError('Khung giờ hẹn đã qua. Vui lòng chọn ngày hoặc khung giờ khác trong tương lai.');
      return;
    }
    setSubmitting(true);
    try {
      const booking = await bookingService.createBooking({
        customer_id: user.id,
        customer_name: form.name.trim(),
        email: form.email.trim() || null,
        phone_number: form.phone.trim(),
        service_id: selectedService.id,
        device_model: form.device.trim(),
        issue_description: form.note.trim() || null,
        scheduled_at: localDateTime(form.date, form.time),
        service_location: 'store',
      });
      setBookingCode(booking.code);
    } catch (submitError) {
      setError(formatBookingErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (bookingCode) return <div className="container page-space"><div className="booking-success"><CheckCircle2 size={54} /><span className="workspace-eyebrow">ĐÃ LƯU TRÊN SUPABASE</span><h1>Đã nhận yêu cầu đặt lịch</h1><p>Lịch hẹn đã được lưu vào tài khoản của bạn.</p><div className="booking-success-code"><small>MÃ LỊCH HẸN</small><strong>{bookingCode}</strong></div><div className="booking-success-actions"><Link className="home-button" to={`/tracking?code=${bookingCode}`}>Tra cứu tiến độ</Link><Link className="button secondary" to="/customer/bookings">Lịch hẹn của tôi</Link></div></div></div>;

  const minimumDate = `${initialNow.getFullYear()}-${String(initialNow.getMonth() + 1).padStart(2, '0')}-${String(initialNow.getDate()).padStart(2, '0')}`;
  const allTodaySlotsPast = form.date === minimumDate && times.every((slot) => isTimeSlotPast(form.date, slot, initialNow));

  return <div className="container page-space booking-page">
    <div className="breadcrumbs">Trang chủ <span>›</span> <Link to="/services">Dịch vụ</Link> <span>›</span> Đặt lịch hẹn</div>
    <header className="page-heading"><span className="workspace-eyebrow">CHỦ ĐỘNG THỜI GIAN CỦA BẠN</span><h1>Đặt lịch sửa chữa</h1><p>Yêu cầu sẽ được lưu vào Supabase và gắn với tài khoản đang đăng nhập.</p></header>
    <div className="booking-layout">
      <form className="booking-form-card" onSubmit={submit}>
        <div className="booking-step-title"><span>01</span><div><h2>Thông tin liên hệ</h2><p>Nhập thông tin để đội ngũ liên lạc xác nhận.</p></div></div>
        <div className="form-grid">
          <label>Họ và tên <em>*</em><input name="name" value={form.name} onChange={update} placeholder="Tên của bạn" autoComplete="name" required /></label>
          <label>Số điện thoại <em>*</em>
            <input
              name="phone"
              type="tel"
              value={form.phone}
              onChange={update}
              onBlur={validatePhoneField}
              placeholder="0901234567"
              autoComplete="tel"
              pattern={CONTACT_PHONE_PATTERN}
              title="Nhập số điện thoại hợp lệ (8–15 chữ số, ví dụ 0901234567 hoặc +84901234567)"
              aria-invalid={Boolean(phoneError)}
              required
            />
            {phoneError && <small className="field-error" role="alert">{phoneError}</small>}
          </label>
          <label>Email <span>(không bắt buộc)</span><input name="email" type="email" value={form.email} onChange={update} placeholder="ban@gmail.com" autoComplete="email" /></label>
          <label>Thiết bị <em>*</em><input name="device" value={form.device} onChange={update} placeholder="Ví dụ: Laptop ASUS Vivobook" required /></label>
        </div>
        <div className="booking-step-title"><span>02</span><div><h2>Chọn dịch vụ và thời gian</h2><p>Dịch vụ được tải từ danh mục Supabase.</p></div></div>
        <div className="form-grid">
          <label className="form-span-2">Dịch vụ cần hỗ trợ <em>*</em><select name="service" value={form.service} onChange={update} required disabled={loading}><option value="">{loading ? 'Đang tải dịch vụ…' : 'Chọn dịch vụ'}</option>{services.map((service) => <option key={service.id} value={service.id}>{service.name} · {Number(service.base_price).toLocaleString('vi-VN')}đ</option>)}</select></label>
          <label>Ngày hẹn <em>*</em><input type="date" name="date" min={minimumDate} value={form.date} onChange={update} required /></label>
          <label>Khung giờ <em>*</em>
            <select name="time" value={form.time} onChange={update} required>
              <option value="">{allTodaySlotsPast ? 'Hôm nay đã hết khung giờ' : 'Chọn khung giờ'}</option>
              {times.map((time) => {
                const past = isTimeSlotPast(form.date, time, initialNow);
                const endHour = String(Number(time.slice(0, 2)) + 2).padStart(2, '0');
                return (
                  <option key={time} value={time} disabled={past}>
                    {time} – {endHour}:00{past ? ' (Đã qua)' : ''}
                  </option>
                );
              })}
            </select>
            {allTodaySlotsPast && <small className="field-error" role="status">Các khung giờ hôm nay đã qua, vui lòng chọn ngày từ ngày mai.</small>}
          </label>
          <label className="form-span-2">Mô tả tình trạng <span>(không bắt buộc)</span><textarea name="note" value={form.note} onChange={update} placeholder="Mô tả nhanh tình trạng hoặc yêu cầu của bạn..." rows="4" /></label>
        </div>
        {!user && <p className="auth-feedback" role="status">Cần đăng nhập để tạo lịch hẹn. <Link to="/login">Đăng nhập</Link></p>}
        {error && <p className="auth-feedback" role="alert">{error}</p>}
        <div className="booking-form-note"><ShieldCheck size={18} /><span>Thông tin lịch hẹn được lưu bảo mật trong Supabase.</span></div>
        <button className="home-button booking-submit" type="submit" disabled={submitting || loading || !services.length}>{submitting ? 'Đang lưu…' : 'Gửi yêu cầu đặt lịch'} {!submitting && <CalendarDays size={17} />}</button>
      </form>
      <aside className="booking-side"><section className="booking-side-card"><div className="booking-side-icon"><MapPin size={20} /></div><span className="workspace-eyebrow">ĐIỂM TIẾP NHẬN</span><h2>Phong Vũ Help Center</h2><p>132E Cách Mạng Tháng Tám<br />Quận 3, TP. Hồ Chí Minh</p><div className="booking-side-meta"><Clock3 size={16} />08:00 – 20:00 mỗi ngày</div></section><section className="booking-side-card booking-benefits"><h3><Wrench size={18} /> Quy trình tiếp nhận</h3><ul><li>Ghi nhận thông tin thiết bị</li><li>Kiểm tra và trao đổi phương án</li><li>Xác nhận chi phí trước khi sửa</li></ul></section><div className="booking-help"><strong>Cần tư vấn trước?</strong><p>Đội ngũ sẽ liên hệ sau khi nhận yêu cầu.</p><Link to="/services">Xem danh sách dịch vụ →</Link></div></aside>
    </div>
  </div>;
}
