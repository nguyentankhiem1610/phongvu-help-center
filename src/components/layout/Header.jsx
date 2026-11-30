import { useState } from 'react';
import { ArrowUpRight, CalendarDays, Headphones, LogOut, MapPin, Menu, Search, ShieldCheck, UserRound, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_HOME, ROLE_LABELS } from '../../constants/roles';

export default function Header() {
  const [search, setSearch] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const links = [
    ['/','Trang chủ'],
    ['/services','Dịch vụ sửa chữa'],
    ...(user?.role === 'customer' || !user ? [['/booking','Đặt lịch hẹn']] : [[ROLE_HOME[user.role] || '/', `Không gian ${ROLE_LABELS[user.role] || ''}`]]),
    ['/tracking','Tra cứu tiến độ'],
  ];

  const submitSearch = (event) => {
    event.preventDefault();
    navigate(`/services?q=${encodeURIComponent(search.trim())}`);
    setMenuOpen(false);
  };

  return (
    <>
      <div className="announcement"><span>PHONG VŨ HELP CENTER</span> Chăm sóc laptop, an tâm mỗi ngày <Link to={user ? ROLE_HOME[user.role] || '/' : '/booking'}>{user ? `Vào không gian ${ROLE_LABELS[user.role] || ''}` : 'Đặt lịch ngay'} <ArrowUpRight size={14} /></Link></div>
      <div className="utility"><div className="container"><span><MapPin size={13} /> Một điểm tiếp nhận · TP. Hồ Chí Minh</span><div><a href="https://phongvu.vn/" target="_blank" rel="noreferrer">Trang mua sắm Phong Vũ <ArrowUpRight size={12} /></a><span><Headphones size={13} /> Hỗ trợ dịch vụ</span></div></div></div>
      <header className="site-header">
        <div className="container header-inner">
          <Link className="brand" to="/" aria-label="Phong Vũ Help Center">
            <img src="/phongvu-logo.svg" alt="Phong Vũ" />
            <span>HELP CENTER</span>
          </Link>
          <form className="header-search" onSubmit={submitSearch}>
            <input aria-label="Tìm dịch vụ" placeholder="Bạn cần hỗ trợ gì cho laptop hôm nay?" value={search} onChange={(event) => setSearch(event.target.value)} />
            <button aria-label="Tìm kiếm"><Search size={19} /></button>
          </form>
          <Link to={user ? ROLE_HOME[user.role] || '/' : '/customer'} className="header-action"><CalendarDays size={24} /><span>{user ? 'Không gian' : 'Lịch hẹn'}<span className="sub">{user ? ROLE_LABELS[user.role] : 'của bạn'}</span></span></Link>
          {user ? <button type="button" onClick={() => void logout()} className="header-action"><LogOut size={22} /><span>Đăng xuất<span className="sub">{user.name}</span></span></button> : <Link to="/login" className="header-action"><UserRound size={24} /><span>Đăng nhập<span className="sub">Tài khoản của bạn</span></span></Link>}
          <button className="mobile-menu" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button>
        </div>
      </header>
      <nav className={`site-nav${menuOpen ? ' open' : ''}`}>
        <div className="container nav-inner">
          <div className="nav-links">{links.map(([to, label]) => <NavLink key={to} to={to} end={to === '/'} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}</div>
          <span className="nav-note"><ShieldCheck size={15} /> Chăm sóc tận tâm · Thông tin minh bạch</span>
        </div>
      </nav>
    </>
  );
}
