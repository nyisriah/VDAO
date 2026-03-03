import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name too short'),
    email: z.string().email('Invalid email format'),
    password: z.string().min(8, 'Password must be at least 8 characters')
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string()
  })
});

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name too short').optional(),
    email: z.string().email('Invalid email format').optional()
  })
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters')
  })
});

export const applyHostSchema = z.object({
  body: z.object({
    reason: z.string().min(10, 'Please provide a more detailed reason')
  })
});

export const handleHostRequestSchema = z.object({
  body: z.object({
    status: z.enum(['APPROVED', 'REJECTED']),
    adminNote: z.string().optional()
  })
});

export const createBookingSchema = z.object({
  body: z.object({
    villaId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Villa ID'),
    dateStart: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid start date'),
    dateEnd: z.string().refine((val) => !isNaN(Date.parse(val)), 'Invalid end date')
  }).refine((data) => new Date(data.dateStart) < new Date(data.dateEnd), {
    message: 'Start date must be before end date',
    path: ['dateStart']
  })
});

export const initiatePaymentSchema = z.object({
  body: z.object({
    method: z.enum(['FIAT', 'CRYPTO'])
  })
});

export const villaSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Name too short'),
    description: z.string().min(10, 'Description too short'),
    location: z.object({
      address: z.string(),
      city: z.string(),
      country: z.string(),
      coordinates: z.object({
        lat: z.number(),
        lng: z.number()
      }).optional()
    }),
    pricing: z.object({
      weekday: z.number().positive(),
      weekend: z.number().positive()
    }),
    amenities: z.array(z.string()),
    images: z.array(z.string().url()),
    isDaoVilla: z.boolean().optional()
  })
});

export const tonLoginChallengeSchema = z.object({
  body: z.object({
    walletAddress: z.string().min(10, 'Invalid wallet address')
  })
});

export const tonLoginVerifySchema = z.object({
  body: z.object({
    walletAddress: z.string().min(10, 'Invalid wallet address'),
    signature: z.string().min(10, 'Invalid signature'),
    publicKey: z.string().min(10, 'Invalid public key')
  })
});
