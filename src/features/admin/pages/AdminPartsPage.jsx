import { useMemo, useState } from 'react';
import { AlertTriangle, Box, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';

const initial = [
  ['PT-001', 'SSD Kingston NV2 500GB', 'Lưu trữ', '12', '500.000đ', 'Còn hàng', 'green'],
  ['PT-002', 'RAM DDR4 8GB 3200MHz', 'Bộ nhớ', '3', '420.000đ', 'Sắp hết', 'amber'],
  ['PT-003', 'Keo tản nhiệt MX-4', 'Bảo dưỡng', '18', '120.000đ', 'Còn hàng', 'green'],
  ['PT-004', 'Quạt tản nhiệt laptop', 'Linh kiện', '0', '350.000đ', 'Hết hàng', 'red'],
  ['PT-005', 'SSD Kingston NV2 1TB', 'Lưu trữ', '7', '890.000đ', 'Còn hàng', 'green'],
];

export default function AdminPartsPage() {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Tất cả danh mục');
  const [parts, setParts] = useState(initial);
  const [showForm, setShowForm] = useState(false);
  const [newPart, setNewPart] = useState({ name: '', category: 'Linh kiện', quantity: '', price: '' });
  const filtered = useMemo(() => parts.filter((part) => part.join(' ').toLowerCase().includes(query.toLowerCase()) && (filter === 'Tất cả danh mục' || part[2] === filter)), [parts, query, filter]);
  const addPart = (event) => { event.preventDefault(); const code = `PT-${String(parts.length + 1).padStart(3, '0')}`; const quantity = Number(newPart.quantity) || 0; setParts((list) => [[code, newPart.name, newPart.category, `${quantity}`, `${Number(newPart.price).toLocaleString('vi-VN')}đ`, quantity ? 'Còn hàng' : 'Hết hàng', quantity ? 'green' : 'red'], ...list]); setNewPart({ name: '', category: 'Linh kiện', quantity: '', price: '' }); setShowForm(false); };
  return <div className="workspace-page"><PageHeading eyebrow="KHO VẬT TƯ" title="Quản lý linh kiện" description="Theo dõi số lượng tồn và giá tham khảo trong kho." action={<button className="home-button" onClick={() => setShowForm((open) => !open)}><Plus size={17} /> Thêm linh kiện</button>} />
    <div className="workspace-stat-grid"><article className="workspace-stat"><div className="workspace-stat-icon"><Box size={19} /></div><div className="workspace-stat-copy"><span>Mã linh kiện</span><strong>{parts.length}</strong><small>Trong danh mục hiện tại</small></div></article><article className="workspace-stat tone-amber"><div className="workspace-stat-icon"><AlertTriangle size={19} /></div><div className="workspace-stat-copy"><span>Sắp hết hàng</span><strong>{parts.filter((item) => item[5] === 'Sắp hết').length}</strong><small>Cần theo dõi bổ sung</small></div></article><article className="workspace-stat tone-red"><div className="workspace-stat-icon"><SlidersHorizontal size={19} /></div><div className="workspace-stat-copy"><span>Hết hàng</span><strong>{parts.filter((item) => item[5] === 'Hết hàng').length}</strong><small>Không còn tồn kho</small></div></article></div>
    {showForm && <form className="inline-create-form" onSubmit={addPart}><label>Tên linh kiện<input value={newPart.name} onChange={(event) => setNewPart({ ...newPart, name: event.target.value })} placeholder="Tên sản phẩm" required /></label><label>Danh mục<select value={newPart.category} onChange={(event) => setNewPart({ ...newPart, category: event.target.value })}><option>Linh kiện</option><option>Bộ nhớ</option><option>Lưu trữ</option><option>Bảo dưỡng</option></select></label><label>Số lượng<input type="number" min="0" value={newPart.quantity} onChange={(event) => setNewPart({ ...newPart, quantity: event.target.value })} required /></label><label>Đơn giá (VND)<input type="number" min="0" value={newPart.price} onChange={(event) => setNewPart({ ...newPart, price: event.target.value })} required /></label><button className="home-button" type="submit">Lưu linh kiện</button></form>}
    <section className="workspace-panel"><div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm tên hoặc mã linh kiện" /></label><label className="toolbar-select"><SlidersHorizontal size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)}>{['Tất cả danh mục', 'Linh kiện', 'Bộ nhớ', 'Lưu trữ', 'Bảo dưỡng'].map((item) => <option key={item}>{item}</option>)}</select></label></div>
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Mã</th><th>Tên linh kiện</th><th>Danh mục</th><th>Tồn kho</th><th>Đơn giá</th><th>Tình trạng</th></tr></thead><tbody>{filtered.map(([code, name, category, stock, price, state, tone]) => <tr key={code}><td><strong className="table-code">{code}</strong></td><td><strong>{name}</strong></td><td>{category}</td><td><strong>{stock}</strong> <small>cái</small></td><td>{price}</td><td><StatusPill tone={tone}>{state}</StatusPill></td></tr>)}</tbody></table>{!filtered.length && <div className="table-no-results">Không tìm thấy linh kiện.</div>}</div><div className="table-footer">Hiển thị {filtered.length} linh kiện</div></section><p className="workspace-demo-note">Danh mục và số liệu tồn kho đang ở chế độ xem trước.</p>
  </div>;
}
