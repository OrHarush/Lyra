import { z } from 'zod';

import { objectIdSchema, positiveAmountSchema } from './common';

export const GetBudgetsSchema = z
  .object({
    year: z.string().regex(/^\d{4}$/, 'validation.required'),
    month: z
      .string()
      .regex(/^(1[0-2]|[1-9])$/, 'validation.required')
      .optional(),
  })
  .transform((data) => ({
    year: parseInt(data.year, 10),
    month: data.month === undefined ? undefined : parseInt(data.month, 10) - 1,
  }));

export type GetBudgetsQuery = z.infer<typeof GetBudgetsSchema>;

export const CreateBudgetSchema = z.object({
  categoryId: objectIdSchema,
  year: z.number().int().min(2000).max(2100),
  month: z.number().int().min(1, 'validation.required').max(12, 'validation.required'),
  limit: positiveAmountSchema,
});

export type CreateBudgetDTO = z.infer<typeof CreateBudgetSchema>;

export const CreateBudgetBulkSchema = z
  .object({
    categoryId: objectIdSchema,
    year: z.number().int().min(2000).max(2100),
    startMonth: z.number().int().min(1, 'validation.required').max(12, 'validation.required'),
    endMonth: z.number().int().min(1, 'validation.required').max(12, 'validation.required'),
    limit: positiveAmountSchema,
  })
  .superRefine((data, ctx) => {
    if (data.startMonth > data.endMonth) {
      ctx.addIssue({
        path: ['startMonth'],
        code: 'custom',
        message: 'validation.startMonthBeforeEnd',
      });
    }
  });

export type CreateBudgetBulkDTO = z.infer<typeof CreateBudgetBulkSchema>;

export const CreateBudgetForMonthsSchema = z.object({
  categoryId: objectIdSchema,
  year: z.number().int().min(2000).max(2100),
  months: z
    .array(z.number().int().min(1, 'validation.required').max(12, 'validation.required'))
    .min(1, 'validation.required')
    .max(12),
  limit: positiveAmountSchema,
});

export type CreateBudgetForMonthsDTO = z.infer<typeof CreateBudgetForMonthsSchema>;

export const UpdateBudgetSchema = z.object({
  limit: positiveAmountSchema,
});

export type UpdateBudgetDTO = z.infer<typeof UpdateBudgetSchema>;

export const BUDGET_MONTHS_MODES = ['currentMonth', 'restOfYear', 'custom'] as const;

export type BudgetMonthsMode = (typeof BUDGET_MONTHS_MODES)[number];

const categoryRequiredMessage = 'validation.selectCategory';

// Form schema: what the budget form collects (category select + limit + which months)
export const BudgetFormSchema = z.object({
  category: z
    .string({ required_error: categoryRequiredMessage, invalid_type_error: categoryRequiredMessage })
    .regex(/^[a-f\d]{24}$/i, categoryRequiredMessage),
  limit: positiveAmountSchema,
  monthsMode: z.enum(BUDGET_MONTHS_MODES).optional(),
  customMonths: z.array(z.number().int().min(1).max(12)).optional(),
});

export type BudgetFormValues = z.infer<typeof BudgetFormSchema>;
