import { useMemo, useState } from 'react';
import { Plus, ShoppingCart, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency';
import { validateQuoteItems } from '../../utils/quoteValidation';

function createEmptyItem() {
  return { id: crypto.randomUUID(), name: '', quantity: 1, price: '' };
}

export default function QuoteEditor({ onSave, initialItems = [], catalogItems = [], saving = false }) {
  const [items, setItems] = useState(() => initialItems.length
    ? initialItems.map((item) => ({ ...item, id: item.id || crypto.randomUUID() }))
    : [createEmptyItem()]);
  const [catalogCategory, setCatalogCategory] = useState('');
  const [catalogItemId, setCatalogItemId] = useState('');
  const [error, setError] = useState('');
  const catalogCategories = [...new Set(catalogItems.map((item) => item.category))];
  const activeCategory = catalogCategories.includes(catalogCategory) ? catalogCategory : catalogCategories[0] || '';
  const categoryItems = catalogItems.filter((item) => item.category === activeCategory);
  const selectedCatalogItem = categoryItems.find((item) => item.catalog_id === catalogItemId);
  const total = useMemo(() => items.reduce((sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.price) || 0), 0), [items]);
  const update = (id, field, value) => setItems((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item));
  const addItem = () => setItems((current) => [...current, createEmptyItem()]);
  const addCatalogItem = () => {
    if (!selectedCatalogItem) return;
    const catalogQuoteItem = {
      id: crypto.randomUUID(),
      name: selectedCatalogItem.name,
      quantity: 1,
      price: selectedCatalogItem.price,
      ...(selectedCatalogItem.component_id ? { component_id: selectedCatalogItem.component_id } : {}),
      warranty_months: selectedCatalogItem.warranty_months || 0,
    };
    setItems((current) => current.length === 1 && !current[0].name.trim() && current[0].price === ''
      ? [catalogQuoteItem]
      : [...current, catalogQuoteItem]);
  };
  const removeItem = (id) => setItems((current) => current.length > 1 ? current.filter((item) => item.id !== id) : current);

  const submit = (event) => {
    event.preventDefault();
    const validationError = validateQuoteItems(items);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError('');
    void onSave?.({ items, total });
  };

  return <form className="quote-editor" onSubmit={submit} noValidate>
    <div className="quote-editor-heading"><div><span className="workspace-eyebrow">BÁO GIÁ DỊCH VỤ</span><h3>Chi tiết hạng mục</h3></div><button type="button" className="button secondary" onClick={addItem} disabled={saving}><Plus size={15} /> Thêm hạng mục</button></div>
    {catalogItems.length > 0 && <section className="quote-catalog-picker" aria-label="Chọn hạng mục có sẵn"><div className="quote-catalog-heading"><ShoppingCart size={16} /><strong>Chọn nhanh từ danh mục</strong></div><div className="quote-catalog-controls"><select aria-label="Danh mục báo giá" value={activeCategory} onChange={(event) => { setCatalogCategory(event.target.value); setCatalogItemId(''); }} disabled={saving}>{catalogCategories.map((category) => <option key={category} value={category}>{category}</option>)}</select><select aria-label="Hạng mục có sẵn" value={catalogItemId} onChange={(event) => setCatalogItemId(event.target.value)} disabled={saving || !categoryItems.length}><option value="">Chọn hạng mục</option>{categoryItems.map((item) => <option key={item.catalog_id} value={item.catalog_id}>{item.name} · {formatCurrency(item.price)}</option>)}</select><button type="button" className="button secondary" onClick={addCatalogItem} disabled={saving || !selectedCatalogItem}><Plus size={14} /> Thêm</button></div><small>Giá linh kiện được kiểm tra lại từ danh mục khi lưu báo giá.</small></section>}
    <div className="quote-editor-list"><div className="quote-editor-labels"><span>Hạng mục</span><span>Số lượng</span><span>Đơn giá</span><span>Thành tiền</span><span /></div>{items.map((item) => <div className="quote-editor-row" key={item.id}><input aria-label="Tên hạng mục" value={item.name} onChange={(event) => update(item.id, 'name', event.target.value)} placeholder="Tên linh kiện hoặc dịch vụ" required maxLength="200" disabled={saving} /><input aria-label="Số lượng" type="number" min="1" max="100" value={item.quantity} onChange={(event) => update(item.id, 'quantity', event.target.value)} required disabled={saving} /><input aria-label="Đơn giá" type="number" min="0" step="0.01" value={item.price} onChange={(event) => update(item.id, 'price', event.target.value)} placeholder="0" required disabled={saving} /><strong>{formatCurrency((Number(item.quantity) || 0) * (Number(item.price) || 0))}</strong><button className="quote-remove" type="button" onClick={() => removeItem(item.id)} aria-label="Xóa hạng mục" disabled={saving || items.length === 1}><Trash2 size={15} /></button></div>)}</div>
    {error && <p className="quote-status-note" role="alert">{error}</p>}<div className="quote-editor-total"><span>Tổng báo giá</span><strong>{formatCurrency(total)}</strong></div><p className="quote-status-note">Lưu báo giá sẽ gửi các hạng mục cho khách hàng duyệt.</p><button className="home-button" type="submit" disabled={saving}>{saving ? 'Đang lưu báo giá…' : 'Lưu và gửi báo giá'}</button>
  </form>;
}
