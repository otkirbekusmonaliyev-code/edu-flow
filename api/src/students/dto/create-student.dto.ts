import { IsString, IsDateString } from 'class-validator';

export class CreateStudentDto {
  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsString()
  phone: string;

  @IsString()
  parentPhone: string;

  @IsDateString()
  birthDate: string;
}