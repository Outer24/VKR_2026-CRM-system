import type { Applicant, Application, Program } from '@prisma/client';
import type { TDocumentDefinitions } from 'pdfmake/interfaces';

export type ApplicationForDocument = Application & {
  applicant: Applicant;
  program: Program;
};

export function buildApplicationHtml(app: ApplicationForDocument): string {
  const studyForm = app.studyForm ?? app.program.studyForm;
  const createdDate = app.createdAt.toLocaleDateString('ru-RU');

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <title>Заявление №${app.id}</title>
  <style>
    body {
      font-family: 'Times New Roman', Times, serif;
      padding: 48px 56px;
      max-width: 720px;
      margin: 0 auto;
      line-height: 1.65;
      color: #1a1a1a;
    }
    h1 {
      text-align: center;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: 0.04em;
      margin: 0 0 32px;
    }
    .meta { margin: 0 0 8px; }
    .body-text {
      margin: 32px 0 0;
      text-indent: 2em;
      text-align: justify;
    }
    .details {
      margin: 24px 0 0;
      border-collapse: collapse;
      width: 100%;
      font-size: 14px;
    }
    .details td {
      padding: 6px 0;
      vertical-align: top;
    }
    .details td:first-child {
      width: 42%;
      color: #555;
    }
    .sign {
      margin-top: 56px;
    }
  </style>
</head>
<body>
  <h1>ЗАЯВЛЕНИЕ №${app.id}</h1>
  <p class="meta">Ректору Университета «Синергия»</p>
  <p class="meta">от ${escapeHtml(app.applicant.fullName)}</p>
  <p class="body-text">
    Прошу допустить меня к участию в конкурсе на обучение по образовательной программе
    «${escapeHtml(app.program.code)} ${escapeHtml(app.program.name)}» (${escapeHtml(studyForm)}).
  </p>
  <table class="details">
    <tr><td>Дата подачи</td><td>${createdDate}</td></tr>
    <tr><td>Основание поступления</td><td>${labelAdmissionBasis(app.admissionBasis)}</td></tr>
    <tr><td>Источник заявления</td><td>${labelSource(app.source)}</td></tr>
    <tr><td>Контактный телефон</td><td>${escapeHtml(app.applicant.phone)}</td></tr>
    <tr><td>Email</td><td>${escapeHtml(app.applicant.email)}</td></tr>
  </table>
  <p class="sign">Дата: «___» __________ 20___ г.</p>
  <p class="sign">Подпись абитуриента: _____________________ / ${escapeHtml(app.applicant.fullName)} /</p>
</body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function labelAdmissionBasis(value: string): string {
  const map: Record<string, string> = {
    budget: 'Бюджет',
    contract: 'Договор',
  };
  return map[value] ?? value;
}

function labelSource(value: string): string {
  const map: Record<string, string> = {
    personal_account: 'Личный кабинет',
    website: 'Сайт',
    office: 'Приёмная комиссия',
  };
  return map[value] ?? value;
}

// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfMake = require('pdfmake/build/pdfmake') as {
  addVirtualFileSystem: (vfs: Record<string, string>) => void;
  createPdf: (doc: TDocumentDefinitions) => { getBuffer: () => Promise<Uint8Array> };
};
// eslint-disable-next-line @typescript-eslint/no-require-imports
const vfs = require('pdfmake/build/vfs_fonts') as Record<string, string>;

pdfMake.addVirtualFileSystem(vfs);

export async function buildApplicationPdfBuffer(
  app: ApplicationForDocument,
): Promise<Buffer> {
  const studyForm = app.studyForm ?? app.program.studyForm;
  const createdDate = app.createdAt.toLocaleDateString('ru-RU');

  const docDefinition: TDocumentDefinitions = {
    pageSize: 'A4',
    pageMargins: [56, 56, 56, 56],
    defaultStyle: { font: 'Roboto', fontSize: 12, lineHeight: 1.35 },
    content: [
      {
        text: `ЗАЯВЛЕНИЕ №${app.id}`,
        style: 'title',
        alignment: 'center',
        margin: [0, 0, 0, 24],
      },
      { text: 'Ректору Университета «Синергия»' },
      { text: `от ${app.applicant.fullName}`, margin: [0, 4, 0, 0] },
      {
        text: `Прошу допустить меня к участию в конкурсе на обучение по образовательной программе «${app.program.code} ${app.program.name}» (${studyForm}).`,
        margin: [0, 24, 0, 0],
        alignment: 'justify',
      },
      {
        table: {
          widths: ['38%', '*'],
          body: [
            ['Дата подачи', createdDate],
            ['Основание поступления', labelAdmissionBasis(app.admissionBasis)],
            ['Источник заявления', labelSource(app.source)],
            ['Контактный телефон', app.applicant.phone],
            ['Email', app.applicant.email],
          ],
        },
        layout: 'noBorders',
        margin: [0, 20, 0, 0],
        fontSize: 11,
      },
      { text: 'Дата: «___» __________ 20___ г.', margin: [0, 48, 0, 0] },
      {
        text: `Подпись абитуриента: _____________________ / ${app.applicant.fullName} /`,
        margin: [0, 12, 0, 0],
      },
    ],
    styles: {
      title: { fontSize: 16, bold: true },
    },
  };

  const buffer = await pdfMake.createPdf(docDefinition).getBuffer();
  if (!buffer?.length) {
    throw new Error('Не удалось сформировать PDF');
  }
  return Buffer.from(buffer);
}
