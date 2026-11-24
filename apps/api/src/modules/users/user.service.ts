import { AppError } from '../../shared/app-error.js'
import { hashPassword } from '../auth/auth.password.js'
import * as userRepository from './user.repository.js'
import type { CreateUserInput, UpdateUserInput } from './user.schema.js'

function isDuplicateEmail(error: unknown) {
  return (error as { code?: string }).code === '23505'
}

export function listUsers() {
  return userRepository.findAll()
}

export async function getUser(id: number) {
  const user = await userRepository.findById(id)
  if (!user) {
    throw new AppError(404, 'Usuario no encontrado')
  }
  return user
}

export async function createUser(data: CreateUserInput) {
  try {
    const id = await userRepository.create(data, await hashPassword(data.password))
    return getUser(id)
  } catch (error) {
    if (isDuplicateEmail(error)) throw new AppError(409, 'Ya existe un usuario con ese correo')
    throw error
  }
}

export async function updateUser(id: number, data: UpdateUserInput, currentUserId: number) {
  if (id === currentUserId && (data.active === false || (data.role && data.role !== 'admin'))) {
    throw new AppError(409, 'No puedes desactivarte ni quitarte el rol de administrador')
  }

  const { password, ...fields } = data
  const updated = await userRepository.update(id, fields, password ? await hashPassword(password) : undefined)
  if (!updated) {
    throw new AppError(404, 'Usuario no encontrado')
  }
  return getUser(id)
}
