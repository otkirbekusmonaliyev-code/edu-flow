// api/src/attendance/dto/create-attendance.dto.ts
import { IsString, IsOptional, IsBoolean, IsDateString, IsUUID } from 'class-validator';

export class CreateAttendanceDto {
  @IsUUID()
  studentId: string;

  @IsUUID()
  groupId: string;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsBoolean()
  present?: boolean;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsUUID()
  lessonId?: string;
}