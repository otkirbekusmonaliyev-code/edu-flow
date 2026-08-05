// api/src/groups/dto/create-group.dto.ts
import { IsNotEmpty, IsString, IsUUID, IsDateString, IsOptional, IsInt, Min } from 'class-validator';

export class CreateGroupDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsUUID()
  courseId: string;

  @IsNotEmpty()
  @IsUUID()
  teacherId: string;

  @IsNotEmpty()
  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxStudents?: number = 20;

  // ✅ Fillial (majburiy emas, keyin qo'shish uchun)
  @IsOptional()
  @IsString()
  branch?: string;
}