import type { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import { AppError } from '../utils/appError';
import { sendError } from '../utils/response';

export const errorHandler: ErrorRequestHandler = (error: unknown, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof AppError) {
    sendError(res, error.message, error.statusCode);
    return;
  }

  if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
    sendError(res, 'Ya existe un registro con esos datos', 409);
    return;
  }
  if (error instanceof mongoose.Error.CastError || error instanceof mongoose.Error.ValidationError) {
    sendError(res, 'Los datos enviados no son válidos', 400);
    return;
  }

  const status = error instanceof Error && 'status' in error ? error.status : null;
  if (status === 400 || status === 413 || status === 415) {
    sendError(res, status === 413 ? 'Solicitud demasiado grande' : 'El cuerpo de la solicitud no es válido', status);
    return;
  }
  console.error('[API]', req.method, req.path, error instanceof Error ? error.name : 'Error desconocido');
  sendError(res, 'Error interno del servidor', 500);
};
