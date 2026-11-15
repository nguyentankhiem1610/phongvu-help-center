export const ROLES = {
  CUSTOMER: 'customer',
  TECHNICIAN: 'technician',
  ADMIN: 'admin',
};

export const ROLE_LABELS = {
  [ROLES.CUSTOMER]: 'Khách hàng',
  [ROLES.TECHNICIAN]: 'Kỹ thuật viên',
  [ROLES.ADMIN]: 'Quản trị viên',
};

export const ROLE_HOME = {
  [ROLES.CUSTOMER]: '/customer',
  [ROLES.TECHNICIAN]: '/technician',
  [ROLES.ADMIN]: '/admin',
};

export const ROLE_PATHS = {
  [ROLES.CUSTOMER]: ['/customer', '/customer/bookings'],
  [ROLES.TECHNICIAN]: ['/technician', '/technician/jobs'],
  [ROLES.ADMIN]: ['/admin', '/admin/bookings', '/admin/technicians', '/admin/parts', '/admin/reports'],
};

