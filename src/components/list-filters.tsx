"use client";

import { Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import type { FormEvent } from "react";

import { useListNavigation } from "@/components/list-navigation-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PAGE_SIZE_OPTIONS } from "@/utils/pagination";

type ListFiltersProps = {
  basePath: string;
  searchPlaceholder: string;
  currentSearch: string;
  currentPageSize: number;
};

export function ListFilters({
  basePath,
  searchPlaceholder,
  currentSearch,
  currentPageSize,
}: ListFiltersProps) {
  const searchParams = useSearchParams();
  const { navigate, isPending } = useListNavigation();

  function buildUrl(updates: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams);
    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }
    params.delete("page");
    const query = params.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    navigate(buildUrl({ q: String(formData.get("q") ?? "").trim() || undefined }));
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <Input
          key={currentSearch}
          name="q"
          defaultValue={currentSearch}
          placeholder={searchPlaceholder}
          className="w-64"
          disabled={isPending}
        />
        <Button type="submit" variant="outline" disabled={isPending}>
          {isPending ? <Loader2 className="size-4 animate-spin" /> : "Buscar"}
        </Button>
      </form>
      <Select
        items={PAGE_SIZE_OPTIONS.map((size) => ({ value: String(size), label: `${size} por página` }))}
        value={String(currentPageSize)}
        onValueChange={(value) => value && navigate(buildUrl({ pageSize: value }))}
        disabled={isPending}
      >
        <SelectTrigger className="w-40">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {PAGE_SIZE_OPTIONS.map((size) => (
            <SelectItem key={size} value={String(size)}>
              {size} por página
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
