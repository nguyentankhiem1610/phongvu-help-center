import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { supabase } from '../../../services/supabase';
import { getAuthErrorMessage } from '../../../utils/authErrors';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [ready, setReady] = useState(false);
  const [checking, setChecking] = useState(Boolean(supabase));
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const { updatePassword } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!supabase) return undefined;

    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || session?.user) {
        setReady(true);
        setChecking(false);
      }
    });

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (data.session?.user) setReady(true);
      setChecking(false);
    }).catch(() => {
      if (active) setChecking(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Mật khẩu mới cần có ít nhất 8 ký tự.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận chưa khớp.');
      return;
    }

    setSubmitting(true);
    try {
      await updatePassword(password);
      setDone(true);
    } catch (updateError) {
      setError(getAuthErrorMessage(updateError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-page">
      <div className="auth-story">
        <Link className="auth-back" to="/login"><ArrowLeft size={16} /> Về đăng nhập</Link>
        <span className="workspace-eyebrow">PHONG VŨ HELP CENTER</span>
        <h1>Đặt lại<br /><em>mật khẩu mới.</em></h1>
        <p>Hoàn tất khôi phục tài khoản để tiếp tục đặt lịch và theo dõi tiến độ thiết bị.</p>
        <div className="auth-story-art"><img src="/laptop-care.svg" alt="Minh họa chăm sóc laptop" /></div>
        <div className="auth-trust"><ShieldCheck size={17} /> Phiên đặt lại mật khẩu được xác thực bởi Supabase Auth.</div>
      </div>

      <div className="auth-panel">
        <div className="auth-panel-heading">
          <span className="workspace-eyebrow">BẢO MẬT TÀI KHOẢN</span>
          <h2>Cập nhật mật khẩu</h2>
          <p>Nhập mật khẩu mới có ít nhất 8 ký tự.</p>
        </div>

        {checking ? (
          <p className="auth-feedback" role="status">Đang xác thực liên kết đặt lại mật khẩu…</p>
        ) : done ? (
          <>
            <p className="auth-feedback success" role="status">
              <CheckCircle2 size={16} /> Đổi mật khẩu thành công. Bạn có thể tiếp tục sử dụng tài khoản.
            </p>
            <button className="home-button auth-submit" type="button" onClick={() => navigate('/login', { replace: true })}>
              Đi đến đăng nhập <ArrowRight size={17} />
            </button>
          </>
        ) : !ready ? (
          <>
            <p className="auth-feedback" role="alert">
              Liên kết đặt lại mật khẩu chưa hợp lệ hoặc đã hết hạn. Vui lòng yêu cầu lại liên kết mới tại trang đăng nhập.
            </p>
            <Link className="home-button auth-submit" to="/login">
              Yêu cầu liên kết mới <ArrowRight size={17} />
            </Link>
          </>
        ) : (
          <form onSubmit={submit}>
            <label>Mật khẩu mới
              <span className="auth-password">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Tối thiểu 8 ký tự"
                  autoComplete="new-password"
                  minLength="8"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </span>
            </label>
            <label>Nhập lại mật khẩu mới
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Nhập lại mật khẩu"
                autoComplete="new-password"
                minLength="8"
                required
              />
            </label>
            {error && <p className="auth-feedback" role="alert">{error}</p>}
            <button className="home-button auth-submit" type="submit" disabled={submitting}>
              {submitting ? 'Đang cập nhật…' : 'Lưu mật khẩu mới'} {!submitting && <ArrowRight size={17} />}
            </button>
          </form>
        )}

        <div className="auth-privacy"><ShieldCheck size={16} /> Bảo mật thông tin cá nhân của bạn</div>
      </div>
    </div>
  );
}
