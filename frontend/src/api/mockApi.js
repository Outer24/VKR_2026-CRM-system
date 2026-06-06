import {
  mockUsers,
  mockApplicants,
  mockApplications,
  mockDocuments,
  mockPayments,
  mockPrograms,
  mockHistory,
  buildMockDashboard,
} from './mockData';
import { APPLICATION_STATUS, DOCUMENT_STATUS, PAYMENT_STATUS } from '../constants/statuses';
import { DOCUMENT_TYPES } from '../constants/documentTypes';
import { PERSONAL_DATA_FIELDS } from '../constants/personalDataFields';
import { buildRequiredDocumentsCheck } from '../utils/requiredDocumentsCheck';

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

let applicants = [...mockApplicants];
let applications = [...mockApplications];
let nextApplicantId = Math.max(...mockApplicants.map((a) => a.id), 0) + 1;
let nextApplicationId = Math.max(...mockApplications.map((a) => a.id), 0) + 1;
let nextDocumentId = Math.max(...mockDocuments.map((d) => d.id), 0) + 1;
let documents = [...mockDocuments];
let payments = [...mockPayments];
let users = mockUsers.map(({ password: _, ...u }) => ({ ...u }));
let nextUserId = Math.max(...mockUsers.map((u) => u.id), 0) + 1;

function withFieldStatuses(applicant) {
  const fieldStatuses = {};
  for (const f of PERSONAL_DATA_FIELDS) {
    fieldStatuses[f.key] = applicant.fieldStatuses?.[f.key] ?? { status: 'unchecked' };
  }
  return { ...applicant, fieldStatuses };
}

function recomputeApplicantDocSummary(applicantId) {
  const docs = documents.filter((d) => d.applicantId === applicantId);
  let documentSummary = 'on_review';
  if (docs.length && docs.every((d) => d.status === DOCUMENT_STATUS.CONFIRMED)) {
    documentSummary = 'all_verified';
  } else if (docs.some((d) => d.status === DOCUMENT_STATUS.NEEDS_CLARIFICATION)) {
    documentSummary = 'needs_clarification';
  }
  applicants = applicants.map((a) =>
    a.id === applicantId ? { ...a, documentSummary } : a,
  );
}

