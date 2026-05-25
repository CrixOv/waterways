import { z } from 'zod';

export const vesselSchema = z.object({
  name: z
    .string()
    .min(1, 'vessel_validation_required')
    .max(100, 'vessel_name_too_long'),

  heightM: z
    .number({ invalid_type_error: 'vessel_validation_required' })
    .positive('vessel_validation_positive')
    .max(50, 'vessel_validation_max_height'),

  widthM: z
    .number({ invalid_type_error: 'vessel_validation_required' })
    .positive('vessel_validation_positive')
    .max(50, 'vessel_validation_max_width'),

  draftM: z
    .number({ invalid_type_error: 'vessel_validation_required' })
    .positive('vessel_validation_positive')
    .max(20, 'vessel_validation_max_draft'),

  lengthM: z
    .number({ invalid_type_error: 'vessel_validation_required' })
    .positive('vessel_validation_positive')
    .max(500, 'vessel_length_too_long'),

  speedKmh: z
    .number({ invalid_type_error: 'vessel_validation_required' })
    .positive('vessel_validation_positive')
    .max(50, 'vessel_validation_max_speed'),
});

export type VesselFormValues = z.infer<typeof vesselSchema>;
