import { IsOptional, IsString } from 'class-validator';

export class UpdateApplicationStatusDto {
  @IsString()
  status: string;

  @IsOptional()
  @IsString()
  comment?: string;
}
