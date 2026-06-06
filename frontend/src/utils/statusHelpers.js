import {
  APPLICATION_STATUS_LABELS,
  DOCUMENT_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  DOCUMENT_SUMMARY_LABELS,
} from '../constants/statuses';

export function getApplicationBadgeVariant(status) {
  const map = {
    new: 'neutral',
    on_review: 'info',
    needs_clarification: 'warning',
    approved: 'success',
    needs_payment: 'warning',
    paid: 'success',
  };
  return map[status] || 'neutral';
}

export function getDocumentBadgeVariant(status) {
  const map = {
    unchecked: 'info',
    confirmed: 'success',
    needs_clarification: 'warning',
    rejected: 'danger',
  };
  return map[status] || 'neutral';
}

export function getPaymentBadgeVariant(status) {
  const map = {
    awaiting: 'warning',
    partial: 'info',
    confirmed: 'success',
  };
  return map[status] || 'neutral';
}

export function getDocumentSummaryBadgeVariant(summary) {
  const map = {
    all_verified: 'success',
    needs_clarification: 'warning',
    on_review: 'info',
  };
  return map[summary] || 'neutral';
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('ru-RU');
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });
}

export function maskPhone(phone) {
  if (!phone) return '—';
  return phone.replace(/(\d{4})\d{3}(\d{2})(\d{2})/, '$1 ••• $2 $3');
}

export {
  APPLICATION_STATUS_LABELS,
  DOCUMENT_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  DOCUMENT_SUMMARY_LABELS,
};
