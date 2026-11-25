import type { ErrorRequestHandler, RequestHandler } from 'express'
import { ZodError } from 'zod'
import { AppError } from '../shared/app-error.js'

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({
    error: { message: 'Ruta no encontrada' },
  })
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    res.status(400).json({
      error: {
        message: 'Datos inválidos',
        details: error.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    })
    return
  }

  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      error: { message: error.message },
    })
    return
  }

  if (error?.type === 'entity.parse.failed') {
    res.status(400).json({
      error: { message: 'El cuerpo de la petición no es un JSON válido' },
    })
    return
  }

  if (error?.code === '23505') {
    res.status(409).json({
      error: { message: 'Ya existe un registro con esos datos' },
    })
    return
  }

  if (error?.code === '22003') {
    res.status(400).json({
      error: { message: 'Un número está fuera del rango permitido' },
    })
    return
  }

  if (error?.code === '23503') {
    res.status(400).json({
      error: { message: 'El registro relacionado no existe' },
    })
    return
  }

  console.error('Error interno en la API:', error)
  res.status(500).json({
    error: { message: 'Error interno del servidor' },
  })
}
