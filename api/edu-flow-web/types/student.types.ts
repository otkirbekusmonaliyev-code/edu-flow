export type StudentStatus =
  | "ACTIVE"
  | "FROZEN"
  | "LEFT"
  | "GRADUATED";

export interface Student {
  id: string;

  firstName: string;

  lastName: string;

  phone: string;

  parentPhone: string;

  note?: string;

  status: StudentStatus;

  createdAt: string;

  updatedAt: string;
}