import { AppError } from '../../shared/app-error.js'
import * as authRepository from './auth.repository.js'
import { verifyPassword } from './auth.password.js'
import type { LoginInput } from './auth.schema.js'
import { signToken } from './auth.token.js'

const INVALID_LOGIN = 'Correo o contraseña incorrectos'
const UNKNOWN_USER_HASH = '$2b$10$lqZUn89oPMdOcGRymqzm4.JB926a2uAMnzNBRegYZTbIYEstZI25G'

export async function login(data: LoginInput) {
  const user = await authRepository.findByEmail(data.email)
  const passwordMatches = await verifyPassword(data.password, user?.password_hash ?? UNKNOWN_USER_HASH)
  if (!user || !passwordMatches) {
    throw new AppError(401, INVALID_LOGIN)
  }
  if (!user.active) {
    throw new AppError(403, 'Tu usuario está desactivado, habla con el administrador')
  }

  const { password_hash: _hash, ...publicUser } = user
  const token = signToken({ id: user.id, name: user.name, role: user.role })
  return { token, user: publicUser }
}

export async function getCurrentUser(id: number) {
  const user = await authRepository.findById(id)
  if (!user || !user.active) {
    throw new AppError(401, 'La sesión ya no es válida, vuelve a iniciar sesión')
  }
  return user
}