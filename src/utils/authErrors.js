const authErrorMessages = [
  [/invalid login credentials|invalid_credentials|invalid email or password/i, 'Email hoặc mật khẩu không chính xác. Vui lòng kiểm tra lại.'],
  [/email_not_confirmed|email not confirmed|email confirmation/i, 'Email chưa được xác nhận. Vui lòng kiểm tra hộp thư để hoàn tất xác nhận.'],
  [/user_already_exists|email_exists|user already (?:registered|exists)|email address.*already|email.*already registered/i, 'Email này đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác.'],
  [/weak_password|password.*(?:at least|too short|weak)|weak password/i, 'Mật khẩu chưa đủ mạnh. Vui lòng chọn mật khẩu dài và an toàn hơn.'],
  [/too many requests|rate[_ ]limit|over_request_rate_limit|request rate/i, 'Bạn đã thử quá nhiều lần. Vui lòng chờ một lúc rồi thử lại.'],
  [/failed to fetch|network|fetch failed|load failed|internet|connection/i, 'Không thể kết nối mạng. Vui lòng kiểm tra kết nối rồi thử lại.'],
];

const fallbackMessage = 'Không thể xác thực tài khoản. Vui lòng kiểm tra thông tin và thử lại.';

export function getAuthErrorMessage(error) {
  const message = typeof error === 'string' ? error : error?.message || '';
  const code = typeof error === 'object' && error !== null ? error.code || '' : '';
  const searchableText = `${code} ${message}`.trim();

  if (!searchableText) return fallbackMessage;

  const match = authErrorMessages.find(([pattern]) => pattern.test(searchableText));
  return match?.[1] || fallbackMessage;
}
