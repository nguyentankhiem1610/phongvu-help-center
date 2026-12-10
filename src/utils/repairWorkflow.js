export const REPAIR_PROGRESS_ACTIONS = Object.freeze({
  received: Object.freeze({ nextStatus: 'diagnosing', label: 'Bắt đầu kiểm tra' }),
  repairing: Object.freeze({ nextStatus: 'completed', label: 'Đánh dấu đã sửa xong' }),
  completed: Object.freeze({ nextStatus: 'delivered', label: 'Xác nhận đã bàn giao' }),
  rejected: Object.freeze({ nextStatus: 'delivered', label: 'Xác nhận đã trả máy' }),
});

export function canSaveRepairQuote(status) {
  return status === 'diagnosing';
}

export function canApproveRepairQuote(status) {
  return status === 'pending_approval';
}

export function canRejectRepairQuote(status) {
  return status === 'pending_approval';
}
