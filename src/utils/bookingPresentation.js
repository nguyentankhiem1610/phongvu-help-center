export const BOOKING_STATUS_LABELS = {
  pending: 'Chờ tiếp nhận',
  confirmed: 'Đã xác nhận',
  in_progress: 'Đang xử lý',
  quoted: 'Chờ báo giá',
  approved: 'Đã duyệt',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
};

export const BOOKING_STATUS_TONES = {
  pending: 'blue',
  confirmed: 'blue',
  in_progress: 'amber',
  quoted: 'purple',
  approved: 'purple',
  completed: 'green',
  cancelled: 'gray',
};

export const BOOKING_STATUS_OPTIONS = Object.entries(BOOKING_STATUS_LABELS);

export const REPAIR_STATUS_LABELS = {
  received: 'Chờ tiếp nhận',
  diagnosing: 'Đang kiểm tra',
  pending_approval: 'Chờ báo giá',
  repairing: 'Đang sửa chữa',
  completed: 'Hoàn tất',
  delivered: 'Đã bàn giao',
  rejected: 'Từ chối sửa · Chờ lấy máy',
};

export const REPAIR_STATUS_TONES = {
  received: 'blue',
  diagnosing: 'amber',
  pending_approval: 'purple',
  repairing: 'amber',
  completed: 'green',
  delivered: 'green',
  rejected: 'red',
};
