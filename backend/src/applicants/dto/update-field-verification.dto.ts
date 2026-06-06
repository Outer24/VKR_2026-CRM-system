import { IsIn, IsOptional, IsString } from 'class-validator';

const FIELD_KEYS = [
  'fullName',
  'birthDate',
  'gender',
  'citizenship',
  'snils',
  'passportSeries',
  'passportNumber',
  'passportIssueDate',
  'passportIssuedBy',
  'passportDepartmentCode',
  'registrationAddress',
  'educationLevel',
  'educationInstitution',
  'graduationYear',
] as const;

const FIELD_STATUSES = [
  'unchecked',
  'confirmed',
  'needs_clarification',
  'rejected',
] as const;

export class UpdateFieldVerificationDto {
  @IsString()
  @IsIn(FIELD_KEYS)
  fieldKey: (typeof FIELD_KEYS)[number];

  @IsOptional()
  @IsString()
  value?: string;

  @IsOptional()
  @IsIn(FIELD_STATUSES)
  status?: (typeof FIELD_STATUSES)[number];

  @IsOptional()
  @IsString()
  comment?: string;
}
