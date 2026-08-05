// api/src/groups/dto/update-group.dto.ts
import { IsOptional, IsString, IsUUID, IsDateString, IsInt, Min } from 'class-validator';

export class UpdateGroupDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsUUID()
  courseId?: string;

  @IsOptional()
  @IsUUID()
  teacherId?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  maxStudents?: number;

  // ✅ Fillial (majburiy emas)
  @IsOptional()
  @IsString()
  branch?: string;
}