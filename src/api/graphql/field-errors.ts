// Os services do projeto retornam erro de validação como
// Record<string, string[]> (nome do campo -> mensagens) — o formato que os
// componentes de formulário (useActionState) já esperam. GraphQL não tem um
// tipo "mapa" nativo, então no schema isso vira uma lista de FieldError; esses
// dois helpers convertem entre os dois formatos nas bordas (resolver e Server
// Action).

export type FieldErrors = Record<string, string[]>;

export type FieldErrorType = { field: string; messages: string[] };

export function toFieldErrorList(errors: FieldErrors): FieldErrorType[] {
  return Object.entries(errors).map(([field, messages]) => ({ field, messages }));
}

export function fromFieldErrorList(errors: readonly FieldErrorType[] | null | undefined): FieldErrors {
  const result: FieldErrors = {};
  for (const error of errors ?? []) {
    result[error.field] = error.messages;
  }
  return result;
}
