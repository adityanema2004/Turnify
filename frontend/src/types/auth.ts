export type UserRole = "BUSINESS_OWNER" | "STAFF";

export interface AuthUser {
  token: string;
  email: string;
  name: string;
  role: UserRole;
  businessId: string | null;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  businessId: string | null;
}
