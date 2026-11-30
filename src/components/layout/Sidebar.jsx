import { CalendarDays, ChartNoAxesColumn, Image, LayoutDashboard, Package, Users, Wrench } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

const links = {
  customer: [['/customer', 'Tổng quan', LayoutDashboard], ['/customer/bookings', 'Lịch hẹn của tôi', CalendarDays]],
  technician: [['/technician', 'Tổng quan', LayoutDashboard], ['/technician/jobs', 'Công việc được giao', Wrench]],
  admin: [['/admin', 'Tổng quan', LayoutDashboard], ['/admin/bookings', 'Lịch hẹn', CalendarDays], ['/admin/technicians', 'Tài khoản & phân quyền', Users], ['/admin/parts', 'Linh kiện', Package], ['/admin/laptops', 'Ảnh laptop', Image], ['/admin/reports', 'Báo cáo', ChartNoAxesColumn]],
};

export default function Sidebar({ role }) {
  const { pathname } = useLocation();
  const activeRole = role || (pathname.startsWith('/admin') ? 'admin' : pathname.startsWith('/technician') ? 'technician' : 'customer');
  return <aside className="sidebar"><div className="sidebar-logo"><h2>Phong Vũ</h2><span>HELP CENTER</span></div><nav className="sidebar-nav">{links[activeRole].map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === `/${activeRole}`}><Icon size={18} />{label}</NavLink>)}</nav></aside>;
}
