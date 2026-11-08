import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  return <div className="container auth-page">
    <div className="auth-story"><Link className="auth-back" to="/"><ArrowLeft size={16} /> Về trang chủ</Link><span className="workspace-eyebrow">PHONG VŨ HELP CENTER</span><h1>Chăm sóc thiết bị,<br /><em>an tâm từng bước.</em></h1><p>Đăng nhập để theo dõi lịch hẹn, cập nhật tình trạng và quản lý thông tin thiết bị.</p><div className="auth-story-art"><img src="/laptop-care.svg" alt="Minh họa chăm sóc laptop" /></div><div className="auth-trust"><ShieldCheck size={17} /> Thông tin dịch vụ được cập nhật trong tài khoản của bạn.</div></div>
    <div className="auth-panel"><div className="auth-panel-heading"><span className="workspace-eyebrow">CHÀO MỪNG TRỞ LẠI</span><h2>Đăng nhập</h2><p>Nhập email và mật khẩu để tiếp tục.</p></div><form onSubmit={(event) => { event.preventDefault(); setMessage('Giao diện đăng nhập đã sẵn sàng. Vui lòng kết nối dịch vụ xác thực để bật tài khoản.'); }}>
      <label>Email<input type="email" name="email" value={form.email} onChange={update} placeholder="ban@email.com" autoComplete="email" required /></label>
      <label>Mật khẩu<span className="auth-password"><input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={update} placeholder="Nhập mật khẩu" autoComplete="current-password" required /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
      <div className="auth-form-options"><label><input type="checkbox" /> Ghi nhớ đăng nhập</label><button type="button" onClick={() => setMessage('Liên kết đặt lại mật khẩu sẽ được gửi khi kết nối dịch vụ xác thực.')}>Quên mật khẩu?</button></div>
      {message && <p className="auth-feedback" role="status">{message}</p>}
      <button className="home-button auth-submit" type="submit">Đăng nhập <ArrowRight size={17} /></button>
    </form><div className="auth-switch">Chưa có tài khoản? <Link to="/register">Tạo tài khoản</Link></div><div className="auth-privacy"><ShieldCheck size={16} /> Bảo mật thông tin cá nhân của bạn</div></div>
  </div>;
}
