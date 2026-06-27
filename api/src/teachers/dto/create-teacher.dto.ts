import { IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateTeacherDto {
  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  phone: string;

  @IsString()
  speciality: string;

  @IsNumber()
  salaryAmount: number;

  @IsOptional()
  isActive?: boolean;
}