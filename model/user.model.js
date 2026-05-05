import { z } from 'zod';

export const users = [];

export const userSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});
