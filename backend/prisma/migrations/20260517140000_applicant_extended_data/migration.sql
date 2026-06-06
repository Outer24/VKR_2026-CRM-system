-- AlterTable
ALTER TABLE "Applicant" ADD COLUMN "school_grades" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Applicant" ADD COLUMN "ege_results" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "Applicant" ADD COLUMN "data_processing_consent" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "Applicant" ADD COLUMN "consent_signed_at" TIMESTAMP(3);

-- DocumentType
INSERT INTO "DocumentType" ("name", "description")
VALUES ('Согласие на обработку персональных данных', 'Подписанное согласие абитуриента')
ON CONFLICT ("name") DO NOTHING;
