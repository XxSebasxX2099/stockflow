export type Role = 'admin' | 'almacenista'

export interface SessionUser {
  id: number
  name: string
  email: string
  role: Role
}

export interface ManagedUser extends SessionUser {
  active: boolean
  created_at: string
}

export interface NewUserInput {
  name: string
  email: string
  password: string
  role: Role
}

export interface UserChanges {
  name?: string
  role?: Role
  active?: boolean
  password?: string
}

export interface LoginResponse {
  token: string
  user: SessionUser
}

export const roleLabels: Record<Role, string> = {
  admin: 'Administrador',
  almacenista: 'Almacenista',
}
