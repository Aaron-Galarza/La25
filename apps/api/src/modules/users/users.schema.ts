import { z } from 'zod';

export const UserLoginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).email('Email inválido'),
  password: z.string().min(1, 'La contraseña es requerida').max(72),
});

export type UserLogin = z.infer<typeof UserLoginSchema>;
