import { ROLES } from '../constants/roles';

export function canEditApplicants(role) {
  return [ROLES.OPERATOR, ROLES.MANAGER, ROLES.ADMIN].includes(role);
}

export function canViewApplicantsOnly(role) {
  return role === ROLES.ACCOUNTANT;
}

export function canManageApplications(role) {
  return [ROLES.MANAGER, ROLES.ADMIN].includes(role);
}

export function canVerifyDocuments(role) {
  return [ROLES.OPERATOR, ROLES.MANAGER, ROLES.ADMIN].includes(role);
}

export function canUploadDocuments(role) {
  return [ROLES.OPERATOR, ROLES.MANAGER, ROLES.ADMIN].includes(role);
}

export function canConfirmPayments(role) {
  return [ROLES.ACCOUNTANT, ROLES.ADMIN].includes(role);
}

export function canManageReference(role) {
  return role === ROLES.ADMIN;
}

export function canManageUsers(role) {
  return role === ROLES.ADMIN;
}

export function getVisibleMenuItems(role) {
  const items = [
    { path: '/', label: 'Домой', icon: 'home', roles: 'all' },
    { path: '/applicants', label: 'Абитуриенты', icon: 'users', roles: 'all' },
    { path: '/applications', label: 'Заявления', icon: 'file', roles: 'all' },
    { path: '/documents', label: 'Документы', icon: 'folder', roles: [ROLES.OPERATOR, ROLES.MANAGER, ROLES.ADMIN] },
    { path: '/payments', label: 'Оплаты', icon: 'card', roles: [ROLES.MANAGER, ROLES.ACCOUNTANT, ROLES.ADMIN] },
    { path: '/reports', label: 'Отчётность', icon: 'chart', roles: 'all' },
    {
      path: '/notifications',
      label: 'Уведомления',
      icon: 'bell',
      roles: [ROLES.OPERATOR, ROLES.MANAGER, ROLES.ADMIN],
    },
    { path: '/programs', label: 'Справочники', icon: 'book', roles: [ROLES.ADMIN] },
    { path: '/users', label: 'Пользователи', icon: 'settings', roles: [ROLES.ADMIN] },
  ];

  return items.filter((item) => {
    if (item.roles === 'all') return true;
    return item.roles.includes(role);
  });
}
