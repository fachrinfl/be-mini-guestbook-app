import { Request, Response, NextFunction } from 'express';
import { createError } from './errorHandler';

export const validateCreateEvent = (req: Request, res: Response, next: NextFunction) => {
  const { name } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return next(createError('Event name is required and must be a non-empty string', 400));
  }

  if (name.trim().length > 100) {
    return next(createError('Event name must be less than 100 characters', 400));
  }

  req.body.name = name.trim();
  next();
};

export const validateCreateGuest = (req: Request, res: Response, next: NextFunction) => {
  const { name, gender } = req.body;

  if (!name || typeof name !== 'string' || name.trim().length === 0) {
    return next(createError('Guest name is required and must be a non-empty string', 400));
  }

  if (name.trim().length > 50) {
    return next(createError('Guest name must be less than 50 characters', 400));
  }

  if (!gender || !['MALE', 'FEMALE'].includes(gender)) {
    return next(createError('Gender must be either MALE or FEMALE', 400));
  }

  req.body.name = name.trim();
  req.body.gender = gender;
  next();
};

export const validateEventId = (req: Request, res: Response, next: NextFunction) => {
  const { eventId } = req.params;

  if (!eventId || typeof eventId !== 'string' || eventId.trim().length === 0) {
    return next(createError('Event ID is required', 400));
  }

  req.params.eventId = eventId.trim();
  next();
};

export const validateGuestId = (req: Request, res: Response, next: NextFunction) => {
  const { guestId } = req.params;

  if (!guestId || typeof guestId !== 'string' || guestId.trim().length === 0) {
    return next(createError('Guest ID is required', 400));
  }

  req.params.guestId = guestId.trim();
  next();
};
