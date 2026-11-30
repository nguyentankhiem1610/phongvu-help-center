import { useCallback, useEffect, useRef, useState } from 'react';
import { ImagePlus, Laptop, Pencil, Plus, Save, X } from 'lucide-react';
import { PageHeading } from '../../../components/common/WorkspaceUI';
import { requireSupabase } from '../../../services/supabase';

const emptyForm = { brand: '', model_name: '', image_url: '', image_source_url: '' };
const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp'];
const maxImageSize = 5 * 1024 * 1024;

function ImagePreview({ previewUrl, imageUrl, alt }) {
  return <img
    className="laptop-admin-image"
    src={previewUrl || imageUrl || '/laptop-care.svg'}
    alt={alt}
    onError={(event) => { event.currentTarget.onerror = null; event.currentTarget.src = '/laptop-care.svg'; }}
  />;
}

export default function AdminLaptopsPage() {
  const [laptops, setLaptops] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const previewUrlRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadLaptops = useCallback(async () => {
    const { data, error: loadError } = await requireSupabase().from('popular_laptops')
      .select('id, brand, model_name, image_url, image_source_url, is_active')
      .order('brand').order('model_name');
    if (loadError) setError(loadError.message || 'Không tải được danh sách laptop.');
    else { setLaptops(data || []); setError(''); }
    setLoading(false);
  }, []);

  useEffect(() => { void loadLaptops(); }, [loadLaptops]);
  useEffect(() => () => { if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current); }, []);

  const clearSelectedImage = () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = null;
    setPreviewUrl('');
    setImageFile(null);
  };

  const selectImageFile = (event) => {
    const file = event.target.files?.[0] || null;
    clearSelectedImage();
    if (file) {
      previewUrlRef.current = URL.createObjectURL(file);
      setPreviewUrl(previewUrlRef.current);
      setImageFile(file);
    }
  };

  const startCreate = () => {
    setEditingId('new');
    setForm(emptyForm);
    clearSelectedImage();
    setError('');
    setMessage('');
  };

  const startEdit = (laptop) => {
    setEditingId(laptop.id);
    setForm({ brand: laptop.brand, model_name: laptop.model_name, image_url: laptop.image_url || '', image_source_url: laptop.image_source_url || '' });
    clearSelectedImage();
    setError('');
    setMessage('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    clearSelectedImage();
    setError('');
  };

  const saveLaptop = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    const client = requireSupabase();
    let imageUrl = form.image_url.trim() || null;
    let uploadedImagePath = null;

    if (imageFile) {
      if (!allowedImageTypes.includes(imageFile.type)) {
        setError('Ảnh phải có định dạng JPEG, PNG hoặc WebP.');
        setSaving(false);
        return;
      }
      if (imageFile.size > maxImageSize) {
        setError('Ảnh không được lớn hơn 5 MB.');
        setSaving(false);
        return;
      }

      const extension = imageFile.type.split('/')[1].replace('jpeg', 'jpg');
      uploadedImagePath = `laptops/${crypto.randomUUID()}.${extension}`;
      const { error: uploadError } = await client.storage.from('catalog-images').upload(uploadedImagePath, imageFile, {
        cacheControl: '3600',
        contentType: imageFile.type,
        upsert: false,
      });
      if (uploadError) {
        setError(`Không tải được ảnh lên Supabase Storage: ${uploadError.message}`);
        setSaving(false);
        return;
      }
      imageUrl = client.storage.from('catalog-images').getPublicUrl(uploadedImagePath).data.publicUrl;
    }

    const values = {
      brand: form.brand.trim(),
      model_name: form.model_name.trim(),
      image_url: imageUrl,
      image_source_url: imageFile ? null : (form.image_source_url.trim() || null),
    };
    const result = editingId === 'new'
      ? await client.from('popular_laptops').insert({ ...values, is_active: true })
      : await client.from('popular_laptops').update(values).eq('id', editingId);

    if (result.error) {
      if (uploadedImagePath) await client.storage.from('catalog-images').remove([uploadedImagePath]);
      setError(result.error.message || 'Không thể lưu sản phẩm laptop.');
    } else {
      setMessage(`Đã lưu ảnh cho ${values.brand} ${values.model_name}.`);
      setEditingId(null);
      clearSelectedImage();
      setForm(emptyForm);
      await loadLaptops();
    }
    setSaving(false);
  };

  return <div className="workspace-page">
    <PageHeading
      eyebrow="NỘI DUNG TRANG CHỦ"
      title="Hình ảnh laptop"
      description="Thêm hoặc cập nhật ảnh sản phẩm hiển thị trên trang chủ."
      action={<button className="home-button" onClick={startCreate}><Plus size={17} /> Thêm mẫu laptop</button>}
    />
    {error && <p className="role-feedback error" role="alert">{error}</p>}
    {message && <p className="role-feedback success" role="status">{message}</p>}
    {editingId === 'new' && <form className="laptop-image-form workspace-panel" onSubmit={saveLaptop}>
      <div className="laptop-image-form-heading"><div><span className="workspace-eyebrow">SẢN PHẨM MỚI</span><h2>Thêm mẫu laptop</h2></div><button className="button secondary" type="button" onClick={cancelEdit} aria-label="Đóng biểu mẫu"><X size={16} /></button></div>
      <div className="laptop-image-fields"><label>Thương hiệu<input value={form.brand} onChange={(event) => setForm({ ...form, brand: event.target.value })} required maxLength="100" placeholder="Ví dụ: ASUS" /></label><label>Tên mẫu<input value={form.model_name} onChange={(event) => setForm({ ...form, model_name: event.target.value })} required maxLength="160" placeholder="Ví dụ: Zenbook 14" /></label></div>
      <ImagePreview previewUrl={previewUrl} imageUrl={form.image_url} alt={`${form.brand} ${form.model_name}`} />
      <div className="laptop-image-fields"><label>Upload ảnh từ máy<input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectImageFile} /></label><label>Hoặc URL ảnh<input type="url" value={form.image_url} onChange={(event) => { setForm({ ...form, image_url: event.target.value }); clearSelectedImage(); }} placeholder="https://…" maxLength="1000" /></label><label className="laptop-image-source">URL nguồn ảnh / ghi công<input type="url" value={form.image_source_url} onChange={(event) => setForm({ ...form, image_source_url: event.target.value })} placeholder="https://…" maxLength="1000" /></label></div>
      <p className="upload-file-note">JPEG, PNG hoặc WebP, tối đa 5 MB. Có thể dán URL ảnh thay cho upload.</p>
      <div className="laptop-image-actions"><button className="home-button" type="submit" disabled={saving}><Save size={16} />{saving ? 'Đang lưu…' : 'Lưu sản phẩm'}</button><button className="button secondary" type="button" onClick={cancelEdit} disabled={saving}>Hủy</button></div>
    </form>}
    <section className="laptop-admin-grid" aria-label="Danh sách laptop trên trang chủ">
      {laptops.map((laptop) => <article className="laptop-admin-card" key={laptop.id}>
        {editingId === laptop.id ? <form className="laptop-image-form" onSubmit={saveLaptop}>
          <div className="laptop-image-form-heading"><div><span className="workspace-eyebrow">CẬP NHẬT HÌNH ẢNH</span><h2>{laptop.brand} {laptop.model_name}</h2></div><button className="button secondary" type="button" onClick={cancelEdit} aria-label="Đóng biểu mẫu"><X size={16} /></button></div>
          <ImagePreview previewUrl={previewUrl} imageUrl={form.image_url} alt={`${laptop.brand} ${laptop.model_name}`} />
          <label>Upload ảnh từ máy<input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectImageFile} /></label>
          <label>Hoặc URL ảnh<input type="url" value={form.image_url} onChange={(event) => { setForm({ ...form, image_url: event.target.value }); clearSelectedImage(); }} placeholder="https://…" maxLength="1000" /></label>
          <label>URL nguồn ảnh / ghi công<input type="url" value={form.image_source_url} onChange={(event) => setForm({ ...form, image_source_url: event.target.value })} placeholder="https://…" maxLength="1000" /></label>
          <p className="upload-file-note">JPEG, PNG hoặc WebP, tối đa 5 MB. Để trống URL và không chọn file để gỡ ảnh.</p>
          <div className="laptop-image-actions"><button className="home-button" type="submit" disabled={saving}><Save size={16} />{saving ? 'Đang lưu…' : 'Lưu ảnh'}</button><button className="button secondary" type="button" onClick={cancelEdit} disabled={saving}>Hủy</button></div>
        </form> : <>
          <ImagePreview previewUrl="" imageUrl={laptop.image_url} alt={`${laptop.brand} ${laptop.model_name}`} />
          <div className="laptop-admin-card-copy"><span>{laptop.brand}</span><h2>{laptop.model_name}</h2>{laptop.image_url ? <small>Đã có ảnh</small> : <small className="laptop-image-empty"><ImagePlus size={13} /> Chưa thêm ảnh</small>}{laptop.image_source_url && <a className="image-credit" href={laptop.image_source_url} target="_blank" rel="noreferrer">Nguồn ảnh</a>}</div>
          <button className="button secondary laptop-admin-edit" onClick={() => startEdit(laptop)}><Pencil size={15} />{laptop.image_url ? 'Cập nhật ảnh' : 'Thêm ảnh'}</button>
        </>}
      </article>)}
    </section>
    {loading && <div className="table-no-results">Đang tải danh sách laptop…</div>}
    {!loading && !laptops.length && editingId !== 'new' && <section className="workspace-panel laptop-admin-empty"><Laptop size={24} /><h2>Chưa có mẫu laptop</h2><p>Thêm mẫu mới để hiển thị cùng hình ảnh trên trang chủ.</p></section>}
  </div>;
}
