import "dotenv/config";
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const APPLICANT_SEED = [
  {
    fullName: 'Кузнецова Дарья Михайловна',
    birthDate: '2005-03-15',
    gender: 'female',
    citizenship: 'РФ',
    snils: '12345678901',
    phone: '+7 (916) 412-38-57',
    email: 'kuznetsova.d@yandex.ru',
    passportSeries: '4512',
    passportNumber: '884521',
    passportIssueDate: '2019-04-10',
    passportIssuedBy: 'ГУ МВД России по г. Москве',
    passportDepartmentCode: '770-045',
    registrationAddress: 'г. Москва, Ленинградский пр-т, д. 80, кв. 142',
    educationLevel: 'Среднее общее',
    educationInstitution: 'ГБОУ Школа № 1298',
    graduationYear: 2023,
    createdAt: '2025-05-01',
  },
  {
    fullName: 'Белкин Артём Владимирович',
    birthDate: '2004-08-03',
    gender: 'male',
    citizenship: 'РФ',
    snils: '11223344595',
    phone: '+7 (925) 771-04-22',
    email: 'belkin.artem@gmail.com',
    passportSeries: '4515',
    passportNumber: '331902',
    passportIssueDate: '2020-02-14',
    passportIssuedBy: 'ГУ МВД России по г. Москве',
    passportDepartmentCode: '770-112',
    registrationAddress: 'г. Москва, ул. Мироновская, д. 16, кв. 87',
    educationLevel: 'Среднее общее',
    educationInstitution: 'Лицей № 1571',
    graduationYear: 2022,
    createdAt: '2025-05-02',
  },
  {
    fullName: 'Морозова Елена Андреевна',
    birthDate: '2005-11-22',
    gender: 'female',
    citizenship: 'РФ',
    snils: '98765432109',
    phone: '+7 (903) 556-19-44',
    email: 'morozova.ea@mail.ru',
    passportSeries: '4518',
    passportNumber: '772104',
    passportIssueDate: '2020-06-15',
    passportIssuedBy: 'ГУ МВД России по г. Москве',
    passportDepartmentCode: '770-088',
    registrationAddress: 'г. Москва, ул. Смольная, д. 24, кв. 51',
    educationLevel: 'Среднее общее',
    educationInstitution: 'Школа № 1454',
    graduationYear: 2023,
    createdAt: '2025-05-03',
  },
  {
    fullName: 'Фёдоров Никита Сергеевич',
    birthDate: '2006-01-09',
    gender: 'male',
    citizenship: 'РФ',
    phone: '+7 (977) 308-62-11',
    email: 'fedorov.ns@inbox.ru',
    passportSeries: '4520',
    passportNumber: '119803',
    passportIssueDate: '2020-11-20',
    passportIssuedBy: 'ГУ МВД России по Московской области',
    passportDepartmentCode: '500-042',
    registrationAddress: 'Московская обл., г. Химки, ул. Молодёжная, д. 7, кв. 33',
    educationLevel: 'Среднее общее',
    educationInstitution: 'МОУ СОШ № 14',
    graduationYear: 2024,
    createdAt: '2025-05-04',
  },
  {
    fullName: 'Волкова Ксения Дмитриевна',
    birthDate: '2004-05-18',
    gender: 'female',
    citizenship: 'РФ',
    snils: '14569872301',
    phone: '+7 (915) 240-88-36',
    email: 'volkova.ks@yandex.ru',
    passportSeries: '4509',
    passportNumber: '556712',
    passportIssueDate: '2018-09-05',
    passportIssuedBy: 'ГУ МВД России по г. Москве',
    passportDepartmentCode: '770-021',
    registrationAddress: 'г. Москва, Хорошёвское ш., д. 32А, кв. 19',
    educationLevel: 'Среднее общее',
    educationInstitution: 'Гимназия № 1529',
    graduationYear: 2022,
    createdAt: '2025-04-28',
  },
  {
    fullName: 'Орлов Максим Игоревич',
    birthDate: '2005-07-08',
    gender: 'male',
    citizenship: 'РФ',
    snils: '20394857612',
    phone: '+7 (926) 884-17-05',
    email: 'orlov.mi@gmail.com',
    passportSeries: '4511',
    passportNumber: '903441',
    passportIssueDate: '2019-09-20',
    passportIssuedBy: 'ГУ МВД России по г. Москве',
    passportDepartmentCode: '770-067',
    registrationAddress: 'г. Москва, ул. Авиамоторная, д. 12, кв. 64',
    educationLevel: 'Среднее общее',
    educationInstitution: 'Школа № 1095',
    graduationYear: 2023,
    createdAt: '2025-05-05',
  },
  {
    fullName: 'Соколова Алиса Павловна',
    birthDate: '2004-12-01',
    gender: 'female',
    citizenship: 'РФ',
    snils: '87654321098',
    phone: '+7 (965) 119-73-28',
    email: 'sokolova.ap@mail.ru',
    passportSeries: '4514',
    passportNumber: '667823',
    passportIssueDate: '2019-03-11',
    passportIssuedBy: 'ГУ МВД России по г. Москве',
    passportDepartmentCode: '770-034',
    registrationAddress: 'г. Москва, ул. Красносельская, д. 9, кв. 112',
    educationLevel: 'Среднее общее',
    educationInstitution: 'Школа № 1363',
    graduationYear: 2022,
    createdAt: '2025-05-06',
  },
  {
    fullName: 'Кравцов Денис Олегович',
    birthDate: '2005-02-27',
    gender: 'male',
    citizenship: 'РФ',
    snils: '56473829100',
    phone: '+7 (903) 772-55-90',
    email: 'kravtsov.do@yandex.ru',
    passportSeries: '4516',
    passportNumber: '445901',
    passportIssueDate: '2020-01-28',
    passportIssuedBy: 'ГУ МВД России по г. Москве',
    passportDepartmentCode: '770-099',
    registrationAddress: 'г. Москва, ул. Большая Семёновская, д. 38, кв. 7',
    educationLevel: 'Среднее общее',
    educationInstitution: 'Лицей № 1533',
    graduationYear: 2023,
    createdAt: '2025-05-07',
  },
  {
    fullName: 'Лебедева Виктория Романовна',
    birthDate: '2004-09-14',
    gender: 'female',
    citizenship: 'РФ',
    snils: '33445566788',
    phone: '+7 (916) 503-41-76',
    email: 'lebedeva.vr@gmail.com',
    passportSeries: '4510',
    passportNumber: '228745',
    passportIssueDate: '2018-12-03',
    passportIssuedBy: 'ГУ МВД России по г. Москве',
    passportDepartmentCode: '770-015',
    registrationAddress: 'г. Москва, ул. 2-я Хуторская, д. 6, кв. 45',
    educationLevel: 'Среднее общее',
    educationInstitution: 'Школа № 1245',
    graduationYear: 2022,
    createdAt: '2025-05-08',
  },
  {
    fullName: 'Громов Станислав Евгеньевич',
    birthDate: '2006-04-02',
    gender: 'male',
    citizenship: 'РФ',
    phone: '+7 (925) 661-08-34',
    email: 'gromov.se@mail.ru',
    passportSeries: '4522',
    passportNumber: '501276',
    passportIssueDate: '2021-05-18',
    passportIssuedBy: 'ГУ МВД России по г. Москве',
    passportDepartmentCode: '770-120',
    registrationAddress: 'г. Москва, ул. Дубнинская, д. 40, кв. 118',
    educationLevel: 'Среднее общее',
    educationInstitution: 'Школа № 962',
    graduationYear: 2024,
    createdAt: '2025-05-09',
  },
];

