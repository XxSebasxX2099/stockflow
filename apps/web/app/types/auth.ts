export type Role = 'admin' | 'almacenista'

export interface SessionUser {
  id: number
  name: string
  email: string
  role: Role
}

export interface LoginResponse {
  token: string
  user: SessionUser
}

export const roleLabels: Record<Role, string> = {
  admin: 'Administrador',
  almacenista: 'Almacenista',
}
