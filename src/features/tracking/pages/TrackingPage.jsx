import { useState } from 'react';
import { ArrowRight, Check, CheckCircle2, ClipboardList, Search, ShieldCheck, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';

const progress = [
  ['Đã tiếp nhận', 'Thiết bị đã được ghi nhận tại điểm tiếp nhận.', '09:15 · 08/11/2026'],
  ['Đang kiểm tra', 'Kỹ thuật viên đang kiểm tra tình trạng thiết bị.', 'Đang cập nhật'],
  ['Chờ xác nhận báo giá', 'Bạn sẽ xác nhận trước khi tiến hành sửa chữa.', ''],
  ['Hoàn tất', 'Thiết bị sẵn sàng bàn giao.', ''],
];

export default function TrackingPage() {
  const [trackingCode, setTrackingCode] = useState('');
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');
  const handleSearch = (event) => { event.preventDefault(); if (!trackingCode.trim()) { setError('Vui lòng nhập mã lịch hẹn để tra cứu.'); return; } setError(''); setSearched(true); };

  return <div className="container page-space tracking-page">
    <div className="breadcrumbs">Trang chủ <span>›</span> Tra cứu tiến độ</div>
    <div className="tracking-intro"><div className="tracking-illustration"><ClipboardList size={54} /><span><Search size={25} /></span></div><span className="workspace-eyebrow">CẬP NHẬT TRẠNG THÁI</span><h1>Theo dõi thiết bị của bạn</h1><p>Nhập mã lịch hẹn để xem các bước tiếp nhận và xử lý thiết bị.</p>
      <form className="tracking-search" onSubmit={handleSearch}><label htmlFor="tracking-code">Mã lịch hẹn</label><div><input id="tracking-code" value={trackingCode} onChange={(event) => setTrackingCode(event.target.value)} placeholder="Ví dụ: PV-24A8BX" /> <button type="submit"><Search size={17} /> Tra cứu</button></div>{error && <small role="alert">{error}</small>}</form>
    </div>
    {searched ? <section className="tracking-result"><div className="tracking-result-head"><div><span className="workspace-eyebrow">KẾT QUẢ TRA CỨU · BẢN XEM TRƯỚC</span><h2>{trackingCode.toUpperCase()}</h2><p>Yêu cầu kiểm tra và sửa chữa laptop</p></div><span className="tracking-current"><i /> Đang kiểm tra</span></div><div className="tracking-device"><div className="tracking-device-icon"><Wrench size={22} /></div><div><strong>Thiết bị của khách hàng</strong><span>Điểm tiếp nhận: 132E Cách Mạng Tháng Tám, TP. Hồ Chí Minh</span></div></div><div className="tracking-timeline">{progress.map(([title, detail, time], index) => <div className={`tracking-timeline-item${index < 2 ? ' done' : ''}${index === 1 ? ' current' : ''}`} key={title}><div className="tracking-node">{index < 1 ? <Check size={14} /> : index === 1 ? <span /> : index + 1}</div><div className="tracking-timeline-copy"><strong>{title}</strong><p>{detail}</p></div><time>{time}</time></div>)}</div><div className="tracking-demo-note"><ShieldCheck size={17} /> Đây là trạng thái minh họa. Kết nối dữ liệu sẽ thay bằng thông tin đơn thực tế.</div></section> : <div className="tracking-help-grid"><article><span>01</span><h3>Tìm mã lịch hẹn</h3><p>Mã được gửi sau khi hệ thống ghi nhận yêu cầu đặt lịch.</p></article><article><span>02</span><h3>Nhập mã để tra cứu</h3><p>Kiểm tra trạng thái tiếp nhận và các bước xử lý thiết bị.</p></article><article><span>03</span><h3>Liên hệ hỗ trợ</h3><p>Nếu cần thêm thông tin, đội ngũ sẽ xác nhận lịch hẹn với bạn.</p></article></div>}
    <div className="tracking-bottom"><span>Chưa có lịch hẹn?</span><Link to="/booking">Đặt lịch sửa chữa <ArrowRight size={15} /></Link></div>
  </div>;
}
