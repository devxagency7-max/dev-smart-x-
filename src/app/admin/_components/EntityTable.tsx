"use client";

import type { ReactNode } from "react";
import { EmptyState } from "./ui";

export type Column<T> = {
  header: string;
  /** Cell content. */
  render: (item: T) => ReactNode;
  /** Applied to both the header cell and every body cell in the column. */
  className?: string;
  /** Hide on small screens where horizontal room runs out first. */
  hideBelowLg?: boolean;
};

/**
 * Scrollable CMS listing table.
 *
 * Every tab used to hand-roll this markup, which is how the old dashboard
 * ended up with tables that had no empty state and inconsistent padding.
 */
export function EntityTable<T extends { id: string }>({
  items,
  columns,
  emptyLabel,
  emptyHint,
  rowActions,
}: {
  items: T[];
  columns: Column<T>[];
  emptyLabel: string;
  emptyHint?: string;
  rowActions?: (item: T) => ReactNode;
}) {
  if (items.length === 0) {
    return <EmptyState label={emptyLabel} hint={emptyHint} />;
  }

  return (
    <div className="w-full overflow-x-auto text-xs">
      <table className="w-full text-start border-collapse">
        <thead>
          <tr className="border-b border-white/10 text-white/40 uppercase font-syne font-bold">
            {columns.map((col) => (
              <th
                key={col.header}
                scope="col"
                className={`py-3 px-3 text-start whitespace-nowrap ${col.className ?? ""} ${
                  col.hideBelowLg ? "hidden lg:table-cell" : ""
                }`}
              >
                {col.header}
              </th>
            ))}
            {rowActions && (
              <th scope="col" className="py-3 px-3 text-center whitespace-nowrap">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
              {columns.map((col) => (
                <td
                  key={col.header}
                  className={`py-3 px-3 align-top ${col.className ?? ""} ${
                    col.hideBelowLg ? "hidden lg:table-cell" : ""
                  }`}
                >
                  {col.render(item)}
                </td>
              ))}
              {rowActions && (
                <td className="py-3 px-3 align-top">
                  <div className="flex items-center justify-center gap-2">{rowActions(item)}</div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Header strip for the add/edit form that replaces the table. */
export function FormHeader({ title, onCancel }: { title: string; onCancel: () => void }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 pb-2">
      <span className="font-syne font-bold text-sm text-brand-cyan uppercase">{title}</span>
      <button
        type="button"
        onClick={onCancel}
        aria-label="Close form"
        className="text-white/40 hover:text-white cursor-pointer text-xs font-syne font-semibold"
      >
        Cancel
      </button>
    </div>
  );
}

/** Wrapper that gives every add/edit form the same framing. */
export function EntityForm({
  title,
  onSubmit,
  onCancel,
  children,
}: {
  title: string;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  children: ReactNode;
}) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-4 border border-white/5 p-4 sm:p-6 rounded-2xl bg-white/[0.01]"
    >
      <FormHeader title={title} onCancel={onCancel} />
      {children}
    </form>
  );
}
