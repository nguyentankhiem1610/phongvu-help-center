import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { CONTACT_PHONE_PATTERN, isTimeSlotPast, isValidContactPhone } from '../src/utils/validators.js';

const read = (path) => readFile(new URL(path, import.meta.url), 'utf8');

test('PV-03: contact phone validator rejects non-numeric strings and accepts valid phones', () => {
  assert.equal(isValidContactPhone('0901234567'), true);
  assert.equal(isValidContactPhone('+84 901 234 567'), true);
  assert.equal(isValidContactPhone('028 3812-3456'), true);
  assert.equal(isValidContactPhone('abcdefghi'), false);
  assert.equal(isValidContactPhone('12345'), false);
  assert.equal(isValidContactPhone(''), false);
  assert.match('0901234567', new RegExp(CONTACT_PHONE_PATTERN));
  assert.doesNotMatch('abcdefghi', new RegExp(CONTACT_PHONE_PATTERN));
});

test('PV-01: ServicesPage derives search query from URL searchParams', async () => {
  const servicesPage = await read('../src/features/services/pages/ServicesPage.jsx');
  assert.match(servicesPage, /const query = searchParams\.get\('q'\) \|\| ''/);
  assert.doesNotMatch(servicesPage, /useState\(searchParams\.get\('q'\)/);
});

test('PV-02 & PV-05: LoginPage & Supabase client wire password reset and remember-me persistence', async () => {
  const [loginPage, resetPage, supabaseFile, routerFile] = await Promise.all([
    read('../src/features/auth/pages/LoginPage.jsx'),
    read('../src/features/auth/pages/ResetPasswordPage.jsx'),
    read('../src/services/supabase.js'),
    read('../src/app/router.jsx'),
  ]);

  assert.match(loginPage, /requestPasswordReset/);
  assert.match(loginPage, /checked=\{rememberMe\}/);
  assert.match(loginPage, /login\(form\.email, form\.password, \{ rememberMe \}\)/);
  assert.match(resetPage, /updatePassword/);
  assert.match(routerFile, /path:\s*'reset-password'/);
  assert.match(supabaseFile, /setAuthPersistence/);
  assert.match(supabaseFile, /sessionStorage/);
});

test('PV-04 & PV-06: BookingPage formats time slots cleanly and blocks past slots with DB trigger', async () => {
  const [bookingPage, scheduleSql] = await Promise.all([
    read('../src/features/booking/pages/BookingPage.jsx'),
    read('../supabase/11_booking_future_schedule.sql'),
  ]);

  const now = new Date('2026-12-07T11:30:00');
  assert.equal(isTimeSlotPast('2026-12-07', '08:00', now), true);
  assert.equal(isTimeSlotPast('2026-12-07', '10:00', now), true);
  assert.equal(isTimeSlotPast('2026-12-07', '13:00', now), false);
  assert.equal(isTimeSlotPast('2026-12-08', '08:00', now), false);

  assert.doesNotMatch(bookingPage, /\{time\}:00 –/);
  assert.match(bookingPage, /\{time\} – \{endHour\}:00/);
  assert.match(bookingPage, /isTimeSlotPast/);
  assert.match(bookingPage, /pattern=\{CONTACT_PHONE_PATTERN\}/);
  assert.match(scheduleSql, /CREATE OR REPLACE FUNCTION private\.validate_booking_schedule/);
  assert.match(scheduleSql, /BEFORE INSERT ON public\.bookings/);
});

test('PV-07: RequireRole preserves search and hash when redirecting to login', async () => {
  const requireRole = await read('../src/components/layout/RequireRole.jsx');
  assert.match(requireRole, /\$\{location\.pathname\}\$\{location\.search\}\$\{location\.hash\}/);
});

test('PV-08: Seed scripts have no orphaned in_progress or completed bookings without repair orders', async () => {
  const [seedSql, seedCustomersSql, adminBookings] = await Promise.all([
    read('../supabase/04_seed.sql'),
    read('../supabase/06_seed_customers.sql'),
    read('../src/features/admin/pages/AdminBookingsPage.jsx'),
  ]);

  assert.doesNotMatch(seedSql, /'in_progress'\)/);
  assert.doesNotMatch(seedSql, /'completed'\)/);
  assert.match(seedCustomersSql, /'PV-CUS-QUOC-01'[\s\S]*?'in_progress'\)/);
  assert.match(adminBookings, /Khôi phục về Đã xác nhận/);
});

test('PV-09: .gitignore tracks .env.example and package.json specifies Node engine', async () => {
  const [gitignore, pkg, readme] = await Promise.all([
    read('../.gitignore'),
    read('../package.json'),
    read('../README.md'),
  ]);

  assert.match(gitignore, /!\.env\.example/);
  assert.doesNotMatch(gitignore, /^package-lock\.json$/m);
  assert.match(pkg, /"\^20\.19\.0 \|\| >=22\.12\.0"/);
  assert.match(readme, /\^20\.19\.0/);
});