type DocSeed = {
  applicantIndex: number;
  type: string;
  fileName: string;
  status: string;
  uploadedAt: string;
  comment?: string;
  verified?: boolean;
};

const DOCUMENT_SEED: DocSeed[] = [
  { applicantIndex: 0, type: 'Паспорт', fileName: 'passport_kuznetsova.pdf', status: 'confirmed', uploadedAt: '2025-05-01', verified: true },
  { applicantIndex: 0, type: 'Аттестат или диплом', fileName: 'attestat_kuznetsova.pdf', status: 'confirmed', uploadedAt: '2025-05-01', verified: true },
  { applicantIndex: 0, type: 'СНИЛС', fileName: 'snils_kuznetsova.pdf', status: 'confirmed', uploadedAt: '2025-05-01', verified: true },
  { applicantIndex: 0, type: 'Результаты ЕГЭ', fileName: 'ege_kuznetsova.pdf', status: 'confirmed', uploadedAt: '2025-05-02', verified: true },
  { applicantIndex: 0, type: 'Фотография', fileName: 'photo_kuznetsova.jpg', status: 'confirmed', uploadedAt: '2025-05-01', verified: true },
  { applicantIndex: 0, type: 'Согласие на обработку персональных данных', fileName: 'consent_kuznetsova.pdf', status: 'confirmed', uploadedAt: '2025-05-01', verified: true },
  { applicantIndex: 1, type: 'Паспорт', fileName: 'passport_belkin.pdf', status: 'confirmed', uploadedAt: '2025-05-02', verified: true },
  { applicantIndex: 1, type: 'Аттестат или диплом', fileName: 'attestat_belkin.pdf', status: 'unchecked', uploadedAt: '2025-05-03' },
  { applicantIndex: 1, type: 'СНИЛС', fileName: 'snils_belkin.pdf', status: 'confirmed', uploadedAt: '2025-05-02', verified: true },
  { applicantIndex: 1, type: 'Результаты ЕГЭ', fileName: 'ege_belkin.pdf', status: 'unchecked', uploadedAt: '2025-05-04' },
  { applicantIndex: 2, type: 'Паспорт', fileName: 'passport_morozova.pdf', status: 'needs_clarification', uploadedAt: '2025-05-03', comment: 'Разворот с регистрацией обрезан по краю' },
  { applicantIndex: 2, type: 'Аттестат или диплом', fileName: 'attestat_morozova.pdf', status: 'unchecked', uploadedAt: '2025-05-04' },
  { applicantIndex: 2, type: 'СНИЛС', fileName: 'snils_morozova.pdf', status: 'unchecked', uploadedAt: '2025-05-04' },
  { applicantIndex: 3, type: 'Паспорт', fileName: 'passport_fedorov.pdf', status: 'unchecked', uploadedAt: '2025-05-05' },
  { applicantIndex: 3, type: 'Согласие на обработку персональных данных', fileName: 'consent_fedorov.pdf', status: 'unchecked', uploadedAt: '2025-05-05' },
  { applicantIndex: 4, type: 'Паспорт', fileName: 'passport_volkova.pdf', status: 'confirmed', uploadedAt: '2025-04-28', verified: true },
  { applicantIndex: 4, type: 'Аттестат или диплом', fileName: 'attestat_volkova.pdf', status: 'confirmed', uploadedAt: '2025-04-28', verified: true },
  { applicantIndex: 4, type: 'СНИЛС', fileName: 'snils_volkova.pdf', status: 'confirmed', uploadedAt: '2025-04-29', verified: true },
  { applicantIndex: 4, type: 'Результаты ЕГЭ', fileName: 'ege_volkova.pdf', status: 'confirmed', uploadedAt: '2025-04-29', verified: true },
  { applicantIndex: 4, type: 'Фотография', fileName: 'photo_volkova.jpg', status: 'confirmed', uploadedAt: '2025-04-28', verified: true },
  { applicantIndex: 4, type: 'Согласие на обработку персональных данных', fileName: 'consent_volkova.pdf', status: 'confirmed', uploadedAt: '2025-04-28', verified: true },
  { applicantIndex: 5, type: 'Паспорт', fileName: 'passport_orlov.pdf', status: 'confirmed', uploadedAt: '2025-05-05', verified: true },
  { applicantIndex: 5, type: 'Аттестат или диплом', fileName: 'attestat_orlov.pdf', status: 'confirmed', uploadedAt: '2025-05-05', verified: true },
  { applicantIndex: 5, type: 'СНИЛС', fileName: 'snils_orlov.pdf', status: 'confirmed', uploadedAt: '2025-05-05', verified: true },
  { applicantIndex: 5, type: 'Результаты ЕГЭ', fileName: 'ege_orlov.pdf', status: 'confirmed', uploadedAt: '2025-05-06', verified: true },
  { applicantIndex: 5, type: 'Фотография', fileName: 'photo_orlov.jpg', status: 'unchecked', uploadedAt: '2025-05-06' },
  { applicantIndex: 6, type: 'Паспорт', fileName: 'passport_sokolova.pdf', status: 'confirmed', uploadedAt: '2025-05-06', verified: true },
  { applicantIndex: 6, type: 'Аттестат или диплом', fileName: 'attestat_sokolova.pdf', status: 'confirmed', uploadedAt: '2025-05-06', verified: true },
  { applicantIndex: 6, type: 'СНИЛС', fileName: 'snils_sokolova.pdf', status: 'needs_clarification', uploadedAt: '2025-05-07', comment: 'Номер СНИЛС не совпадает с анкетой' },
  { applicantIndex: 7, type: 'Паспорт', fileName: 'passport_kravtsov.pdf', status: 'rejected', uploadedAt: '2025-05-07', comment: 'Срок действия паспорта истёк' },
  { applicantIndex: 7, type: 'Аттестат или диплом', fileName: 'attestat_kravtsov.pdf', status: 'confirmed', uploadedAt: '2025-05-07', verified: true },
  { applicantIndex: 7, type: 'Медицинская справка', fileName: 'medical_kravtsov.pdf', status: 'unchecked', uploadedAt: '2025-05-08' },
  { applicantIndex: 8, type: 'Паспорт', fileName: 'passport_lebedeva.pdf', status: 'confirmed', uploadedAt: '2025-05-08', verified: true },
  { applicantIndex: 8, type: 'Аттестат или диплом', fileName: 'attestat_lebedeva.pdf', status: 'confirmed', uploadedAt: '2025-05-08', verified: true },
  { applicantIndex: 8, type: 'СНИЛС', fileName: 'snils_lebedeva.pdf', status: 'confirmed', uploadedAt: '2025-05-08', verified: true },
  { applicantIndex: 8, type: 'Согласие на обработку персональных данных', fileName: 'consent_lebedeva.pdf', status: 'unchecked', uploadedAt: '2025-05-09' },
  { applicantIndex: 9, type: 'Паспорт', fileName: 'passport_gromov.pdf', status: 'unchecked', uploadedAt: '2025-05-09' },
  { applicantIndex: 9, type: 'Фотография', fileName: 'photo_gromov.jpg', status: 'unchecked', uploadedAt: '2025-05-09' },
];

