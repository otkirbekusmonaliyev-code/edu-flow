import { IsEnum, IsString, IsOptional } from 'class-validator';
import { ReportType } from '@prisma/client';

export class CreateReportDto {
  @IsString()
  title: string;

  @IsEnum(ReportType)
  type: ReportType;

  @IsOptional()
  fromDate?: Date;

  @IsOptional()
  toDate?: Date;
}