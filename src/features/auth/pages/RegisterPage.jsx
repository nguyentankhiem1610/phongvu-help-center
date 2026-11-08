import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';

const initial = { name: '', email: '', phone: '', password: '', confirmPassword: '' };

export default function RegisterPage() {
  const [form, setForm] = useState(initial);
  const [message, setMessage] = useState('');
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    if (form.password !== form.confirmPassword) { setMessage('Mật khẩu xác nhận chưa khớp.'); return; }
    setMessage('Thông tin đã hợp lệ. Kết nối dịch vụ xác thực để hoàn tất tạo tài khoản.');
  };

  return <div className="container auth-page auth-register-page">
    <div className="auth-story"><Link className="auth-back" to="/"><ArrowLeft size={16} /> Về trang chủ</Link><span className="workspace-eyebrow">TÀI KHOẢN PHONG VŨ</span><h1>Bắt đầu hành trình<br /><em>chăm sóc thiết bị.</em></h1><p>Tạo tài khoản để đặt lịch nhanh hơn và theo dõi trạng thái dịch vụ thuận tiện.</p><div className="auth-feature-list"><div><CheckCircle2 size={19} /><span><strong>Theo dõi lịch hẹn</strong><small>Cập nhật từng bước xử lý</small></span></div><div><CheckCircle2 size={19} /><span><strong>Lưu lịch sử dịch vụ</strong><small>Tra cứu thông tin thiết bị</small></span></div><div><CheckCircle2 size={19} /><span><strong>Nhận hỗ trợ cá nhân</strong><small>Quản lý thông tin tại một nơi</small></span></div></div></div>
    <div className="auth-panel"><div className="auth-panel-heading"><span className="workspace-eyebrow">TẠO TÀI KHOẢN MỚI</span><h2>Đăng ký</h2><p>Điền thông tin cơ bản của bạn.</p></div><form onSubmit={submit}>
      <label>Họ và tên<input name="name" value={form.name} onChange={update} placeholder="Tên của bạn" autoComplete="name" required /></label>
      <div className="auth-fields-row"><label>Email<input type="email" name="email" value={form.email} onChange={update} placeholder="ban@email.com" autoComplete="email" required /></label><label>Số điện thoại<input type="tel" name="phone" value={form.phone} onChange={update} placeholder="09xx xxx xxx" autoComplete="tel" required /></label></div>
      <div className="auth-fields-row"><label>Mật khẩu<input type="password" name="password" value={form.password} onChange={update} placeholder="Tối thiểu 8 ký tự" autoComplete="new-password" minLength="8" required /></label><label>Nhập lại mật khẩu<input type="password" name="confirmPassword" value={form.confirmPassword} onChange={update} placeholder="Nhập lại mật khẩu" autoComplete="new-password" minLength="8" required /></label></div>
      <label className="auth-consent"><input type="checkbox" required /> Tôi đồng ý với điều khoản dịch vụ và chính sách bảo mật.</label>
      {message && <p className="auth-feedback" role="status">{message}</p>}
      <button className="home-button auth-submit" type="submit">Tạo tài khoản <ArrowRight size={17} /></button>
    </form><div className="auth-switch">Đã có tài khoản? <Link to="/login">Đăng nhập</Link></div><div className="auth-privacy"><ShieldCheck size={16} /> Thông tin chỉ dùng để hỗ trợ dịch vụ</div></div>
  </div>;
}
