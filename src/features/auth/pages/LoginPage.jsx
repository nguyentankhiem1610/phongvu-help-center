import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { ROLE_HOME } from '../../../constants/roles';
import { getRememberPreference } from '../../../services/supabase';
import { isValidEmail } from '../../../utils/validators';
import { getAuthErrorMessage } from '../../../utils/authErrors';

function safeReturnPath(from) {
  if (typeof from !== 'string') return '';
  return from.startsWith('/') && !from.startsWith('//') ? from : '';
}

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(() => getRememberPreference());
  const [showPassword, setShowPassword] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [message, setMessage] = useState('');
  const [feedbackTone, setFeedbackTone] = useState('error');
  const [submitting, setSubmitting] = useState(false);
  const { user, error: authError, login, requestPasswordReset } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const requestedPath = safeReturnPath(location.state?.from);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  if (user) return <Navigate to={requestedPath || ROLE_HOME[user.role] || '/'} replace />;

  const openResetMode = () => {
    setResetEmail(form.email.trim());
    setResetMode(true);
    setMessage('');
    setFeedbackTone('error');
  };

  const closeResetMode = () => {
    setResetMode(false);
    setMessage('');
    setFeedbackTone('error');
  };

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    setFeedbackTone('error');
    try {
      const signedInUser = await login(form.email, form.password, { rememberMe });
      navigate(requestedPath || ROLE_HOME[signedInUser.role] || '/', { replace: true });
    } catch (error) {
      setMessage(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const submitPasswordReset = async (event) => {
    event.preventDefault();
    const targetEmail = resetEmail.trim();
    if (!isValidEmail(targetEmail)) {
      setFeedbackTone('error');
      setMessage('Vui lòng nhập địa chỉ email hợp lệ để đặt lại mật khẩu.');
      return;
    }

    setSubmitting(true);
    setMessage('');
    setFeedbackTone('error');
    try {
      await requestPasswordReset(targetEmail);
      setFeedbackTone('success');
      setMessage(`Đã gửi liên kết đặt lại mật khẩu tới ${targetEmail}. Vui lòng kiểm tra hộp thư (kể cả thư mục Spam) và làm theo hướng dẫn.`);
    } catch (error) {
      setFeedbackTone('error');
      setMessage(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const feedbackText = message || (authError ? getAuthErrorMessage(authError) : '');
  const feedbackClass = feedbackTone === 'success' && message ? 'auth-feedback success' : 'auth-feedback';

  return <div className="container auth-page">
    <div className="auth-story"><Link className="auth-back" to="/"><ArrowLeft size={16} /> Về trang chủ</Link><span className="workspace-eyebrow">PHONG VŨ HELP CENTER</span><h1>Chăm sóc thiết bị,<br /><em>an tâm từng bước.</em></h1><p>Đăng nhập để theo dõi lịch hẹn, cập nhật tình trạng và quản lý thông tin thiết bị.</p><div className="auth-story-art"><img src="/laptop-care.svg" alt="Minh họa chăm sóc laptop" /></div><div className="auth-trust"><ShieldCheck size={17} /> Thông tin dịch vụ được cập nhật trong tài khoản của bạn.</div></div>
    <div className="auth-panel">
      {resetMode ? (
        <>
          <div className="auth-panel-heading">
            <span className="workspace-eyebrow">KHÔI PHỤC TÀI KHOẢN</span>
            <h2>Quên mật khẩu</h2>
            <p>Nhập email tài khoản để nhận liên kết đặt lại mật khẩu qua Supabase Auth.</p>
          </div>
          <form onSubmit={submitPasswordReset}>
            <label>Email tài khoản
              <input
                type="email"
                name="resetEmail"
                value={resetEmail}
                onChange={(event) => setResetEmail(event.target.value)}
                placeholder="ban@email.com"
                autoComplete="email"
                required
              />
            </label>
            {feedbackText && <p className={feedbackClass} role="status">{feedbackText}</p>}
            <button className="home-button auth-submit" type="submit" disabled={submitting}>
              <Mail size={17} /> {submitting ? 'Đang gửi yêu cầu…' : 'Gửi liên kết đặt lại mật khẩu'}
            </button>
          </form>
          <div className="auth-switch">
            <button type="button" onClick={closeResetMode}>← Quay lại đăng nhập</button>
          </div>
        </>
      ) : (
        <>
          <div className="auth-panel-heading">
            <span className="workspace-eyebrow">CHÀO MỪNG TRỞ LẠI</span>
            <h2>Đăng nhập</h2>
            <p>Nhập email và mật khẩu để tiếp tục.</p>
          </div>
          <form onSubmit={submit}>
            <label>Email<input type="email" name="email" value={form.email} onChange={update} placeholder="ban@email.com" autoComplete="email" required /></label>
            <label>Mật khẩu<span className="auth-password"><input type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={update} placeholder="Nhập mật khẩu" autoComplete="current-password" required /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
            <div className="auth-form-options">
              <label>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                /> Ghi nhớ đăng nhập
              </label>
              <button type="button" onClick={openResetMode}>Quên mật khẩu?</button>
            </div>
            {feedbackText && <p className={feedbackClass} role="status">{feedbackText}</p>}
            <button className="home-button auth-submit" type="submit" disabled={submitting}>{submitting ? 'Đang đăng nhập…' : 'Đăng nhập'} {!submitting && <ArrowRight size={17} />}</button>
          </form>
          <div className="auth-switch">Chưa có tài khoản? <Link to="/register">Tạo tài khoản</Link></div>
        </>
      )}
      <div className="auth-privacy"><ShieldCheck size={16} /> Bảo mật thông tin cá nhân của bạn</div>
    </div>
  </div>;
}
