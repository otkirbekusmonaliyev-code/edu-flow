import {
  IsString,
  IsOptional,
  IsDateString,
} from 'class-validator';

export class CreateLessonDto {
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsDateString()
  lessonDate: string;

  @IsString()
  groupId: string;

  @IsString()
  teacherId: string;
}