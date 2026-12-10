import { useCallback, useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Check, ClipboardList, Search, ShieldCheck, Wrench, XCircle } from 'lucide-react';
import QuoteTable from '../../../components/business/QuoteTable';
import { useAuth } from '../../../hooks/useAuth';
import { bookingService } from '../../booking/services/bookingService';
import { BOOKING_STATUS_LABELS, REPAIR_STATUS_LABELS } from '../../../utils/bookingPresentation';
import { formatDateTime } from '../../../utils/formatDate';
import { canApproveRepairQuote, canRejectRepairQuote } from '../../../utils/repairWorkflow';
import { isTimeSlotPast } from '../../../utils/validators';

const pickupTimes = ['08:00', '10:00', '13:00', '15:00', '17:00'];

function localDateTime(date, time) {
  return new Date(`${date}T${time}:00`).toISOString();
}

export default function TrackingPage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [initialNow] = useState(() => new Date());
  const [trackingCode, setTrackingCode] = useState(searchParams.get('code') || '');
  const [booking, setBooking] = useState(null);
  const [matchingBookings, setMatchingBookings] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [approving, setApproving] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [rejecting, setRejecting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const searchBooking = useCallback(async (code) => {
    const searchValue = code.trim();
    const phoneDigits = searchValue.replace(/\D/g, '');
    const looksLikePhone = /^[+\d\s().-]+$/.test(searchValue);
    const isPhoneLookup = phoneDigits.length >= 8 && looksLikePhone;
    setBooking(null);
    setMatchingBookings([]);
    setSearched(true);
    setLoading(false);
    setRejectOpen(false);
    setError('');
    setMessage('');
    if (!searchValue) { setError('Nhập mã lịch hẹn hoặc số điện thoại để tra cứu.'); return; }
    if (looksLikePhone && phoneDigits.length < 8) { setError('Số điện thoại cần có ít nhất 8 chữ số.'); return; }
    if (!user) { setError('Đăng nhập để tra cứu lịch hẹn thuộc tài khoản của bạn.'); setSearched(true); return; }
    setLoading(true);
    setError('');
    setMessage('');
    try {
      if (isPhoneLookup) {
        const results = await bookingService.getBookingsByPhone(phoneDigits);
        setMatchingBookings(results);
        if (results.length === 1) setBooking(results[0]);
        if (!results.length) setError('Không tìm thấy lịch hẹn phù hợp với số điện thoại trong hồ sơ bạn có quyền xem.');
      } else {
        const result = await bookingService.getBookingByCode(searchValue.toUpperCase());
        setBooking(result);
        setMatchingBookings(result ? [result] : []);
        if (!result) setError('Không tìm thấy lịch hẹn trong các hồ sơ bạn có quyền xem.');
      }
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
  const repairOrder = Array.isArray(booking?.repair_order) ? booking.repair_order[0] : booking?.repair_order;
  const statusLabels = { ...BOOKING_STATUS_LABELS, ...REPAIR_STATUS_LABELS };

  const approveQuote = async () => {
    if (!repairOrder) return;
    setApproving(true);
    setError('');
    setMessage('');
    try {
      const { error: approvalError } = await bookingService.approveRepairQuote(repairOrder.id);
      if (approvalError) throw approvalError;
      const refreshedBooking = await bookingService.getBookingByCode(booking.code);
      setBooking(refreshedBooking);
      setRejectOpen(false);
      setMessage('Bạn đã duyệt báo giá. Kỹ thuật viên có thể bắt đầu sửa chữa.');
    } catch (approvalError) {
      setError(approvalError.message || 'Không thể duyệt báo giá.');
    } finally {
      setApproving(false);
    }
  };

  const handlePickupDateChange = (nextDate) => {
    setPickupDate(nextDate);
    if (pickupTime && isTimeSlotPast(nextDate, pickupTime, new Date())) {
      setPickupTime('');
    }
  };

  const submitRejectQuote = async (event) => {
    event.preventDefault();
    if (!repairOrder) return;
    setError('');
    setMessage('');
    if (!pickupDate || !pickupTime || isTimeSlotPast(pickupDate, pickupTime, new Date())) {
      setError('Vui lòng chọn ngày và khung giờ lấy lại máy ở tương lai.');
      return;
    }

    setRejecting(true);
    try {
      const pickupIso = localDateTime(pickupDate, pickupTime);
      const { error: rejectError } = await bookingService.rejectRepairQuote(repairOrder.id, pickupIso, rejectReason);
      if (rejectError) throw rejectError;
      const refreshedBooking = await bookingService.getBookingByCode(booking.code);
      setBooking(refreshedBooking);
      setRejectOpen(false);
      setPickupDate('');
      setPickupTime('');
      setRejectReason('');
      setMessage(`Đã ghi nhận từ chối sửa chữa và lịch hẹn lấy lại máy lúc ${formatDateTime(pickupIso)}.`);
    } catch (rejectError) {
      setError(rejectError.message || 'Không thể gửi yêu cầu từ chối báo giá.');
    } finally {
      setRejecting(false);
    }
  };

  const minimumDate = `${initialNow.getFullYear()}-${String(initialNow.getMonth() + 1).padStart(2, '0')}-${String(initialNow.getDate()).padStart(2, '0')}`;
  const allTodayPickupSlotsPast = pickupDate === minimumDate && pickupTimes.every((slot) => isTimeSlotPast(pickupDate, slot, initialNow));

  return <div className="container page-space tracking-page">
    <div className="breadcrumbs">Trang chủ <span>›</span> Tra cứu tiến độ</div>
    <div className="tracking-intro"><div className="tracking-illustration"><ClipboardList size={54} /><span><Search size={25} /></span></div><span className="workspace-eyebrow">CẬP NHẬT TRẠNG THÁI</span><h1>Theo dõi thiết bị của bạn</h1><p>Tra cứu bằng mã lịch hẹn hoặc số điện thoại trong các hồ sơ bạn có quyền xem.</p>
      <form className="tracking-search" onSubmit={handleSearch}><label htmlFor="tracking-code">Mã lịch hẹn hoặc số điện thoại</label><div><input id="tracking-code" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value)} placeholder="Ví dụ: PV-CUS-MINH-01 hoặc 0901234567" /><button type="submit" disabled={loading}><Search size={17} />{loading ? 'Đang tra cứu…' : 'Tra cứu'}</button></div>{error && <small role="alert">{error}</small>}</form>
      {!user && <p className="role-feedback">Để bảo vệ dữ liệu khách hàng, hãy <Link to="/login">đăng nhập</Link> trước khi tra cứu.</p>}
    </div>
    {matchingBookings.length > 1 && !booking && <section className="tracking-matches"><div><span className="workspace-eyebrow">CÓ {matchingBookings.length} LỊCH HẸN PHÙ HỢP</span><h2>Chọn lịch cần xem</h2></div>{matchingBookings.map((match) => <button className="tracking-match-option" key={match.id} onClick={() => setBooking(match)}><span><strong>{match.code}</strong><small>{match.device_model} · {formatDateTime(match.scheduled_at)}</small></span><span className="tracking-match-status">{statusLabels[match.status] || match.status}</span></button>)}</section>}
    {booking && <section className="tracking-result"><div className="tracking-result-head"><div><span className="workspace-eyebrow">KẾT QUẢ TỪ SUPABASE</span><h2>{booking.code}</h2><p>{booking.service?.name || 'Dịch vụ'} · {booking.device_model}</p></div><span className="tracking-current"><i />{statusLabels[booking.status] || booking.status}</span></div>
      <div className="tracking-device"><div className="tracking-device-icon"><Wrench size={22} /></div><div><strong>{booking.customer_name}</strong><span>Lịch tiếp nhận: {formatDateTime(booking.scheduled_at)}</span></div></div>
      {message && <p className="role-feedback success" role="status">{message}</p>}
      {repairOrder?.details?.length > 0 && <section className="tracking-quote"><div><span className="workspace-eyebrow">BÁO GIÁ SỬA CHỮA</span><h3>{repairOrder.code}</h3></div><QuoteTable quotes={repairOrder.details} />
        {user?.role === 'customer' && (canApproveRepairQuote(repairOrder.status) || canRejectRepairQuote(repairOrder.status)) && (
          <div className="tracking-quote-actions">
            {canApproveRepairQuote(repairOrder.status) && (
              <button className="home-button" type="button" onClick={() => void approveQuote()} disabled={approving || rejecting}>
                {approving ? 'Đang ghi nhận…' : 'Đồng ý báo giá & cho phép sửa chữa'}
              </button>
            )}
            {canRejectRepairQuote(repairOrder.status) && (
              <button
                className="button secondary quote-reject-toggle"
                type="button"
                onClick={() => { setRejectOpen((open) => !open); setError(''); }}
                disabled={approving || rejecting}
              >
                <XCircle size={16} /> Từ chối sửa chữa & hẹn lấy lại máy
              </button>
            )}
          </div>
        )}
        {user?.role === 'customer' && canRejectRepairQuote(repairOrder.status) && rejectOpen && (
          <form className="tracking-reject-form" onSubmit={submitRejectQuote}>
            <div className="tracking-reject-head">
              <strong><CalendarDays size={16} /> Đặt lịch hẹn lấy lại máy</strong>
              <small>Chọn thời điểm bạn đến cửa hàng nhận lại thiết bị không sửa chữa.</small>
            </div>
            <div className="form-grid">
              <label>Ngày hẹn lấy máy <em>*</em>
                <input
                  type="date"
                  min={minimumDate}
                  value={pickupDate}
                  onChange={(event) => handlePickupDateChange(event.target.value)}
                  required
                />
              </label>
              <label>Khung giờ lấy máy <em>*</em>
                <select value={pickupTime} onChange={(event) => setPickupTime(event.target.value)} required>
                  <option value="">{allTodayPickupSlotsPast ? 'Hôm nay đã hết khung giờ' : 'Chọn khung giờ'}</option>
                  {pickupTimes.map((time) => {
                    const past = isTimeSlotPast(pickupDate, time, initialNow);
                    const endHour = String(Number(time.slice(0, 2)) + 2).padStart(2, '0');
                    return (
                      <option key={time} value={time} disabled={past}>
                        {time} – {endHour}:00{past ? ' (Đã qua)' : ''}
                      </option>
                    );
                  })}
                </select>
                {allTodayPickupSlotsPast && <small className="field-error" role="status">Các khung giờ hôm nay đã qua, vui lòng chọn từ ngày mai.</small>}
              </label>
              <label className="form-span-2">Lý do từ chối <span>(không bắt buộc)</span>
                <textarea
                  rows="2"
                  maxLength="500"
                  value={rejectReason}
                  onChange={(event) => setRejectReason(event.target.value)}
                  placeholder="Ví dụ: Chi phí chưa phù hợp, muốn nhận lại máy..."
                />
              </label>
            </div>
            <div className="tracking-reject-submit">
              <button className="home-button danger-action" type="submit" disabled={rejecting}>
                {rejecting ? 'Đang xác nhận…' : 'Xác nhận từ chối & hẹn lấy máy'}
              </button>
              <button className="button secondary" type="button" onClick={() => setRejectOpen(false)} disabled={rejecting}>
                Đóng
              </button>
            </div>
          </form>
        )}
        {user?.role === 'customer' && repairOrder.status === 'repairing' && <p className="quote-status-note">Bạn đã duyệt báo giá. Kỹ thuật viên đang sửa chữa.</p>}
        {repairOrder.status === 'rejected' && (
          <p className="quote-status-note rejected">
            Khách hàng đã từ chối sửa chữa. Lịch hẹn lấy lại máy:{' '}
            <strong>{repairOrder.pickup_scheduled_at ? formatDateTime(repairOrder.pickup_scheduled_at) : 'Chờ xác nhận'}</strong>
            {repairOrder.quote_approval_note ? ` · Lý do: ${repairOrder.quote_approval_note}` : ''}
          </p>
        )}
      </section>}
      <div className="tracking-timeline">{events.length ? events.map((event, index) => <div className={`tracking-timeline-item${index === events.length - 1 ? ' current' : ' done'}`} key={`${event.created_at}-${event.event_type}`}><div className="tracking-node">{index < events.length - 1 ? <Check size={14} /> : <span />}</div><div className="tracking-timeline-copy"><strong>{event.new_status ? statusLabels[event.new_status] || event.new_status : event.event_type}</strong><p>{event.message}</p></div><time>{formatDateTime(event.created_at)}</time></div>) : <div className="tracking-timeline-item current"><div className="tracking-node"><span /></div><div className="tracking-timeline-copy"><strong>{statusLabels[booking.status] || booking.status}</strong><p>Trạng thái hiện tại của lịch hẹn.</p></div><time>{formatDateTime(booking.scheduled_at)}</time></div>}</div>
      <div className="tracking-demo-note"><ShieldCheck size={17} /> Trạng thái và lịch sử được đọc từ Supabase.</div>
    </section>}
    {!searched && <div className="tracking-help-grid"><article><span>01</span><h3>Đăng nhập tài khoản</h3><p>Thông tin lịch hẹn chỉ hiển thị cho chủ tài khoản và nhân viên được phân công.</p></article><article><span>02</span><h3>Nhập mã lịch hẹn</h3><p>Mã được tạo sau khi yêu cầu đặt lịch được lưu.</p></article><article><span>03</span><h3>Xem tiến độ</h3><p>Trạng thái mới nhất và lịch sử cập nhật sẽ hiển thị từ dữ liệu thực tế.</p></article></div>}
    <div className="tracking-bottom"><span>Chưa có lịch hẹn?</span><Link to="/booking">Đặt lịch sửa chữa <ArrowRight size={15} /></Link></div>
  </div>;
}
