import { IsString } from 'class-validator';

export class AddStudentDto {
  @IsString()
  groupId: string;

  @IsString()
  studentId: string;
}