export const mockApi = {
  async login(email, password) {
    await delay();
    const user = mockUsers.find((u) => u.email === email && u.password === password);
    if (!user) throw new Error('Неверный email или пароль');
    const record = users.find((u) => u.id === user.id);
    if (record && !record.isActive) throw new Error('Учётная запись заблокирована');
    const { password: _, ...safeUser } = user;
    return { token: `mock-jwt-${user.id}`, user: { ...safeUser, isActive: record?.isActive ?? true } };
  },

  async getDashboard() {
    await delay();
    return buildMockDashboard(applications, documents, payments, applicants, mockPrograms);
  },

  async getApplicants(params = {}) {
    await delay();
    let list = [...applicants];
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (a) =>
          a.fullName.toLowerCase().includes(q) ||
          a.email.toLowerCase().includes(q) ||
          a.phone.includes(q),
      );
    }
    return list;
  },

  async getApplicant(id) {
    await delay();
    const applicant = applicants.find((a) => a.id === Number(id));
    if (!applicant) throw new Error('Абитуриент не найден');
    return withFieldStatuses(applicant);
  },

  async getApplicantSummary(id) {
    await delay();
    const applicantId = Number(id);
    return {
      applicationsCount: applications.filter((a) => a.applicantId === applicantId).length,
      documentsCount: documents.filter((d) => d.applicantId === applicantId).length,
      paymentsCount: payments.filter((p) => p.applicantId === applicantId).length,
      lastChange: { at: '2025-05-10T16:45:00', by: 'Романов И.П.' },
    };
  },

  async getApplications(params = {}) {
    await delay();
    let list = applications.map((app) => enrichApplication(app));
    if (params.status) list = list.filter((a) => a.status === params.status);
    if (params.applicantId) list = list.filter((a) => a.applicantId === Number(params.applicantId));
    return list;
  },

  async getDocuments(params = {}) {
    await delay();
    let list = [...documents];
    if (params.status) list = list.filter((d) => d.status === params.status);
    if (params.applicantId) list = list.filter((d) => d.applicantId === Number(params.applicantId));
    return list;
  },

  async getPayments(params = {}) {
    await delay();
    let list = [...payments];
    if (params.status) list = list.filter((p) => p.status === params.status);
    if (params.applicantId) list = list.filter((p) => p.applicantId === Number(params.applicantId));
    return list;
  },

  async getPrograms() {
    await delay();
    return mockPrograms;
  },

  async getHistory(applicationId) {
    await delay();
    return mockHistory.filter((h) => h.applicationId === Number(applicationId));
  },

  async updateDocumentStatus(id, status, comment) {
    await delay();
    documents = documents.map((d) =>
      d.id === Number(id) ? { ...d, status, comment: comment ?? d.comment } : d,
    );
    const updated = documents.find((d) => d.id === Number(id));
    if (updated) recomputeApplicantDocSummary(updated.applicantId);
    return updated;
  },

  async updateFieldVerification(applicantId, data) {
    await delay();
    const numId = Number(applicantId);
    const existing = applicants.find((a) => a.id === numId);
    if (!existing) throw new Error('Абитуриент не найден');

    const fieldStatuses = { ...(existing.fieldStatuses || {}) };
    fieldStatuses[data.fieldKey] = {
      status: data.status ?? fieldStatuses[data.fieldKey]?.status ?? 'unchecked',
      comment: data.comment ?? fieldStatuses[data.fieldKey]?.comment,
    };

    const patch = { fieldStatuses };
    if (data.value !== undefined) {
      if (data.fieldKey === 'graduationYear') {
        patch.graduationYear = data.value ? Number(data.value) : null;
      } else {
        patch[data.fieldKey] = data.value || null;
      }
    }

    const updated = { ...existing, ...patch };
    applicants = applicants.map((a) => (a.id === numId ? updated : a));
    return withFieldStatuses(updated);
  },

  async updateApplicationStatus(id, status, comment) {
    await delay();
    applications = applications.map((a) =>
      a.id === Number(id) ? { ...a, status } : a,
    );
    return enrichApplication(applications.find((a) => a.id === Number(id)));
  },

  async createApplicant(payload) {
    await delay();
    const today = new Date().toISOString().slice(0, 10);
    const applicant = {
      ...payload,
      id: nextApplicantId++,
      createdAt: today,
      documentSummary: 'on_review',
      applicationsCount: 0,
    };
    applicants = [applicant, ...applicants];
    return applicant;
  },

  async updateApplicant(id, payload) {
    await delay();
    const numId = Number(id);
    const existing = applicants.find((a) => a.id === numId);
    if (!existing) throw new Error('Абитуриент не найден');
    const updated = { ...existing, ...payload, id: numId };
    applicants = applicants.map((a) => (a.id === numId ? updated : a));
    return updated;
  },

  async checkApplicationRequiredDocuments(applicantId, programId) {
    await delay();
    const program = mockPrograms.find((p) => p.id === Number(programId));
    if (!program) throw new Error('Программа не найдена');
    const applicantDocs = documents.filter((d) => d.applicantId === Number(applicantId));
    return buildRequiredDocumentsCheck(program, applicantDocs);
  },

  async createApplication(payload) {
    await delay();
    const existingCount = applications.filter(
      (a) => a.applicantId === payload.applicantId,
    ).length;
    if (existingCount >= 3) {
      throw new Error('Абитуриент может подать не более 3 заявлений');
    }
    const today = new Date().toISOString().slice(0, 10);
    const program = mockPrograms.find((p) => p.id === payload.programId);
    const docCheck = buildRequiredDocumentsCheck(
      program,
      documents.filter((d) => d.applicantId === payload.applicantId),
    );
    const app = {
      id: nextApplicationId++,
      applicantId: payload.applicantId,
      programId: payload.programId,
      source: payload.source,
      admissionBasis: payload.admissionBasis,
      studyForm: payload.studyForm,
      status: docCheck.allUploaded
        ? APPLICATION_STATUS.NEW
        : APPLICATION_STATUS.NEEDS_CLARIFICATION,
      createdAt: today,
    };
    applications = [app, ...applications];
    applicants = applicants.map((a) =>
      a.id === payload.applicantId
        ? { ...a, applicationsCount: (a.applicationsCount || 0) + 1 }
        : a,
    );
    return {
      ...enrichApplication(app),
      requiredDocuments: docCheck,
      missingDocumentsNotificationSent: !docCheck.allUploaded,
    };
  },

  async getDocumentTypes() {
    await delay();
    return DOCUMENT_TYPES;
  },

  async getRoles() {
    await delay();
    return [
      { id: 1, name: 'operator', description: 'Оператор' },
      { id: 2, name: 'manager', description: 'Менеджер приёмной комиссии' },
      { id: 3, name: 'accountant', description: 'Бухгалтер' },
      { id: 4, name: 'admin', description: 'Администратор' },
    ];
  },

  async uploadDocument(formData) {
    await delay(500);
    const applicantId = Number(formData.get('applicantId'));
    const documentTypeId = Number(formData.get('documentTypeId'));
    const file = formData.get('file');
    if (!file || typeof file === 'string') throw new Error('Файл не передан');

    const docType = DOCUMENT_TYPES.find((t) => t.id === documentTypeId);
    const today = new Date().toISOString().slice(0, 10);
    const doc = {
      id: nextDocumentId++,
      applicantId,
      documentTypeId,
      type: docType?.name || 'Документ',
      fileName: file.name,
      status: DOCUMENT_STATUS.UNCHECKED,
      uploadedAt: today,
      comment: '',
    };
    documents = [doc, ...documents];
    applicants = applicants.map((a) =>
      a.id === applicantId ? { ...a, documentSummary: 'on_review' } : a,
    );
    return doc;
  },

  async getDocumentFile(documentId) {
    await delay();
    const doc = documents.find((d) => d.id === Number(documentId));
    if (!doc) throw new Error('Документ не найден');
    const name = (doc.fileName || '').toLowerCase();
    const type = name.endsWith('.png')
      ? 'image/png'
      : name.endsWith('.jpg') || name.endsWith('.jpeg')
        ? 'image/jpeg'
        : 'application/pdf';
    return new Blob(['Mock document'], { type });
  },

  async getApplicationPdf(applicationId) {
    await delay(400);
    const app = applications.find((a) => a.id === Number(applicationId));
    if (!app) throw new Error('Заявление не найдено');
    const enriched = enrichApplication(app);
    const applicant = applicants.find((a) => a.id === app.applicantId);
    const createdDate = app.createdAt
      ? new Date(app.createdAt).toLocaleDateString('ru-RU')
      : new Date().toLocaleDateString('ru-RU');
    const basisLabels = { budget: 'Бюджет', contract: 'Договор' };
    const sourceLabels = {
      personal_account: 'Личный кабинет',
      website: 'Сайт',
      office: 'Приёмная комиссия',
    };
    const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title>Заявление №${app.id}</title>
  <style>
    body { font-family: 'Times New Roman', Times, serif; padding: 48px 56px; max-width: 720px; margin: 0 auto; line-height: 1.65; color: #1a1a1a; }
    h1 { text-align: center; font-size: 20px; margin: 0 0 32px; }
    .meta { margin: 0 0 8px; }
    .body-text { margin: 32px 0 0; text-indent: 2em; text-align: justify; }
    .details { margin: 24px 0 0; width: 100%; font-size: 14px; border-collapse: collapse; }
    .details td { padding: 6px 0; vertical-align: top; }
    .details td:first-child { width: 42%; color: #555; }
    .sign { margin-top: 56px; }
  </style>
</head>
<body>
  <h1>ЗАЯВЛЕНИЕ №${app.id}</h1>
  <p class="meta">Ректору Университета «Синергия»</p>
  <p class="meta">от ${enriched.applicantName}</p>
  <p class="body-text">
    Прошу допустить меня к участию в конкурсе на обучение по образовательной программе
    «${enriched.programCode} ${enriched.programName}» (${enriched.studyForm}).
  </p>
  <table class="details">
    <tr><td>Дата подачи</td><td>${createdDate}</td></tr>
    <tr><td>Основание поступления</td><td>${basisLabels[app.admissionBasis] ?? app.admissionBasis}</td></tr>
    <tr><td>Источник заявления</td><td>${sourceLabels[app.source] ?? app.source}</td></tr>
    <tr><td>Контактный телефон</td><td>${applicant?.phone ?? '—'}</td></tr>
    <tr><td>Email</td><td>${applicant?.email ?? '—'}</td></tr>
  </table>
  <p class="sign">Дата: «___» __________ 20___ г.</p>
  <p class="sign">Подпись абитуриента: _____________________ / ${enriched.applicantName} /</p>
</body>
</html>`;
    return new Blob([html], { type: 'text/html;charset=utf-8' });
  },

  async confirmPayment(formData) {
    await delay(500);
    const paymentId = Number(formData.get('paymentId'));
    const paidAmount = Number(formData.get('paidAmount'));
    const paymentDate = formData.get('paymentDate');
    const comment = formData.get('comment') || 'Подтверждено бухгалтерией';
    const file = formData.get('file');
    if (!file || typeof file === 'string') throw new Error('Прикрепите платёжный документ');

    const payment = payments.find((p) => p.id === paymentId);
    if (!payment) throw new Error('Оплата не найдена');

    const required = payment.requiredAmount ?? payment.amount;
    const newPaid = (payment.paidAmount || 0) + paidAmount;
    const remaining = Math.max(0, required - newPaid);
    const newStatus =
      remaining === 0 ? PAYMENT_STATUS.CONFIRMED : newPaid > 0 ? PAYMENT_STATUS.PARTIAL : PAYMENT_STATUS.AWAITING;

    payments = payments.map((p) =>
      p.id === paymentId
        ? {
            ...p,
            paidAmount: newPaid,
            remainingAmount: remaining,
            status: newStatus,
            paymentDate,
            fileName: file.name,
            comment,
          }
        : p,
    );

    const appPayments = payments.filter((p) => p.applicationId === payment.applicationId);
    const allPaid = appPayments.every((p) => p.status === PAYMENT_STATUS.CONFIRMED);
    if (allPaid) {
      applications = applications.map((a) =>
        a.id === payment.applicationId ? { ...a, status: APPLICATION_STATUS.PAID } : a,
      );
    }

    return payments.find((p) => p.id === paymentId);
  },

  async getReportsApplications(params = {}) {
    await delay();
    let list = applications.map((app) => {
      const e = enrichApplication(app);
      return {
        id: app.id,
        applicantName: e.applicantName,
        programName: e.programName,
        status: app.status,
        createdAt: app.createdAt,
      };
    });
    if (params.status) list = list.filter((r) => r.status === params.status);
    if (params.from) list = list.filter((r) => r.createdAt >= params.from);
    if (params.to) list = list.filter((r) => r.createdAt <= params.to);
    return list;
  },

  async getReportsPayments(params = {}) {
    await delay();
    let list = payments.map((p) => ({
      id: p.id,
      applicationLabel: p.applicationLabel,
      amount: p.amount,
      paidAmount: p.paidAmount,
      status: p.status,
      paymentDate: p.paymentDate || '—',
    }));
    if (params.status) list = list.filter((r) => r.status === params.status);
    if (params.from) list = list.filter((r) => r.paymentDate >= params.from);
    if (params.to) list = list.filter((r) => r.paymentDate <= params.to && r.paymentDate !== '—');
    return list;
  },

  async getNotifications() {
    await delay();
    const first = applicants.find((a) => a.id === 1);
    const third = applicants.find((a) => a.id === 3);
    return [
      {
        id: 1,
        applicationId: 1,
        applicantId: 1,
        applicantName: first?.fullName,
        programName: mockPrograms.find((p) => p.id === 1)?.name,
        type: 'application_created',
        email: first?.email,
        subject: 'CRM ПК: заявление №1 принято',
        status: 'sent',
        sentAt: '2025-05-05T10:00:00.000Z',
        messagePreview: 'Здравствуйте, ваше заявление зарегистрировано…',
      },
      {
        id: 2,
        applicationId: 6,
        applicantId: 3,
        applicantName: third?.fullName,
        programName: mockPrograms.find((p) => p.id === 3)?.name,
        type: 'missing_documents',
        email: third?.email,
        subject: 'CRM ПК: недостающие документы для направления',
        status: 'failed',
        sentAt: null,
        messagePreview: 'Для подачи заявления не хватает документов…',
      },
    ];
  },

  async getUsers() {
    await delay();
    return [...users];
  },

  async createUser(payload) {
    await delay();
    if (users.some((u) => u.email === payload.email)) {
      throw new Error('Пользователь с таким email уже существует');
    }
    const user = {
      id: nextUserId++,
      email: payload.email,
      fullName: payload.fullName,
      role: payload.role,
      isActive: payload.isActive ?? true,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    users = [...users, user];
    mockUsers.push({ ...user, password: payload.password });
    return user;
  },

  async updateUser(id, payload) {
    await delay();
    const target = users.find((u) => u.id === Number(id));
    if (!target) throw new Error('Пользователь не найден');

    if (payload.email && users.some((u) => u.email === payload.email && u.id !== Number(id))) {
      throw new Error('Пользователь с таким email уже существует');
    }

    const activeAdmins = users.filter((u) => u.role === 'admin' && u.isActive);
    const demotingLastAdmin =
      target.role === 'admin' &&
      activeAdmins.length <= 1 &&
      ((payload.role && payload.role !== 'admin') || payload.isActive === false);
    if (demotingLastAdmin) {
      throw new Error('В системе должен остаться хотя бы один активный администратор');
    }

    users = users.map((u) =>
      u.id === Number(id)
        ? {
            ...u,
            email: payload.email ?? u.email,
            fullName: payload.fullName ?? u.fullName,
            role: payload.role ?? u.role,
            isActive: payload.isActive ?? u.isActive,
          }
        : u,
    );

    const mockRecord = mockUsers.find((u) => u.id === Number(id));
    if (mockRecord) {
      if (payload.email) mockRecord.email = payload.email;
      if (payload.fullName) mockRecord.fullName = payload.fullName;
      if (payload.role) mockRecord.role = payload.role;
      if (payload.isActive !== undefined) mockRecord.isActive = payload.isActive;
    }

    return users.find((u) => u.id === Number(id));
  },

  async updateUserPassword(id, password) {
    await delay();
    const mockRecord = mockUsers.find((u) => u.id === Number(id));
    if (!mockRecord) throw new Error('Пользователь не найден');
    mockRecord.password = password;
    return { success: true };
  },
};

function enrichApplication(app) {
  const applicant = applicants.find((a) => a.id === app.applicantId);
  const program = mockPrograms.find((p) => p.id === app.programId);
  return {
    ...app,
    applicantName: applicant?.fullName,
    programName: program?.name,
    programCode: program?.code,
    studyForm: app.studyForm || program?.studyForm,
    responsibleUserName: app.responsibleUserName ?? 'Романов И.П.',
  };
}
