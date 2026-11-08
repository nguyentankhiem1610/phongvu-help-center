export const STATUSES = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  QUOTED: 'quoted',
  APPROVED: 'approved',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const STATUS_LABELS = {
  [STATUSES.PENDING]: 'Chờ xử lý',
  [STATUSES.CONFIRMED]: 'Đã xác nhận',
  [STATUSES.IN_PROGRESS]: 'Đang xử lý',
  [STATUSES.QUOTED]: 'Đã báo giá',
  [STATUSES.APPROVED]: 'Đã duyệt',
  [STATUSES.COMPLETED]: 'Hoàn thành',
  [STATUSES.CANCELLED]: 'Đã hủy',
};

