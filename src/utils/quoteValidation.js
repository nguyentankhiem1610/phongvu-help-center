export function validateQuoteItems(items) {
  if (!Array.isArray(items) || items.length < 1) {
    return 'Báo giá cần có ít nhất một hạng mục.';
  }

  for (const item of items) {
    if (!String(item.name ?? '').trim()) {
      return 'Tên hạng mục không được để trống.';
    }

    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity <= 0 || quantity > 100) {
      return 'Số lượng phải là số nguyên từ 1 đến 100.';
    }

    if (String(item.price ?? '').trim() === '') {
      return 'Vui lòng nhập đơn giá cho từng hạng mục.';
    }
    const price = Number(item.price);
    if (!Number.isFinite(price) || price < 0) {
      return 'Đơn giá phải là số từ 0 trở lên.';
    }
  }

  return '';
}
