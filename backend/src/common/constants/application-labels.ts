export const APPLICATION_STATUS_LABELS: Record<string, string> = {
  new: 'Новая',
  on_review: 'На проверке',
  needs_clarification: 'Требует уточнения',
  approved: 'Одобрена',
  needs_payment: 'Требует оплаты',
  paid: 'Оплачено',
};

export const APPLICATION_SOURCE_LABELS: Record<string, string> = {
  website: 'Сайт',
  personal_account: 'Личный кабинет',
  office: 'Приёмная комиссия',
};

export const ADMISSION_BASIS_LABELS: Record<string, string> = {
  budget: 'На бюджетной основе',
  contract: 'На платной основе',
};
