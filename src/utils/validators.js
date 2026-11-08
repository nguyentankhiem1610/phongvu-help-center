export function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

export function isValidPhone(phone) {
  const regex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
  return regex.test(phone);
}

export function isRequired(value) {
  return value !== null && value !== undefined && value.toString().trim() !== '';
}

