export const APPLICATION_STATUS = {
  NEW: 'new',
  ON_REVIEW: 'on_review',
  NEEDS_CLARIFICATION: 'needs_clarification',
  APPROVED: 'approved',
  NEEDS_PAYMENT: 'needs_payment',
  PAID: 'paid',
};

export const APPLICATION_STATUS_LABELS = {
  [APPLICATION_STATUS.NEW]: 'Новая',
  [APPLICATION_STATUS.ON_REVIEW]: 'На проверке',
  [APPLICATION_STATUS.NEEDS_CLARIFICATION]: 'Требует уточнения',
  [APPLICATION_STATUS.APPROVED]: 'Одобрена',
  [APPLICATION_STATUS.NEEDS_PAYMENT]: 'Требует оплаты',
  [APPLICATION_STATUS.PAID]: 'Оплачено',
};

export const DOCUMENT_STATUS = {
  UNCHECKED: 'unchecked',
  CONFIRMED: 'confirmed',
  NEEDS_CLARIFICATION: 'needs_clarification',
  REJECTED: 'rejected',
};

export const DOCUMENT_STATUS_LABELS = {
  [DOCUMENT_STATUS.UNCHECKED]: 'Не проверен',
  [DOCUMENT_STATUS.CONFIRMED]: 'Подтверждён',
  [DOCUMENT_STATUS.NEEDS_CLARIFICATION]: 'Требует уточнения',
  [DOCUMENT_STATUS.REJECTED]: 'Отклонён',
};

export const PAYMENT_STATUS = {
  AWAITING: 'awaiting',
  PARTIAL: 'partial',
  CONFIRMED: 'confirmed',
};

export const PAYMENT_STATUS_LABELS = {
  [PAYMENT_STATUS.AWAITING]: 'Ожидает оплаты',
  [PAYMENT_STATUS.PARTIAL]: 'Частично оплачено',
  [PAYMENT_STATUS.CONFIRMED]: 'Подтверждено',
};

export const DOCUMENT_SUMMARY_LABELS = {
  all_verified: 'Все проверены',
  needs_clarification: 'Требует уточнения',
  on_review: 'На проверке',
};
