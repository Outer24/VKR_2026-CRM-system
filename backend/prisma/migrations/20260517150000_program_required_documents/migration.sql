-- CreateTable
CREATE TABLE "ProgramRequiredDocument" (
    "id" SERIAL NOT NULL,
    "program_id" INTEGER NOT NULL,
    "document_type_id" INTEGER NOT NULL,

    CONSTRAINT "ProgramRequiredDocument_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ProgramRequiredDocument_program_id_document_type_id_key" ON "ProgramRequiredDocument"("program_id", "document_type_id");

-- AddForeignKey
ALTER TABLE "ProgramRequiredDocument" ADD CONSTRAINT "ProgramRequiredDocument_program_id_fkey" FOREIGN KEY ("program_id") REFERENCES "Program"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProgramRequiredDocument" ADD CONSTRAINT "ProgramRequiredDocument_document_type_id_fkey" FOREIGN KEY ("document_type_id") REFERENCES "DocumentType"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Seed default required documents for existing programs (passport, certificate, snils, ege, photo, consent)
INSERT INTO "ProgramRequiredDocument" ("program_id", "document_type_id")
SELECT p.id, dt.id
FROM "Program" p
CROSS JOIN "DocumentType" dt
WHERE dt.name IN (
  'Паспорт',
  'Аттестат или диплом',
  'СНИЛС',
  'Результаты ЕГЭ',
  'Фотография',
  'Согласие на обработку персональных данных'
)
ON CONFLICT ("program_id", "document_type_id") DO NOTHING;
