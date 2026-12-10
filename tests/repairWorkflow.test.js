import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canApproveRepairQuote,
  canRejectRepairQuote,
  canSaveRepairQuote,
  REPAIR_PROGRESS_ACTIONS,
} from '../src/utils/repairWorkflow.js';

test('technician progress actions follow the repair lifecycle', () => {
  assert.deepEqual(REPAIR_PROGRESS_ACTIONS.received, {
    nextStatus: 'diagnosing',
    label: 'Bắt đầu kiểm tra',
  });
  assert.deepEqual(REPAIR_PROGRESS_ACTIONS.repairing, {
    nextStatus: 'completed',
    label: 'Đánh dấu đã sửa xong',
  });
  assert.deepEqual(REPAIR_PROGRESS_ACTIONS.completed, {
    nextStatus: 'delivered',
    label: 'Xác nhận đã bàn giao',
  });
  assert.equal(REPAIR_PROGRESS_ACTIONS.pending_approval, undefined);
  assert.equal(REPAIR_PROGRESS_ACTIONS.delivered, undefined);
});

test('technician can prepare a quote only after diagnosis', () => {
  assert.equal(canSaveRepairQuote('diagnosing'), true);
  for (const status of ['received', 'pending_approval', 'repairing', 'completed', 'delivered']) {
    assert.equal(canSaveRepairQuote(status), false, `${status} must not open quote editing`);
  }
});

test('customer can approve only a submitted quote', () => {
  assert.equal(canApproveRepairQuote('pending_approval'), true);
  for (const status of ['received', 'diagnosing', 'repairing', 'completed', 'delivered']) {
    assert.equal(canApproveRepairQuote(status), false, `${status} must not allow quote approval`);
  }
});

test('core lifecycle runs intake, diagnosis, quote approval, repair, completion, and delivery in order', () => {
  const observed = ['received'];
  let status = 'received';

  status = REPAIR_PROGRESS_ACTIONS[status].nextStatus;
  observed.push(status);
  assert.equal(canSaveRepairQuote(status), true);

  status = 'pending_approval';
  observed.push(status);
  assert.equal(canApproveRepairQuote(status), true);

  status = 'repairing';
  observed.push(status);
  status = REPAIR_PROGRESS_ACTIONS[status].nextStatus;
  observed.push(status);
  status = REPAIR_PROGRESS_ACTIONS[status].nextStatus;
  observed.push(status);

  assert.deepEqual(observed, ['received', 'diagnosing', 'pending_approval', 'repairing', 'completed', 'delivered']);
});

test('customer can reject a submitted quote and technician can confirm device return', () => {
  assert.equal(canRejectRepairQuote('pending_approval'), true);
  for (const status of ['received', 'diagnosing', 'repairing', 'completed', 'delivered', 'rejected']) {
    assert.equal(canRejectRepairQuote(status), false, `${status} must not allow quote rejection`);
  }
  assert.deepEqual(REPAIR_PROGRESS_ACTIONS.rejected, {
    nextStatus: 'delivered',
    label: 'Xác nhận đã trả máy',
  });
});