async function main() {
  await prisma.applicationStatusHistory.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.document.deleteMany();
  await prisma.application.deleteMany();
  await prisma.applicant.deleteMany();
  await prisma.programRequiredDocument.deleteMany();
  await prisma.program.deleteMany();
  await prisma.documentType.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();

  const roles = await Promise.all(
    [
      { name: 'operator', description: 'Оператор' },
      { name: 'manager', description: 'Менеджер приёмной комиссии' },
      { name: 'accountant', description: 'Бухгалтер' },
      { name: 'admin', description: 'Администратор' },
    ].map((r) => prisma.role.create({ data: r })),
  );

  const roleMap = Object.fromEntries(roles.map((r) => [r.name, r.id]));
  const hash = await bcrypt.hash('demo123', 10);

  const users = await Promise.all(
    [
      { email: 'operator@crm.local', fullName: 'Никитина О.В.', role: 'operator' },
      { email: 'manager@crm.local', fullName: 'Романов И.П.', role: 'manager' },
      { email: 'accountant@crm.local', fullName: 'Федорова М.В.', role: 'accountant' },
      { email: 'admin@crm.local', fullName: 'Захаров А.С.', role: 'admin' },
    ].map((u) =>
      prisma.user.create({
        data: {
          email: u.email,
          fullName: u.fullName,
          passwordHash: hash,
          roleId: roleMap[u.role],
        },
      }),
    ),
  );

  const manager = users.find((u) => u.email === 'manager@crm.local')!;
  const accountant = users.find((u) => u.email === 'accountant@crm.local')!;

  const docTypes = await Promise.all(
    [
      'Паспорт',
      'Аттестат или диплом',
      'СНИЛС',
      'Результаты ЕГЭ',
      'Медицинская справка',
      'Документы особых прав',
      'Фотография',
      'Согласие на обработку персональных данных',
    ].map((name) => prisma.documentType.create({ data: { name } })),
  );

  const typeMap = Object.fromEntries(docTypes.map((t) => [t.name, t.id]));

  const programs = await Promise.all(
    [
      { code: '09.03.01', name: 'Информатика и вычислительная техника', studyForm: 'Очная', price: 60000 },
      { code: '38.03.01', name: 'Экономика', studyForm: 'Очная', price: 55000 },
      { code: '40.03.01', name: 'Юриспруденция', studyForm: 'Заочная', price: 0 },
    ].map((p) => prisma.program.create({ data: p })),
  );

  const [informatics, economics, law] = programs;

  const applicants = await Promise.all(
    APPLICANT_SEED.map((a) =>
      prisma.applicant.create({
        data: {
          ...a,
          birthDate: new Date(a.birthDate),
          passportIssueDate: a.passportIssueDate ? new Date(a.passportIssueDate) : undefined,
          createdAt: new Date(a.createdAt),
        },
      }),
    ),
  );

  const defaultRequiredDocNames = [
    'Паспорт',
    'Аттестат или диплом',
    'СНИЛС',
    'Результаты ЕГЭ',
    'Фотография',
    'Согласие на обработку персональных данных',
  ];

  await Promise.all(
    programs.flatMap((program) =>
      defaultRequiredDocNames.map((name) =>
        prisma.programRequiredDocument.create({
          data: {
            programId: program.id,
            documentTypeId: typeMap[name],
          },
        }),
      ),
    ),
  );

  const [kuznetsova, , morozova, fedorov, volkova, orlov, , kravtsov, lebedeva] = applicants;

  const apps = await Promise.all([
    prisma.application.create({
      data: {
        applicantId: kuznetsova.id,
        programId: informatics.id,
        source: 'personal_account',
        admissionBasis: 'budget',
        status: 'approved',
        createdAt: new Date('2025-05-02'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: kuznetsova.id,
        programId: economics.id,
        source: 'website',
        admissionBasis: 'contract',
        status: 'needs_payment',
        createdAt: new Date('2025-05-03'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: volkova.id,
        programId: informatics.id,
        source: 'office',
        admissionBasis: 'budget',
        status: 'paid',
        createdAt: new Date('2025-04-30'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: volkova.id,
        programId: economics.id,
        source: 'website',
        admissionBasis: 'contract',
        status: 'approved',
        createdAt: new Date('2025-05-01'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: volkova.id,
        programId: law.id,
        source: 'personal_account',
        admissionBasis: 'budget',
        status: 'on_review',
        createdAt: new Date('2025-05-05'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: morozova.id,
        programId: law.id,
        source: 'website',
        admissionBasis: 'budget',
        status: 'needs_clarification',
        createdAt: new Date('2025-05-04'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: fedorov.id,
        programId: informatics.id,
        source: 'personal_account',
        admissionBasis: 'contract',
        status: 'new',
        createdAt: new Date('2025-05-06'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: applicants[1].id,
        programId: informatics.id,
        source: 'office',
        admissionBasis: 'contract',
        status: 'on_review',
        createdAt: new Date('2025-05-03'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: applicants[1].id,
        programId: law.id,
        source: 'website',
        admissionBasis: 'budget',
        status: 'needs_clarification',
        createdAt: new Date('2025-05-07'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: orlov.id,
        programId: economics.id,
        source: 'website',
        admissionBasis: 'contract',
        status: 'needs_payment',
        createdAt: new Date('2025-05-05'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: applicants[6].id,
        programId: law.id,
        source: 'office',
        admissionBasis: 'budget',
        status: 'on_review',
        createdAt: new Date('2025-05-06'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: kravtsov.id,
        programId: informatics.id,
        source: 'personal_account',
        admissionBasis: 'contract',
        status: 'on_review',
        createdAt: new Date('2025-05-07'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: kravtsov.id,
        programId: economics.id,
        source: 'website',
        admissionBasis: 'contract',
        status: 'new',
        createdAt: new Date('2025-05-08'),
      },
    }),
    prisma.application.create({
      data: {
        applicantId: lebedeva.id,
        programId: economics.id,
        source: 'website',
        admissionBasis: 'contract',
        status: 'needs_payment',
        createdAt: new Date('2025-05-08'),
      },
    }),
  ]);

  const appKuznetsovaEconomics = apps[1];
  const appVolkovaInformatics = apps[2];
  const appOrlovEconomics = apps[9];
  const appLebedevaEconomics = apps[13];
  const appFedorovInformatics = apps[6];

  await Promise.all(
    DOCUMENT_SEED.map((doc) => {
      const applicant = applicants[doc.applicantIndex];
      const slug = doc.fileName.replace(/\.[^.]+$/, '');
      return prisma.document.create({
        data: {
          applicantId: applicant.id,
          documentTypeId: typeMap[doc.type],
          filePath: `uploads/${applicant.id}/${slug}.pdf`,
          fileName: doc.fileName,
          status: doc.status,
          comment: doc.comment,
          uploadedAt: new Date(doc.uploadedAt),
          verifiedById: doc.verified ? manager.id : undefined,
          verifiedAt: doc.verified ? new Date(doc.uploadedAt) : undefined,
        },
      });
    }),
  );

  await prisma.payment.create({
    data: {
      applicationId: appKuznetsovaEconomics.id,
      paymentType: 'Оплата обучения (1 семестр)',
      totalAmount: 55000,
      requiredAmount: 55000,
      paidAmount: 55000,
      remainingAmount: 0,
      paymentDate: new Date('2025-05-10'),
      status: 'confirmed',
      paymentDocumentPath: 'uploads/payments/receipt_kuznetsova_sem1.pdf',
      comment: 'Подтверждено бухгалтерией',
      confirmedById: accountant.id,
      confirmedAt: new Date('2025-05-10'),
    },
  });

  await prisma.payment.create({
    data: {
      applicationId: appKuznetsovaEconomics.id,
      paymentType: 'Оплата обучения (2 семестр)',
      totalAmount: 55000,
      requiredAmount: 55000,
      paidAmount: 0,
      remainingAmount: 55000,
      status: 'awaiting',
    },
  });

  await prisma.payment.create({
    data: {
      applicationId: appVolkovaInformatics.id,
      paymentType: 'Оплата обучения (1 семестр)',
      totalAmount: 60000,
      requiredAmount: 60000,
      paidAmount: 60000,
      remainingAmount: 0,
      paymentDate: new Date('2025-05-02'),
      status: 'confirmed',
      paymentDocumentPath: 'uploads/payments/receipt_volkova.pdf',
      confirmedById: accountant.id,
      confirmedAt: new Date('2025-05-02'),
    },
  });

  await prisma.payment.create({
    data: {
      applicationId: appOrlovEconomics.id,
      paymentType: 'Оплата обучения (1 семестр)',
      totalAmount: 55000,
      requiredAmount: 55000,
      paidAmount: 0,
      remainingAmount: 55000,
      status: 'awaiting',
    },
  });

  await prisma.payment.create({
    data: {
      applicationId: appLebedevaEconomics.id,
      paymentType: 'Оплата обучения (1 семестр)',
      totalAmount: 55000,
      requiredAmount: 55000,
      paidAmount: 27500,
      remainingAmount: 27500,
      paymentDate: new Date('2025-05-09'),
      status: 'partial',
      paymentDocumentPath: 'uploads/payments/receipt_lebedeva_partial.pdf',
      comment: 'Внесена предоплата 50%',
      confirmedById: accountant.id,
      confirmedAt: new Date('2025-05-09'),
    },
  });

  await prisma.payment.create({
    data: {
      applicationId: appFedorovInformatics.id,
      paymentType: 'Оплата обучения (1 семестр)',
      totalAmount: 60000,
      requiredAmount: 60000,
      paidAmount: 0,
      remainingAmount: 60000,
      status: 'awaiting',
    },
  });

  await prisma.applicationStatusHistory.createMany({
    data: [
      {
        applicationId: apps[0].id,
        changedById: manager.id,
        oldStatus: 'on_review',
        newStatus: 'approved',
        comment: 'Комплект документов проверен',
        changedAt: new Date('2025-05-05T14:30:00'),
      },
      {
        applicationId: appKuznetsovaEconomics.id,
        oldStatus: 'approved',
        newStatus: 'needs_payment',
        comment: 'Договорная форма обучения',
        changedAt: new Date('2025-05-06T10:00:00'),
      },
      {
        applicationId: appVolkovaInformatics.id,
        changedById: accountant.id,
        oldStatus: 'needs_payment',
        newStatus: 'paid',
        comment: 'Оплата подтверждена',
        changedAt: new Date('2025-05-02T16:20:00'),
      },
      {
        applicationId: apps[5].id,
        changedById: users.find((u) => u.email === 'operator@crm.local')!.id,
        oldStatus: 'new',
        newStatus: 'needs_clarification',
        comment: 'Не хватает документов',
        changedAt: new Date('2025-05-05T11:15:00'),
      },
      {
        applicationId: apps[7].id,
        changedById: users.find((u) => u.email === 'operator@crm.local')!.id,
        oldStatus: 'new',
        newStatus: 'on_review',
        changedAt: new Date('2025-05-04T09:40:00'),
      },
      {
        applicationId: apps[11].id,
        changedById: manager.id,
        oldStatus: 'new',
        newStatus: 'on_review',
        comment: 'Принято в работу',
        changedAt: new Date('2025-05-08T13:00:00'),
      },
    ],
  });

  console.log(`Seed completed: ${applicants.length} applicants, ${DOCUMENT_SEED.length} documents. Demo users: *@crm.local / demo123`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
