import { useCallback, useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowRight, Check, ClipboardList, Search, ShieldCheck, Wrench } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { bookingService } from '../../booking/services/bookingService';
import { BOOKING_STATUS_LABELS } from '../../../utils/bookingPresentation';
import { formatDateTime } from '../../../utils/formatDate';

export default function TrackingPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [trackingCode, setTrackingCode] = useState(searchParams.get('code') || '');
  const [booking, setBooking] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchBooking = useCallback(async (code) => {
    const normalizedCode = code.trim().toUpperCase();
    if (!normalizedCode) { setError('Vui lòng nhập mã lịch hẹn để tra cứu.'); return; }
    if (!user) { setError('Đăng nhập để tra cứu lịch hẹn thuộc tài khoản của bạn.'); setSearched(true); return; }
    setLoading(true);
    setError('');
    setBooking(null);
    setSearched(true);
    try {
      const result = await bookingService.getBookingByCode(normalizedCode);
      setBooking(result);
      if (!result) setError('Không tìm thấy lịch hẹn trong các hồ sơ bạn có quyền xem.');
    } catch (lookupError) {
      setError(lookupError.message || 'Không thể tra cứu lịch hẹn trên Supabase.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    const initialCode = searchParams.get('code');
    if (initialCode && user) void searchBooking(initialCode);
  }, [searchParams, user, searchBooking]);

  const handleSearch = (event) => { event.preventDefault(); void searchBooking(trackingCode); };
  const events = (booking?.events || []).filter((event) => user?.role !== 'customer' || event.customer_visible).sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

  return <div className="container page-space tracking-page">
    <div className="breadcrumbs">Trang chủ <span>›</span> Tra cứu tiến độ</div>
    <div className="tracking-intro"><div className="tracking-illustration"><ClipboardList size={54} /><span><Search size={25} /></span></div><span className="workspace-eyebrow">CẬP NHẬT TRẠNG THÁI</span><h1>Theo dõi thiết bị của bạn</h1><p>Tra cứu lịch hẹn trong các hồ sơ Supabase mà tài khoản của bạn được phép xem.</p>
      <form className="tracking-search" onSubmit={handleSearch}><label htmlFor="tracking-code">Mã lịch hẹn</label><div><input id="tracking-code" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value)} placeholder="Ví dụ: PV-CUS-MINH-01" /><button type="submit" disabled={loading}><Search size={17} />{loading ? 'Đang tra cứu…' : 'Tra cứu'}</button></div>{error && <small role="alert">{error}</small>}</form>
      {!user && <p className="role-feedback">Để bảo vệ dữ liệu khách hàng, hãy <Link to="/login">đăng nhập</Link> trước khi tra cứu.</p>}
    </div>
    {booking && <section className="tracking-result"><div className="tracking-result-head"><div><span className="workspace-eyebrow">KẾT QUẢ TỪ SUPABASE</span><h2>{booking.code}</h2><p>{booking.service?.name || 'Dịch vụ'} · {booking.device_model}</p></div><span className="tracking-current"><i />{BOOKING_STATUS_LABELS[booking.status] || booking.status}</span></div><div className="tracking-device"><div className="tracking-device-icon"><Wrench size={22} /></div><div><strong>{booking.customer_name}</strong><span>Lịch tiếp nhận: {formatDateTime(booking.scheduled_at)}</span></div></div><div className="tracking-timeline">{events.length ? events.map((event, index) => <div className={`tracking-timeline-item${index === events.length - 1 ? ' current' : ' done'}`} key={`${event.created_at}-${event.event_type}`}><div className="tracking-node">{index < events.length - 1 ? <Check size={14} /> : <span />}</div><div className="tracking-timeline-copy"><strong>{event.new_status ? BOOKING_STATUS_LABELS[event.new_status] || event.new_status : event.event_type}</strong><p>{event.message}</p></div><time>{formatDateTime(event.created_at)}</time></div>) : <div className="tracking-timeline-item current"><div className="tracking-node"><span /></div><div className="tracking-timeline-copy"><strong>{BOOKING_STATUS_LABELS[booking.status] || booking.status}</strong><p>Trạng thái hiện tại của lịch hẹn.</p></div><time>{formatDateTime(booking.scheduled_at)}</time></div>}</div><div className="tracking-demo-note"><ShieldCheck size={17} /> Trạng thái và lịch sử được đọc từ Supabase.</div></section>}
    {!searched && <div className="tracking-help-grid"><article><span>01</span><h3>Đăng nhập tài khoản</h3><p>Thông tin lịch hẹn chỉ hiển thị cho chủ tài khoản và nhân viên được phân công.</p></article><article><span>02</span><h3>Nhập mã lịch hẹn</h3><p>Mã được tạo sau khi yêu cầu đặt lịch được lưu.</p></article><article><span>03</span><h3>Xem tiến độ</h3><p>Trạng thái mới nhất và lịch sử cập nhật sẽ hiển thị từ dữ liệu thực tế.</p></article></div>}
    <div className="tracking-bottom"><span>Chưa có lịch hẹn?</span><Link to="/booking">Đặt lịch sửa chữa <ArrowRight size={15} /></Link></div>
  </div>;
}
