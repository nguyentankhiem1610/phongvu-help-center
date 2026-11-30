import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Box, ImagePlus, Pencil, Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';
import { requireSupabase } from '../../../services/supabase';

const categories = ['Linh kiện', 'Bộ nhớ', 'Lưu trữ', 'Bảo dưỡng'];
const emptyForm = { name: '', category: 'Linh kiện', quantity: '', price: '', image_url: '', image_source_url: '' };
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxImageSize = 5 * 1024 * 1024;

function stockState(quantity) {
  if (quantity <= 0) return { label: 'Hết hàng', tone: 'red' };
  if (quantity <= 3) return { label: 'Sắp hết', tone: 'amber' };
  return { label: 'Còn hàng', tone: 'green' };
}

export default function AdminPartsPage() {
  const [parts, setParts] = useState([]);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingPartId, setEditingPartId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadParts = useCallback(async () => {
    setLoading(true);
    const { data, error: loadError } = await requireSupabase().from('components')
      .select('id, code, name, category, unit_price, stock_quantity, warranty_months, image_url, image_source_url, is_active')
      .order('name');
    if (loadError) setError(loadError.message);
    else { setParts(data || []); setError(''); }
    setLoading(false);
  }, []);

  useEffect(() => { void loadParts(); }, [loadParts]);

  const filtered = useMemo(() => parts.filter((part) => {
    const text = `${part.code} ${part.name} ${part.category}`.toLowerCase();
    return text.includes(query.toLowerCase()) && (filter === 'all' || part.category === filter);
  }), [parts, query, filter]);

  const openCreateForm = () => {
    setEditingPartId(null);
    setForm(emptyForm);
    setImageFile(null);
    setError('');
    setMessage('');
    setShowForm(true);
  };

  const openEditForm = (part) => {
    setEditingPartId(part.id);
    setForm({
      name: part.name || '',
      category: part.category || 'Linh kiện',
      quantity: String(part.stock_quantity ?? 0),
      price: String(part.unit_price ?? 0),
      image_url: part.image_url || '',
      image_source_url: part.image_source_url || '',
    });
    setImageFile(null);
    setError('');
    setMessage('');
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingPartId(null);
    setForm(emptyForm);
    setImageFile(null);
  };

  const savePart = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) { setError('Hãy nhập tên linh kiện.'); return; }

    const quantity = Number(form.quantity);
    const price = Number(form.price);
    if (!Number.isInteger(quantity) || quantity < 0) { setError('Số lượng tồn phải là số nguyên từ 0 trở lên.'); return; }
    if (!Number.isFinite(price) || price < 0) { setError('Đơn giá phải là số từ 0 trở lên.'); return; }

    if (imageFile && !allowedImageTypes.includes(imageFile.type)) {
      setError('Ảnh phải có định dạng JPEG, PNG hoặc WebP.');
      return;
    }
    if (imageFile && imageFile.size > maxImageSize) {
      setError('Ảnh không được lớn hơn 5 MB.');
      return;
    }

    setSaving(true);
    setError('');
    setMessage('');
    const client = requireSupabase();
    let uploadedImagePath = null;

    try {
      let imageUrl = form.image_url.trim() || null;
      if (imageFile) {
        const extension = imageFile.type.split('/')[1].replace('jpeg', 'jpg');
        uploadedImagePath = `components/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await client.storage.from('component-images').upload(uploadedImagePath, imageFile, {
          cacheControl: '3600',
          contentType: imageFile.type,
          upsert: false,
        });
        if (uploadError) throw new Error(`Không tải được ảnh lên Supabase Storage: ${uploadError.message}`);
        imageUrl = client.storage.from('component-images').getPublicUrl(uploadedImagePath).data.publicUrl;
      }

      const payload = {
        name: form.name.trim(),
        category: form.category,
        stock_quantity: quantity,
        unit_price: price,
        image_url: imageUrl,
        image_source_url: imageFile ? null : (form.image_source_url.trim() || null),
      };

      const result = editingPartId
        ? await client.from('components').update(payload).eq('id', editingPartId).select('id').maybeSingle()
        : await client.from('components').insert({
          ...payload,
          code: `PT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
          warranty_months: 12,
        });

      if (result.error) throw result.error;
      if (editingPartId && !result.data) throw new Error('Không tìm thấy linh kiện để cập nhật. Hãy tải lại danh sách.');

      setMessage(editingPartId ? 'Thông tin linh kiện đã được cập nhật trên Supabase.' : 'Linh kiện đã được lưu trên Supabase.');
      closeForm();
      await loadParts();
    } catch (saveError) {
      if (uploadedImagePath) await client.storage.from('component-images').remove([uploadedImagePath]);
      setError(saveError.message || 'Không thể lưu linh kiện.');
    } finally {
      setSaving(false);
    }
  };

  const lowStockCount = parts.filter((part) => part.stock_quantity > 0 && part.stock_quantity <= 3).length;
  const outOfStockCount = parts.filter((part) => part.stock_quantity === 0).length;
  const formCategories = categories.includes(form.category) ? categories : [form.category, ...categories];

  return <div className="workspace-page"><PageHeading eyebrow="KHO VẬT TƯ" title="Quản lý linh kiện" description="Danh mục, tồn kho, đơn giá và hình ảnh được lưu trong Supabase." action={<button className="home-button" onClick={openCreateForm} disabled={showForm}><Plus size={17} /> Thêm linh kiện</button>} />
    <div className="workspace-stat-grid"><article className="workspace-stat"><div className="workspace-stat-icon"><Box size={19} /></div><div className="workspace-stat-copy"><span>Mã linh kiện</span><strong>{parts.length}</strong><small>Trong danh mục</small></div></article><article className="workspace-stat tone-amber"><div className="workspace-stat-icon"><AlertTriangle size={19} /></div><div className="workspace-stat-copy"><span>Sắp hết hàng</span><strong>{lowStockCount}</strong><small>Cần theo dõi bổ sung</small></div></article><article className="workspace-stat tone-red"><div className="workspace-stat-icon"><SlidersHorizontal size={19} /></div><div className="workspace-stat-copy"><span>Hết hàng</span><strong>{outOfStockCount}</strong><small>Không còn tồn kho</small></div></article></div>
    {showForm && <form className="inline-create-form parts-edit-form" onSubmit={savePart}>
      <div className="parts-edit-heading"><div><strong>{editingPartId ? 'Chỉnh sửa linh kiện' : 'Thêm linh kiện'}</strong><small>{editingPartId ? 'Cập nhật thông tin, giá và ảnh.' : 'Nhập thông tin, đơn giá và ảnh cho linh kiện mới.'}</small></div><button type="button" className="parts-form-close" onClick={closeForm} aria-label="Đóng biểu mẫu" disabled={saving}><X size={17} /></button></div>
      <label>Tên linh kiện<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength="160" disabled={saving} /></label>
      <label>Danh mục<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} disabled={saving}>{formCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
      <label>Số lượng<input type="number" min="0" step="1" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} required disabled={saving} /></label>
      <label>Đơn giá (VND)<input type="number" min="0" step="0.01" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required disabled={saving} /></label>
      <label>Tải ảnh từ máy<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] || null)} disabled={saving} /></label>
      {imageFile && <p className="upload-file-note">Đã chọn: {imageFile.name}</p>}
      <label>Hoặc URL ảnh<input type="url" value={form.image_url} onChange={(event) => { setImageFile(null); setForm({ ...form, image_url: event.target.value }); }} placeholder="https://…" maxLength="1000" disabled={saving} /></label>
      <label>URL nguồn ảnh<input type="url" value={form.image_source_url} onChange={(event) => setForm({ ...form, image_source_url: event.target.value })} placeholder="https://…" maxLength="1000" disabled={saving} /></label>
      {form.image_url && <div className="parts-current-image"><img className="part-image-thumb" src={form.image_url} alt="Ảnh linh kiện hiện tại" /><small>{imageFile ? 'Ảnh hiện tại sẽ được thay bằng file đã chọn.' : 'Xóa URL ảnh rồi lưu để bỏ ảnh hiện tại.'}</small></div>}
      <small className="parts-image-help"><ImagePlus size={14} /> JPEG, PNG hoặc WebP, tối đa 5 MB. Có thể dùng URL ảnh thay cho upload.</small>
      {error && <p className="role-feedback error" role="alert">{error}</p>}
      <div className="parts-form-actions"><button className="home-button" type="submit" disabled={saving}>{saving ? 'Đang lưu…' : editingPartId ? 'Lưu thay đổi' : 'Lưu linh kiện'}</button><button className="button secondary" type="button" onClick={closeForm} disabled={saving}>Hủy</button></div>
    </form>}
    <section className="workspace-panel">{error && !showForm && <p className="role-feedback error" role="alert">{error}</p>}{message && <p className="role-feedback success" role="status">{message}</p>}<div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm tên hoặc mã linh kiện" /></label><label className="toolbar-select"><SlidersHorizontal size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">Tất cả danh mục</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><button className="button secondary" onClick={() => void loadParts()}>Làm mới</button></div>
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Ảnh</th><th>Mã</th><th>Tên linh kiện</th><th>Danh mục</th><th>Tồn kho</th><th>Đơn giá</th><th>Tình trạng</th><th>Thao tác</th></tr></thead><tbody>{filtered.map((part) => { const stock = stockState(part.stock_quantity); return <tr key={part.id}><td><img className="part-image-thumb" src={part.image_url || '/laptop-care.svg'} alt={part.name} loading="lazy" />{part.image_source_url && <a className="image-credit" href={part.image_source_url} target="_blank" rel="noreferrer">Nguồn ảnh</a>}</td><td><strong className="table-code">{part.code}</strong></td><td><strong>{part.name}</strong></td><td>{part.category}</td><td><strong>{part.stock_quantity}</strong> <small>cái</small></td><td>{Number(part.unit_price).toLocaleString('vi-VN')}đ</td><td><StatusPill tone={stock.tone}>{stock.label}</StatusPill></td><td><button className="button secondary parts-edit-button" onClick={() => openEditForm(part)}><Pencil size={14} /> Chỉnh sửa</button></td></tr>; })}</tbody></table>{loading && <div className="table-no-results">Đang tải linh kiện từ Supabase…</div>}{!loading && !error && !filtered.length && <div className="table-no-results">Chưa có linh kiện phù hợp.</div>}</div><div className="table-footer">Hiển thị {filtered.length} linh kiện</div></section>
  </div>;
}
