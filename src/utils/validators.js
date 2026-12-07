export const CONTACT_PHONE_PATTERN = '^\\+?[0-9][0-9 .()-]{7,19}$';

export function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
}

export function isValidPhone(phone) {
  const regex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
  return regex.test(phone.trim());
}

export function isValidContactPhone(phone) {
  const trimmed = String(phone || '').trim();
  if (!new RegExp(CONTACT_PHONE_PATTERN).test(trimmed)) return false;
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15;
}

export function isRequired(value) {
  return value !== null && value !== undefined && value.toString().trim() !== '';
}

export function isTimeSlotPast(dateStr, timeStr, now = new Date()) {
  if (!dateStr || !timeStr) return false;
  const slotDate = new Date(`${dateStr}T${timeStr}:00`);
  return Number.isNaN(slotDate.getTime()) || slotDate <= now;
}
