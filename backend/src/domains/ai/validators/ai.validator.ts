import { z } from 'zod';

export const improveBulletSchema = z.object({
  bullet: z
    .string({ message: 'Bullet text is required' })
    .min(1, 'Bullet text cannot be empty')
    .max(1000, 'Bullet text cannot exceed 1000 characters'),
  mode: z.enum(['rewrite', 'clarity', 'quantify', 'technical', 'leadership', 'shorten'], {
    message: 'Invalid or missing improvement mode',
  }),
  type: z.enum(['bullet', 'summary', 'project', 'achievement']).optional().default('bullet'),
});

export type ImproveBulletInput = z.infer<typeof improveBulletSchema>;

