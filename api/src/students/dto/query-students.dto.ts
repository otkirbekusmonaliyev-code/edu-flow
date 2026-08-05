import { IsOptional, IsString, IsNumberString } from 'class-validator';

export class QueryStudentsDto {
  @IsOptional()
  @IsNumberString()
  page?: number;

  @IsOptional()
  @IsNumberString()
  limit?: number;

  @IsOptional()
  @IsString()
  search?: string;
}