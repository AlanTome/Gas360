"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import type { MouseEvent } from "react";

import { useListNavigation } from "@/components/list-navigation-provider";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";

type TablePaginationProps = {
  page: number;
  totalPages: number;
  basePath: string;
  extraParams?: Record<string, string | undefined>;
};

function getPageNumbers(current: number, total: number): Array<number | "ellipsis"> {
  const delta = 2;
  const left = Math.max(2, current - delta);
  const right = Math.min(total - 1, current + delta);

  const range: Array<number | "ellipsis"> = [1];
  if (left > 2) range.push("ellipsis");
  for (let i = left; i <= right; i++) range.push(i);
  if (right < total - 1) range.push("ellipsis");
  if (total > 1) range.push(total);

  return range;
}

export function TablePagination({ page, totalPages, basePath, extraParams }: TablePaginationProps) {
  const { navigate } = useListNavigation();

  if (totalPages <= 1) return null;

  const hrefFor = (targetPage: number) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(extraParams ?? {})) {
      if (value) params.set(key, value);
    }
    if (targetPage !== 1) params.set("page", String(targetPage));
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  };

  function handleClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    navigate(href);
  }

  const pageNumbers = getPageNumbers(page, totalPages);

  return (
    <Pagination className="justify-end">
      <PaginationContent>
        <PaginationItem>
          <PaginationLink
            href={hrefFor(Math.max(1, page - 1))}
            onClick={(event) => handleClick(event, hrefFor(Math.max(1, page - 1)))}
            aria-label="Ir para a página anterior"
            className={page === 1 ? "pointer-events-none opacity-50" : undefined}
          >
            <ChevronLeftIcon />
          </PaginationLink>
        </PaginationItem>
        {pageNumbers.map((item, index) =>
          item === "ellipsis" ? (
            <PaginationItem key={`ellipsis-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink
                href={hrefFor(item)}
                onClick={(event) => handleClick(event, hrefFor(item))}
                isActive={item === page}
              >
                {item}
              </PaginationLink>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <PaginationLink
            href={hrefFor(Math.min(totalPages, page + 1))}
            onClick={(event) => handleClick(event, hrefFor(Math.min(totalPages, page + 1)))}
            aria-label="Ir para a próxima página"
            className={page === totalPages ? "pointer-events-none opacity-50" : undefined}
          >
            <ChevronRightIcon />
          </PaginationLink>
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}
