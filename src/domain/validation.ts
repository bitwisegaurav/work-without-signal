import { OUTCOMES, type Outcome } from './types';

export interface VisitInput {
  shopName: string;
  outcome: Outcome | null;
  note: string;
}
export type FieldErrors = Partial<Record<'shopName' | 'outcome' | 'note', string>>;

/** Returns an error message per invalid field; {} means valid. */
export function validateVisit(input: VisitInput): FieldErrors {
  const errors: FieldErrors = {};
  const name = input.shopName.trim();
  if (name.length < 2) errors.shopName = 'Shop name must be at least 2 characters.';
  else if (name.length > 80) errors.shopName = 'Shop name must be 80 characters or fewer.';
  if (!input.outcome || !OUTCOMES.includes(input.outcome)) errors.outcome = 'Choose an outcome.';
  if (input.note.length > 500) errors.note = 'Note must be 500 characters or fewer.';
  return errors;
}
