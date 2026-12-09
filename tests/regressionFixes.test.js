import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { getAuthErrorMessage } from '../src/utils/authErrors.js';
import { validateQuoteItems } from '../src/utils/quoteValidation.js';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('Supabase Auth errors map common failures to Vietnamese messages', () => {
  assert.match(getAuthErrorMessage({ message: 'Invalid login credentials' }), /Email hoặc mật khẩu/);
  assert.match(getAuthErrorMessage({ code: 'email_not_confirmed' }), /Email chưa được xác nhận/);
  assert.match(getAuthErrorMessage({ message: 'User already registered' }), /đã được đăng ký/);
  assert.match(getAuthErrorMessage({ message: 'Password should be at least 8 characters' }), /Mật khẩu chưa đủ mạnh/);
  assert.match(getAuthErrorMessage({ message: 'Too many requests' }), /quá nhiều lần/);
  assert.match(getAuthErrorMessage(new TypeError('Failed to fetch')), /kết nối mạng/);
  assert.match(getAuthErrorMessage({ message: 'unrecognized backend error' }), /Không thể xác thực tài khoản/);
});

test('login, registration, and password reset display translated Supabase errors', async () => {
  const [loginPage, registerPage, resetPage] = await Promise.all([
    read('../src/features/auth/pages/LoginPage.jsx'),
    read('../src/features/auth/pages/RegisterPage.jsx'),
    read('../src/features/auth/pages/ResetPasswordPage.jsx'),
  ]);

  for (const page of [loginPage, registerPage, resetPage]) {
    assert.match(page, /getAuthErrorMessage/);
  }
  assert.match(registerPage, /getAuthErrorMessage\(authError\)/);
  assert.doesNotMatch(loginPage, /setMessage\(error\.message/);
  assert.doesNotMatch(registerPage, /setMessage\(error\.message/);
  assert.doesNotMatch(resetPage, /setError\(updateError\.message/);
});

test('quote validation rejects blank names, empty or negative prices, and nonpositive quantities', () => {
  const validItem = { name: 'Linh kiện', quantity: 1, price: '0' };
  assert.match(validateQuoteItems([{ ...validItem, name: '  ' }]), /Tên hạng mục/);
  assert.match(validateQuoteItems([{ ...validItem, quantity: '0' }]), /Số lượng/);
  assert.match(validateQuoteItems([{ ...validItem, quantity: '-1' }]), /Số lượng/);
  assert.match(validateQuoteItems([{ ...validItem, price: '' }]), /đơn giá/);
  assert.match(validateQuoteItems([{ ...validItem, price: '-0.01' }]), /Đơn giá/);
  assert.equal(validateQuoteItems([validItem]), '');
});

test('quote RPC validates fields and uses active catalog component prices with existing permissions', async () => {
  const sql = await read('../supabase/12_quote_validation_and_messages.sql');
  assert.match(sql, /CREATE OR REPLACE FUNCTION public\.technician_save_repair_quote/);
  assert.match(sql, /item\.quantity IS NULL OR item\.quantity <= 0/);
  assert.match(sql, /item\.unit_price IS NULL OR item\.unit_price < 0/);
  assert.match(sql, /length\(btrim\(item\.item_name\)\) = 0/);
  assert.match(sql, /USING ERRCODE = '22023'/);
  assert.match(sql, /component_id, item_name, quantity, unit_price/);
  assert.match(sql, /coalesce\(component\.unit_price, item\.unit_price\)/);
  assert.match(sql, /component\.id = item\.component_id AND component\.is_active/);
  assert.match(sql, /REVOKE ALL ON FUNCTION public\.technician_save_repair_quote\(uuid, jsonb\) FROM PUBLIC, anon, authenticated/);
  assert.match(sql, /GRANT EXECUTE ON FUNCTION public\.technician_save_repair_quote\(uuid, jsonb\) TO authenticated/);
  assert.match(sql, /to_char\(round\(v_total\), 'FM999,999,999,999,999,990'\)/);
  assert.doesNotMatch(sql, /v_total::text/);
});

test('technician quote editor sends selected component IDs for server price lookup', async () => {
  const [technicianPage, editor] = await Promise.all([
    read('../src/features/technician/pages/TechnicianJobsPage.jsx'),
    read('../src/components/business/QuoteEditor.jsx'),
  ]);
  assert.match(technicianPage, /component_id: component\.id/);
  assert.match(technicianPage, /component_id: Number\(item\.component_id\)/);
  assert.match(editor, /component_id: selectedCatalogItem\.component_id/);
  assert.match(editor, /validateQuoteItems\(items\)/);
});

test('invalid tracking searches clear results from the previous lookup before returning an error', async () => {
  const trackingPage = await read('../src/features/tracking/pages/TrackingPage.jsx');
  const clearBookingIndex = trackingPage.indexOf('setBooking(null);');
  const clearMatchesIndex = trackingPage.indexOf('setMatchingBookings([]);');
  const firstInvalidInputIndex = trackingPage.indexOf("if (!searchValue)");
  assert.ok(clearBookingIndex >= 0 && clearBookingIndex < firstInvalidInputIndex);
  assert.ok(clearMatchesIndex >= 0 && clearMatchesIndex < firstInvalidInputIndex);
  assert.ok(trackingPage.indexOf('setSearched(true);') < firstInvalidInputIndex);
});

test('report chart renders count ticks vertically to the left of the booking bars', async () => {
  const [reportPage, styles] = await Promise.all([
    read('../src/features/admin/pages/AdminReportsPage.jsx'),
    read('../src/styles/workspace-ui.css'),
  ]);
  assert.match(reportPage, /report-chart-body"><div className="report-axis"[\s\S]*?className="report-bar-chart"/);
  assert.match(styles, /\.report-chart-body\{display:grid;grid-template-columns:26px minmax\(0,1fr\)/);
  assert.match(styles, /\.report-axis\{display:flex;flex-direction:column/);
});
