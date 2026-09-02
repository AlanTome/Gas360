// Espelha src/api/graphql/field-errors.ts (não importamos de @/api aqui de
// propósito — o front não deve depender do back, só do schema GraphQL em si).

export type FieldErrorType = { field: string; messages: string[] };

export function fromFieldErrorList(errors: readonly FieldErrorType[] | null | undefined): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const error of errors ?? []) {
    result[error.field] = error.messages;
  }
  return result;
}
