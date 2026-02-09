export interface User {
  id: number;
  username: string;
  email?: string;
  role?: 'ADMIN' | 'DRIVER';
  sede?: number;
  sede_nome?: string;
  is_active?: boolean;
  date_joined?: string;
  is_default_password?: boolean;
}

export interface CreateUserDTO {
  username: string;
  password?: string;
  email?: string;
  role?: 'ADMIN' | 'DRIVER';
  sede?: number; // ID da sede
}
