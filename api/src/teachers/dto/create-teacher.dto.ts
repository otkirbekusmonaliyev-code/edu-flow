// api/src/teachers/dto/create-teacher.dto.ts
import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, IsEmail } from 'class-validator';

export class CreateTeacherDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()  // ✅ optional qilindi
  specialization?: string;

  @IsNumber()
  @Min(0)
  monthlySalary: number;

  @IsString()
  @IsNotEmpty()
  password: string;
}