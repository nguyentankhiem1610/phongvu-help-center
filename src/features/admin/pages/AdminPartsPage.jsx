import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Box, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { PageHeading, StatusPill } from '../../../components/common/WorkspaceUI';
import { requireSupabase } from '../../../services/supabase';

const categories = ['Linh kiện', 'Bộ nhớ', 'Lưu trữ', 'Bảo dưỡng'];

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
  const [form, setForm] = useState({ name: '', category: 'Linh kiện', quantity: '', price: '', image_url: '', image_source_url: '' });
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

  const addPart = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    const code = `PT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
    const client = requireSupabase();
    let imageUrl = form.image_url.trim() || null;
    let uploadedImagePath = null;

    if (imageFile) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(imageFile.type)) {
        setError('Ảnh phải có định dạng JPEG, PNG hoặc WebP.');
        setSaving(false);
        return;
      }
      if (imageFile.size > 5 * 1024 * 1024) {
        setError('Ảnh không được lớn hơn 5 MB.');
        setSaving(false);
        return;
      }

      const extension = imageFile.type.split('/')[1].replace('jpeg', 'jpg');
      uploadedImagePath = `components/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await client.storage.from('component-images').upload(uploadedImagePath, imageFile, {
        cacheControl: '3600',
        contentType: imageFile.type,
        upsert: false,
      });
      if (uploadError) {
        setError(`Không tải được ảnh lên Supabase Storage: ${uploadError.message}`);
        setSaving(false);
        return;
      }
      imageUrl = client.storage.from('component-images').getPublicUrl(uploadedImagePath).data.publicUrl;
    }

    const { error: insertError } = await requireSupabase().from('components').insert({
      code,
      name: form.name.trim(),
      category: form.category,
      stock_quantity: Number(form.quantity),
      unit_price: Number(form.price),
      warranty_months: 12,
      image_url: imageUrl,
      image_source_url: imageFile ? null : (form.image_source_url.trim() || null),
    });
    if (insertError) {
      if (uploadedImagePath) await client.storage.from('component-images').remove([uploadedImagePath]);
      setError(insertError.message);
    }
    else {
      setForm({ name: '', category: 'Linh kiện', quantity: '', price: '', image_url: '', image_source_url: '' });
      setImageFile(null);
      setShowForm(false);
      setMessage('Linh kiện đã được lưu trên Supabase.');
      await loadParts();
    }
    setSaving(false);
  };

  const lowStockCount = parts.filter((part) => part.stock_quantity > 0 && part.stock_quantity <= 3).length;
  const outOfStockCount = parts.filter((part) => part.stock_quantity === 0).length;

  return <div className="workspace-page"><PageHeading eyebrow="KHO VẬT TƯ" title="Quản lý linh kiện" description="Danh mục và tồn kho được lưu trong Supabase." action={<button className="home-button" onClick={() => setShowForm((open) => !open)}><Plus size={17} /> Thêm linh kiện</button>} />
    <div className="workspace-stat-grid"><article className="workspace-stat"><div className="workspace-stat-icon"><Box size={19} /></div><div className="workspace-stat-copy"><span>Mã linh kiện</span><strong>{parts.length}</strong><small>Trong danh mục</small></div></article><article className="workspace-stat tone-amber"><div className="workspace-stat-icon"><AlertTriangle size={19} /></div><div className="workspace-stat-copy"><span>Sắp hết hàng</span><strong>{lowStockCount}</strong><small>Cần theo dõi bổ sung</small></div></article><article className="workspace-stat tone-red"><div className="workspace-stat-icon"><SlidersHorizontal size={19} /></div><div className="workspace-stat-copy"><span>Hết hàng</span><strong>{outOfStockCount}</strong><small>Không còn tồn kho</small></div></article></div>
    {showForm && <form className="inline-create-form" onSubmit={addPart}><label>Tên linh kiện<input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required maxLength="160" /></label><label>Danh mục<select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><label>Số lượng<input type="number" min="0" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} required /></label><label>Đơn giá (VND)<input type="number" min="0" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} required /></label><label>Tải ảnh từ máy<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => setImageFile(event.target.files?.[0] || null)} /></label>{imageFile && <p className="upload-file-note">Đã chọn: {imageFile.name}</p>}<label>Hoặc URL ảnh<input type="url" value={form.image_url} onChange={(event) => setForm({ ...form, image_url: event.target.value })} placeholder="https://…" maxLength="1000" /></label><label>URL nguồn ảnh<input type="url" value={form.image_source_url} onChange={(event) => setForm({ ...form, image_source_url: event.target.value })} placeholder="https://commons.wikimedia.org/…" maxLength="1000" /></label><small>JPEG, PNG hoặc WebP, tối đa 5 MB. Ảnh tải lên được lưu ở Supabase Storage.</small><button className="home-button" type="submit" disabled={saving}>{saving ? 'Đang lưu…' : 'Lưu linh kiện'}</button></form>}
    <section className="workspace-panel">{error && <p className="role-feedback error" role="alert">{error}</p>}{message && <p className="role-feedback success" role="status">{message}</p>}<div className="workspace-list-toolbar"><label className="toolbar-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm tên hoặc mã linh kiện" /></label><label className="toolbar-select"><SlidersHorizontal size={15} /><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">Tất cả danh mục</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label><button className="button secondary" onClick={() => void loadParts()}>Làm mới</button></div>
      <div className="workspace-table-wrap"><table className="workspace-table"><thead><tr><th>Ảnh</th><th>Mã</th><th>Tên linh kiện</th><th>Danh mục</th><th>Tồn kho</th><th>Đơn giá</th><th>Tình trạng</th></tr></thead><tbody>{filtered.map((part) => { const stock = stockState(part.stock_quantity); return <tr key={part.id}><td><img className="part-image-thumb" src={part.image_url || '/laptop-care.svg'} alt={part.name} loading="lazy" />{part.image_source_url && <a className="image-credit" href={part.image_source_url} target="_blank" rel="noreferrer">Nguồn ảnh</a>}</td><td><strong className="table-code">{part.code}</strong></td><td><strong>{part.name}</strong></td><td>{part.category}</td><td><strong>{part.stock_quantity}</strong> <small>cái</small></td><td>{Number(part.unit_price).toLocaleString('vi-VN')}đ</td><td><StatusPill tone={stock.tone}>{stock.label}</StatusPill></td></tr>; })}</tbody></table>{loading && <div className="table-no-results">Đang tải linh kiện từ Supabase…</div>}{!loading && !error && !filtered.length && <div className="table-no-results">Chưa có linh kiện phù hợp.</div>}</div><div className="table-footer">Hiển thị {filtered.length} linh kiện</div></section>
  </div>;
}
