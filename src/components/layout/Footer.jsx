import { ArrowUpRight, Wrench } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div><Link className="footer-title" to="/">PHONG VŨ <span>HELP CENTER</span></Link><p>Đồng hành cùng thiết bị của bạn.<br />Đặt lịch thuận tiện, theo dõi dễ dàng.</p><div className="demo-label">Đồ án Nhóm 05 · Phiên bản mô phỏng</div></div>
        <div><h2>Dịch vụ khách hàng</h2><Link to="/booking">Đặt lịch sửa chữa</Link><Link to="/tracking">Theo dõi tiến độ</Link><Link to="/services">Dịch vụ & chi phí tham khảo</Link></div>
        <div><h2>Điểm tiếp nhận demo</h2><p>132E Cách Mạng Tháng Tám<br />TP. Hồ Chí Minh</p><p>08:00 – 20:00 mỗi ngày</p></div>
        <div><h2>Luôn sẵn sàng hỗ trợ</h2><p><Wrench size={16} /> Kiểm tra · Sửa chữa · Bảo trì</p><p>Mọi chi phí được ghi nhận trong báo giá trước khi bàn giao.</p></div>
      </div>
      <div className="container footer-bottom"><span>Dự án học phần Quản lý Dự án CNTT · Không phải website vận hành chính thức của Phong Vũ.</span><a href="https://phongvu.vn/" target="_blank" rel="noreferrer">Phong Vũ <ArrowUpRight size={12} /></a></div>
    </footer>
  );
}
