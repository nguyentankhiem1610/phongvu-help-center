import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, ShieldCheck, Users } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';
import { ROLES, ROLE_LABELS } from '../../../constants/roles';
import { supabase } from '../../../services/supabase';
import { useAuth } from '../../../hooks/useAuth';

const roleOptions = [ROLES.ADMIN, ROLES.TECHNICIAN, ROLES.CUSTOMER];

export default function AdminTechniciansPage() {
  const { user: currentUser } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [pendingId, setPendingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadAccounts = useCallback(async () => {
    if (!supabase) {
      setError('Chưa cấu hình Supabase trong .env.local.');
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error: queryError } = await supabase
      .from('users')
      .select('id, full_name, email, role, is_active, created_at')
      .order('created_at', { ascending: false });
    if (queryError) setError(queryError.message);
    else { setAccounts(data || []); setError(''); }
    setLoading(false);
  }, []);

  useEffect(() => { void loadAccounts(); }, [loadAccounts]);

  const filtered = useMemo(() => accounts.filter((account) => {
    const matchesQuery = `${account.full_name} ${account.email}`.toLowerCase().includes(query.toLowerCase());
    return matchesQuery && (filter === 'all' || account.role === filter);
  }), [accounts, filter, query]);

  const changeRole = async (account, nextRole) => {
    if (!supabase || nextRole === account.role) return;
    setPendingId(account.id);
    setError('');
    setMessage('');
    try {
      const { error: roleError } = await supabase.rpc('admin_set_user_role', {
        p_user_id: account.id,
        p_new_role: nextRole,
      });
      if (roleError) throw roleError;
      setAccounts((current) => current.map((item) => item.id === account.id ? { ...item, role: nextRole } : item));
      setMessage(`Đã lưu vai trò ${ROLE_LABELS[nextRole]} của ${account.full_name} trên Supabase.`);
    } catch (roleError) {
      setError(roleError.message || 'Không thể thay đổi vai trò. Hãy kiểm tra quyền admin và RPC trong Supabase.');
    } finally {
      setPendingId('');
    }
  };

  const counts = roleOptions.reduce((result, role) => ({ ...result, [role]: accounts.filter((account) => account.role === role).length }), {});

  return <div className="workspace-page">
    <PageHeading eyebrow="QUẢN LÝ TÀI KHOẢN" title="Tài khoản & phân quyền" description="Cấp vai trò admin, kỹ thuật viên hoặc khách hàng cho từng tài khoản." />
    <div className="workspace-stat-grid role-count-grid">
      <article className="workspace-stat"><div className="workspace-stat-icon"><ShieldCheck size={19} /></div><div className="workspace-stat-copy"><span>{ROLE_LABELS.admin}</span><strong>{counts.admin || 0}</strong><small>Quản trị toàn hệ thống</small></div></article>
      <article className="workspace-stat tone-purple"><div className="workspace-stat-icon"><Users size={19} /></div><div className="workspace-stat-copy"><span>{ROLE_LABELS.technician}</span><strong>{counts.technician || 0}</strong><small>Xử lý công việc được giao</small></div></article>
      <article className="workspace-stat tone-green"><div className="workspace-stat-icon"><Users size={19} /></div><div className="workspace-stat-copy"><span>{ROLE_LABELS.customer}</span><strong>{counts.customer || 0}</strong><small>Đặt lịch và theo dõi dịch vụ</small></div></article>
    </div>

    <section className="workspace-panel">
      <div className="workspace-panel-heading"><div><h2>Danh sách tài khoản</h2><p>Vai trò được lưu trong public.users; người dùng cần tải lại phiên để nhận quyền mới.</p></div><button className="button secondary" onClick={() => void loadAccounts()}>Làm mới</button></div>
      <div className="workspace-list-toolbar role-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm tên hoặc email" /></label><label className="toolbar-select"><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">Tất cả vai trò</option>{roleOptions.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}</select></label></div>
      {error && <p className="role-feedback error" role="alert">{error}</p>}
      {message && <p className="role-feedback success" role="status">{message}</p>}
      {loading ? <div className="role-empty">Đang tải danh sách tài khoản…</div> : <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Tài khoản</th><th>Vai trò hiện tại</th><th>Trạng thái</th><th>Phân quyền</th></tr></thead><tbody>{filtered.map((account) => <tr key={account.id}><td><div className="person-cell"><span className="person-avatar">{(account.full_name || account.email || '?').slice(0, 2).toUpperCase()}</span><span className="role-account"><strong>{account.full_name}</strong><small>{account.email}</small></span></div></td><td><StatusPill tone={account.role === 'admin' ? 'purple' : account.role === 'technician' ? 'blue' : 'green'}>{ROLE_LABELS[account.role] || account.role}</StatusPill></td><td><StatusPill tone={account.is_active ? 'green' : 'gray'}>{account.is_active ? 'Đang hoạt động' : 'Tạm ngưng'}</StatusPill></td><td><select className="row-status-select role-select" value={account.role} disabled={pendingId === account.id || !account.is_active || account.id === currentUser?.id} onChange={(event) => void changeRole(account, event.target.value)} aria-label={`Vai trò của ${account.full_name}`}>{roleOptions.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>)}</select>{account.id === currentUser?.id && <small className="role-saving">Tài khoản admin hiện tại</small>}{pendingId === account.id && <small className="role-saving">Đang lưu…</small>}</td></tr>)}</tbody></table>{!filtered.length && !loading && <div className="table-no-results">Không có tài khoản phù hợp.</div>}</div>}
      <div className="table-footer">Hiển thị {filtered.length} trên {accounts.length} tài khoản</div>
    </section>
    <p className="workspace-demo-note"><ShieldCheck size={14} /> Không thể hạ quyền admin cuối cùng; việc phân quyền được kiểm tra lại trong database.</p>
  </div>;
}
