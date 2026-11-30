import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

function createEmptyItem() {
  return { id: crypto.randomUUID(), name: '', quantity: 1, price: '' };
}

export default function QuoteEditor({ onSave, initialItems = [], saving = false }) {
  const [items, setItems] = useState(() => initialItems.length
    ? initialItems.map((item) => ({ ...item, id: item.id || crypto.randomUUID() }))
    : [createEmptyItem()]);
  const total = useMemo(() => items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.price) || 0), 0), [items]);
  const update = (id, field, value) => setItems((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item));
  const addItem = () => setItems((current) => [...current, createEmptyItem()]);
  const removeItem = (id) => setItems((current) => current.length > 1 ? current.filter((item) => item.id !== id) : current);

  return <form className="quote-editor" onSubmit={(event) => { event.preventDefault(); void onSave?.({ items, total }); }}>
    <div className="quote-editor-heading"><div><span className="workspace-eyebrow">BÁO GIÁ DỊCH VỤ</span><h3>Chi tiết hạng mục</h3></div><button type="button" className="button secondary" onClick={addItem} disabled={saving}><Plus size={15} /> Thêm hạng mục</button></div>
    <div className="quote-editor-list"><div className="quote-editor-labels"><span>Hạng mục</span><span>Số lượng</span><span>Đơn giá</span><span>Thành tiền</span><span /></div>{items.map((item) => <div className="quote-editor-row" key={item.id}><input aria-label="Tên hạng mục" value={item.name} onChange={(event) => update(item.id, 'name', event.target.value)} placeholder="Tên linh kiện hoặc dịch vụ" required maxLength="200" disabled={saving} /><input aria-label="Số lượng" type="number" min="1" max="100" value={item.quantity} onChange={(event) => update(item.id, 'quantity', event.target.value)} required disabled={saving} /><input aria-label="Đơn giá" type="number" min="0" step="0.01" value={item.price} onChange={(event) => update(item.id, 'price', event.target.value)} placeholder="0" required disabled={saving} /><strong>{formatCurrency((Number(item.quantity) || 0) * (Number(item.price) || 0))}</strong><button className="quote-remove" type="button" onClick={() => removeItem(item.id)} aria-label="Xóa hạng mục" disabled={saving || items.length === 1}><Trash2 size={15} /></button></div>)}</div>
    <div className="quote-editor-total"><span>Tổng báo giá</span><strong>{formatCurrency(total)}</strong></div><p className="quote-status-note">Lưu báo giá sẽ gửi các hạng mục cho khách hàng duyệt.</p><button className="home-button" type="submit" disabled={saving}>{saving ? 'Đang lưu báo giá…' : 'Lưu và gửi báo giá'}</button>
  </form>;
}
