import { jwtDecode } from "jwt-decode";
import { JwtPayload } from "@/types/auth.types";

export function getUserFromToken(token: string): JwtPayload | null {
  try {
    return jwtDecode<JwtPayload>(token);
  } catch {
    return null;
  }
}