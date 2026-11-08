import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';

export default function QuoteEditor({ onSave }) {
  const [items, setItems] = useState([{ id: 1, name: '', quantity: 1, price: '' }]);
  const total = useMemo(() => items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.price) || 0), 0), [items]);
  const update = (id, field, value) => setItems((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item));
  const addItem = () => setItems((current) => [...current, { id: Date.now(), name: '', quantity: 1, price: '' }]);
  const removeItem = (id) => setItems((current) => current.length > 1 ? current.filter((item) => item.id !== id) : current);
  return <form className="quote-editor" onSubmit={(event) => { event.preventDefault(); onSave?.({ items, total }); }}>
    <div className="quote-editor-heading"><div><span className="workspace-eyebrow">BÁO GIÁ DỊCH VỤ</span><h3>Chi tiết hạng mục</h3></div><button type="button" className="button secondary" onClick={addItem}><Plus size={15} /> Thêm hạng mục</button></div>
    <div className="quote-editor-list"><div className="quote-editor-labels"><span>Hạng mục</span><span>Số lượng</span><span>Đơn giá</span><span>Thành tiền</span><span /></div>{items.map((item) => <div className="quote-editor-row" key={item.id}><input aria-label="Tên hạng mục" value={item.name} onChange={(event) => update(item.id, 'name', event.target.value)} placeholder="Tên linh kiện hoặc dịch vụ" required /><input aria-label="Số lượng" type="number" min="1" value={item.quantity} onChange={(event) => update(item.id, 'quantity', event.target.value)} /><input aria-label="Đơn giá" type="number" min="0" value={item.price} onChange={(event) => update(item.id, 'price', event.target.value)} placeholder="0" /><strong>{formatCurrency((Number(item.quantity) || 0) * (Number(item.price) || 0))}</strong><button className="quote-remove" type="button" onClick={() => removeItem(item.id)} aria-label="Xóa hạng mục"><Trash2 size={15} /></button></div>)}</div>
    <div className="quote-editor-total"><span>Tổng báo giá</span><strong>{formatCurrency(total)}</strong></div><button className="home-button" type="submit">Lưu báo giá</button>
  </form>;
}
