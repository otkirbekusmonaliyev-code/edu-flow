// api/src/teachers/dto/update-teacher.dto.ts
import { IsString, IsOptional, IsNumber, Min, IsEmail } from 'class-validator';

export class UpdateTeacherDto {
  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()  // ✅ optional qilindi
  specialization?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  monthlySalary?: number;
}