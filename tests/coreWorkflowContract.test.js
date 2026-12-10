import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('intake RPC creates an assigned repair order and writes the booking event', async () => {
  const sql = await read('../supabase/07_admin_create_repair_order.sql');
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.admin_create_repair_order/);
  assert.match(sql, /private\.current_role\(\) IS DISTINCT FROM 'admin'/);
  assert.match(sql, /role = 'technician'[\s\S]*?is_active/);
  assert.match(sql, /booking_id,[\s\S]*?technician_id,[\s\S]*?received_by/);
  assert.match(sql, /status = 'in_progress'/);
  assert.match(sql, /INSERT INTO public\.service_events/);
});

test('quote, approval, and technician progress RPCs enforce role and assignment boundaries', async () => {
  const sql = await read('../supabase/08_technician_quotes_and_progress.sql');
  assert.match(sql, /FUNCTION public\.technician_save_repair_quote/);
  assert.match(sql, /private\.current_role\(\) IS DISTINCT FROM 'technician'/);
  assert.match(sql, /technician_id = auth\.uid\(\)/);
  assert.match(sql, /jsonb_array_length\(p_items\)/);
  assert.match(sql, /sum\(line_total\)/);
  assert.match(sql, /status = 'pending_approval'/);

  assert.match(sql, /FUNCTION public\.customer_approve_repair_quote/);
  assert.match(sql, /private\.current_role\(\) IS DISTINCT FROM 'customer'/);
  assert.match(sql, /customer_id = auth\.uid\(\)/);
  assert.match(sql, /SET status = 'repairing', quote_approved_by = auth\.uid\(\)/);

  assert.match(sql, /FUNCTION public\.technician_update_repair_status/);
  assert.match(sql, /v_order\.status = 'received' AND p_new_status = 'diagnosing'/);
  assert.match(sql, /v_order\.status = 'repairing' AND p_new_status = 'completed'/);
  assert.match(sql, /v_order\.status = 'completed' AND p_new_status = 'delivered'/);
  assert.match(sql, /INSERT INTO public\.service_events/);
});

test('frontend RPC calls match installed database functions', async () => {
  const [adminPage, technicianPage, bookingService, intakeSql, workflowSql] = await Promise.all([
    read('../src/features/admin/pages/AdminBookingsPage.jsx'),
    read('../src/features/technician/pages/TechnicianJobsPage.jsx'),
    read('../src/features/booking/services/bookingService.js'),
    read('../supabase/07_admin_create_repair_order.sql'),
    read('../supabase/08_technician_quotes_and_progress.sql'),
  ]);

  assert.match(adminPage, /rpc\('admin_create_repair_order'/);
  assert.match(intakeSql, /FUNCTION public\.admin_create_repair_order/);
  assert.match(technicianPage, /rpc\('technician_update_repair_status'/);
  assert.match(technicianPage, /rpc\('technician_save_repair_quote'/);
  assert.match(workflowSql, /FUNCTION public\.technician_update_repair_status/);
  assert.match(workflowSql, /FUNCTION public\.technician_save_repair_quote/);
  assert.match(bookingService, /rpc\('customer_approve_repair_quote'/);
  assert.match(workflowSql, /FUNCTION public\.customer_approve_repair_quote/);
});

test('clients cannot bypass RPCs by directly editing quote rows or repair status', async () => {
  const sql = await read('../supabase/08_technician_quotes_and_progress.sql');
  assert.match(sql, /REVOKE UPDATE \(status, total_amount,[^\n]+\)\s+ON TABLE public\.repair_orders FROM authenticated/);
  assert.match(sql, /REVOKE INSERT, UPDATE, DELETE ON TABLE public\.repair_order_details FROM authenticated/);
});

test('reject quote RPC validates customer ownership, future pickup schedule, and return delivery', async () => {
  const [rejectSql, bookingService, trackingPage] = await Promise.all([
    read('../supabase/14_customer_reject_quote_and_pickup.sql'),
    read('../src/features/booking/services/bookingService.js'),
    read('../src/features/tracking/pages/TrackingPage.jsx'),
  ]);

  assert.match(rejectSql, /CREATE OR REPLACE FUNCTION public\.customer_reject_repair_quote/);
  assert.match(rejectSql, /private\.current_role\(\) IS DISTINCT FROM 'customer'/);
  assert.match(rejectSql, /p_pickup_scheduled_at IS NULL OR p_pickup_scheduled_at <= now\(\)/);
  assert.match(rejectSql, /v_order\.status IN \('completed', 'rejected'\) AND p_new_status = 'delivered'/);
  assert.match(bookingService, /rpc\('customer_reject_repair_quote'/);
  assert.match(trackingPage, /rejectRepairQuote/);
  assert.match(trackingPage, /Từ chối sửa chữa & hẹn lấy lại máy/);
});
