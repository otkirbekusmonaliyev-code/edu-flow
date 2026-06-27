import { IsString } from 'class-validator';

export class RemoveStudentDto {
  @IsString()
  groupId: string;

  @IsString()
  studentId: string;
}