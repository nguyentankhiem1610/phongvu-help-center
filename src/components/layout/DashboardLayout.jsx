import { useState } from 'react';
import { CalendarDays, ClipboardList, LayoutDashboard, LogOut, Menu, Package, Users, Wrench, X, ChartNoAxesColumn } from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';

const workspaceConfig = {
  customer: {
    title: 'Không gian khách hàng',
    links: [['/customer', 'Tổng quan', LayoutDashboard], ['/customer/bookings', 'Lịch hẹn của tôi', CalendarDays]],
  },
  technician: {
    title: 'Không gian kỹ thuật viên',
    links: [['/technician', 'Tổng quan', LayoutDashboard], ['/technician/jobs', 'Công việc được giao', ClipboardList]],
  },
  admin: {
    title: 'Quản trị hệ thống',
    links: [['/admin', 'Tổng quan', LayoutDashboard], ['/admin/bookings', 'Lịch hẹn', CalendarDays], ['/admin/technicians', 'Kỹ thuật viên', Users], ['/admin/parts', 'Linh kiện', Package], ['/admin/reports', 'Báo cáo', ChartNoAxesColumn]],
  },
};

export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const role = pathname.startsWith('/admin') ? 'admin' : pathname.startsWith('/technician') ? 'technician' : 'customer';
  const config = workspaceConfig[role];

  return (
    <div className={`workspace workspace-${role}`}>
      <aside className={`workspace-sidebar${menuOpen ? ' is-open' : ''}`}>
        <Link className="workspace-brand" to="/"><img src="/phongvu-logo.svg" alt="Phong Vũ" /><span>HELP CENTER</span></Link>
        <p className="workspace-label">{config.title}</p>
        <nav>{config.links.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === `/${role}`} onClick={() => setMenuOpen(false)}><Icon size={18} />{label}</NavLink>)}</nav>
        <div className="workspace-sidebar-bottom"><Link to="/"><Wrench size={17} /> Về trang dịch vụ</Link><Link to="/login"><LogOut size={17} /> Đăng xuất</Link></div>
      </aside>
      <div className="workspace-main">
        <header className="workspace-topbar"><button className="workspace-menu-toggle" onClick={() => setMenuOpen((open) => !open)} aria-label="Mở menu">{menuOpen ? <X /> : <Menu />}</button><div><span className="workspace-topbar-title">Phong Vũ Help Center</span><small>{config.title}</small></div><Link to="/login" className="workspace-avatar" aria-label="Tài khoản">PV</Link></header>
        <main className="workspace-content"><Outlet /></main>
        <footer className="workspace-footer">© {new Date().getFullYear()} Phong Vũ Help Center · Giao diện mô phỏng</footer>
      </div>
    </div>
  );
}

