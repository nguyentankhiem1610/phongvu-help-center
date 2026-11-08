import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h2>Phong Vũ</h2>
      </div>
      <nav className="sidebar-nav">
        {/* TODO: Add navigation links based on user role */}
      </nav>
    </aside>
  );
}

