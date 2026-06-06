import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString } from 'class-validator';

export class CreateApplicationDto {
  @Type(() => Number)
  @IsInt()
  applicantId: number;

  @Type(() => Number)
  @IsInt()
  programId: number;

  @IsString()
  source: string;

  @IsString()
  admissionBasis: string;

  @IsOptional()
  @IsString()
  studyForm?: string;
}
