import { withTransaction } from '../../db.js'
import { AppError } from '../../shared/app-error.js'
import * as movementRepository from './movement.repository.js'
import type { CreateMovementInput, ListMovementsFilters } from './movement.schema.js'

export function listMovements(filters: ListMovementsFilters) {
  return movementRepository.findAll(filters)
}

export async function registerMovement(data: CreateMovementInput, userId: number) {
  const id = await withTransaction(async (client) => {
    if (!(await movementRepository.isActiveUser(client, userId))) {
      throw new AppError(403, 'Tu usuario está desactivado, habla con el administrador')
    }

    const product = await movementRepository.lockProduct(client, data.product_id)
    if (!product) {
      throw new AppError(404, 'Producto no encontrado')
    }
    if (!product.active) {
      throw new AppError(409, 'El producto está inactivo')
    }

    const newStock = data.type === 'entrada' ? product.stock + data.quantity : product.stock - data.quantity
    if (newStock < 0) {
      throw new AppError(409, `Stock insuficiente, solo hay ${product.stock} disponibles`)
    }

    await movementRepository.updateStock(client, product.id, newStock)
    return movementRepository.insert(client, data, userId)
  })

  const movement = await movementRepository.findById(id)
  if (!movement) {
    throw new AppError(500, 'No se pudo leer el movimiento registrado')
  }
  return movement
}
