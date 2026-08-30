export const DEFAULT_PAGE_SIZE = 20;

export function parsePageParam(value: string | undefined): number {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function getTotalPages(totalCount: number, pageSize: number): number {
  return Math.max(1, Math.ceil(totalCount / pageSize));
}

export function getOffset(page: number, pageSize: number): number {
  return (page - 1) * pageSize;
}
