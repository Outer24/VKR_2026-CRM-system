import { IsArray, IsBoolean, IsEmail, IsInt, IsOptional, IsString } from 'class-validator';

export class CreateApplicantDto {
  @IsString()
  fullName: string;

  @IsString()
  birthDate: string;

  @IsOptional()
  @IsString()
  gender?: string;

  @IsOptional()
  @IsString()
  citizenship?: string;

  @IsOptional()
  @IsString()
  snils?: string;

  @IsString()
  phone: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  passportSeries?: string;

  @IsOptional()
  @IsString()
  passportNumber?: string;

  @IsOptional()
  @IsString()
  passportIssueDate?: string;

  @IsOptional()
  @IsString()
  passportIssuedBy?: string;

  @IsOptional()
  @IsString()
  passportDepartmentCode?: string;

  @IsOptional()
  @IsString()
  registrationAddress?: string;

  @IsOptional()
  @IsString()
  educationLevel?: string;

  @IsOptional()
  @IsString()
  educationInstitution?: string;

  @IsOptional()
  @IsInt()
  graduationYear?: number;

  @IsOptional()
  @IsArray()
  schoolGrades?: { subject: string; grade: string }[];

  @IsOptional()
  @IsArray()
  egeResults?: { subject: string; score: number }[];

  @IsOptional()
  @IsBoolean()
  dataProcessingConsent?: boolean;
}
