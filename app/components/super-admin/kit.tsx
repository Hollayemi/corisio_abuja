"use client";

import { useEffect, useState, type ReactNode } from "react";
import AdminIcon, { type AdminIconName } from "@/app/components/admin/layout/AdminIcon";
import { Pagination } from "@/app/components/admin/Pagination";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import { useAuth } from "@/lib/auth/hooks";
import { hasPermission, type Permission } from "@/lib/auth/superAdmin";
import { getErrorMessage } from "@/redux/config/errors";
import type { SAListParams } from "@/redux/types";

/** UI-only permission check (hides actions). The backend is what actually enforces it. */
export function useCan(permission: Permission) {
  const { user } = useAuth();
  return hasPermission(user, permission);
}

/* ------------------------------------------------------------------ */
/* List state                                                          */
/* ------------------------------------------------------------------ */

function useDebounced<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/**
 * Search + status filter + page state for any server-paginated list. The
 * returned `params` go straight into a list query, so lists never fetch
 * everything at once.
 */
export function useListState(defaultPerPage = 20, initialStatus = "") {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(defaultPerPage);
  const debounced = useDebounced(search.trim(), 350);

  const params: SAListParams = {
    search: debounced || undefined,
    status: status || undefined,
    page,
    perPage,
  };

  return {
    params,
    search,
    status,
    page,
    perPage,
    hasFilters: !!debounced || !!status,
    setSearch: (v: string) => {
      setSearch(v);
      setPage(1);
    },
    setStatus: (v: string) => {
      setStatus(v);
      setPage(1);
    },
    setPage,
    setPerPage: (n: number) => {
      setPerPage(n);
      setPage(1);
    },
  };
}

/* ------------------------------------------------------------------ */
/* Status badge: text + dot, never colour alone                        */
/* ------------------------------------------------------------------ */

const TONES = {
  good: "bg-emerald-50 text-emerald-700",
  warn: "bg-amber-50 text-amber-700",
  bad: "bg-red-50 text-red-700",
  neutral: "bg-neutral-100 text-neutral-700",
} as const;

export type Tone = keyof typeof TONES;

const STATUS_TONES: Record<string, Tone> = {
  active: "good",
  approved: "good",
  published: "good",
  success: "good",
  delivered: "good",
  completed: "good",
  pending: "warn",
  processing: "warn",
  draft: "neutral",
  inactive: "neutral",
  suspended: "warn",
  rejected: "bad",
  blocked: "bad",
  failed: "bad",
  cancelled: "bad",
  refunded: "neutral",
};

export function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase();
  const tone = STATUS_TONES[key] ?? "neutral";
  const label = status.replace(/[_-]+/g, " ").toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${TONES[tone]}`}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Data table                                                          */
/* ------------------------------------------------------------------ */

export type Column<T> = { header: string; cell: (row: T) => ReactNode; className?: string };

type QueryLike<T> = {
  currentData?: { data: { items: T[]; total: number; page: number; perPage: number } };
  isFetching: boolean;
  isError: boolean;
  error?: unknown;
  refetch: () => unknown;
};

/**
 * The list card every page uses: loading skeleton, error with retry, empty
 * state, then the table with server-side pagination.
 */
export function DataCard<T extends { id: string }>({
  query,
  columns,
  state,
  emptyIcon,
  emptyTitle,
  emptyHint,
  onRowClick,
}: {
  query: QueryLike<T>;
  columns: Column<T>[];
  state: ReturnType<typeof useListState>;
  emptyIcon: AdminIconName;
  emptyTitle: string;
  emptyHint: string;
  onRowClick?: (row: T) => void;
}) {
  const list = query.currentData?.data;
  const loading = query.currentData === undefined && query.isFetching;

  return (
    <div className="rounded-2xl border border-neutral-100 bg-white p-5 sm:p-6">
      {loading ? (
        <div className="space-y-3" role="status" aria-label="Loading">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-12 animate-pulse rounded-lg bg-neutral-100" />
          ))}
        </div>
      ) : query.isError ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center" role="alert">
          <p className="text-sm text-neutral-600">{getErrorMessage(query.error)}</p>
          <button
            type="button"
            onClick={() => query.refetch()}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-neutral-50"
          >
            Try again
          </button>
        </div>
      ) : !list || list.items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-16 text-center">
          <span className="flex size-14 items-center justify-center rounded-full bg-neutral-100 text-neutral-400">
            <AdminIcon name={emptyIcon} className="size-7" />
          </span>
          <p className="text-sm font-medium text-neutral-900">
            {state.hasFilters ? "Nothing matches your search" : emptyTitle}
          </p>
          <p className="max-w-sm text-sm text-neutral-500">
            {state.hasFilters ? "Try a different search or clear the filters." : emptyHint}
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left">
              <thead>
                <tr className="text-xs uppercase tracking-wide text-neutral-500">
                  {columns.map((c) => (
                    <th key={c.header} scope="col" className="pb-4 pr-4 font-medium">
                      {c.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {list.items.map((row) => (
                  <tr
                    key={row.id}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={`border-b border-neutral-100 last:border-0 hover:bg-neutral-50/60 ${
                      onRowClick ? "cursor-pointer" : ""
                    }`}
                  >
                    {columns.map((c) => (
                      <td key={c.header} className={`py-4 pr-4 text-sm text-neutral-900 ${c.className ?? ""}`}>
                        {c.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            page={list.page}
            perPage={list.perPage}
            total={list.total}
            onPageChange={state.setPage}
            onPerPageChange={state.setPerPage}
          />
        </>
      )}
    </div>
  );
}

/** Search box + status select above a list. */
export function SearchBar({
  state,
  placeholder,
  statuses,
  label,
}: {
  state: ReturnType<typeof useListState>;
  placeholder: string;
  statuses?: string[];
  label: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-neutral-100 bg-white p-5 sm:p-6">
      <div className="relative min-w-0 flex-1">
        <AdminIcon name="search" className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
        <input
          type="search"
          aria-label={label}
          value={state.search}
          onChange={(e) => state.setSearch(e.target.value)}
          placeholder={placeholder}
          className="h-11 w-full rounded-xl bg-neutral-100 pl-11 pr-4 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-corisio-blue/30"
        />
      </div>
      {statuses && (
        <select
          aria-label="Filter by status"
          value={state.status}
          onChange={(e) => state.setStatus(e.target.value)}
          className="h-11 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-corisio-blue/30"
        >
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s.replace(/^\w/, (c) => c.toUpperCase())}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Confirmation with a required reason                                 */
/* ------------------------------------------------------------------ */

/**
 * Small centered dialog for suspend / block / reject / settings changes.
 * The reason is required (min 5 characters), is sent to the backend and ends up
 * in the audit log. Double submits are blocked while the call runs.
 */
export function ReasonDialog({
  title,
  description,
  confirmLabel,
  destructive = true,
  reasonRequired = true,
  onConfirm,
  close,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  reasonRequired?: boolean;
  onConfirm: (reason: string) => Promise<void>;
  close: () => void;
}) {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const tooShort = reasonRequired && reason.trim().length < 5;

  async function submit() {
    if (loading || tooShort) return;
    setLoading(true);
    setError("");
    try {
      await onConfirm(reason.trim());
      close();
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    <div className="p-6">
      <h2 className="text-base font-semibold text-neutral-900">{title}</h2>
      <p className="mt-2 text-sm text-neutral-500">{description}</p>

      {reasonRequired && (
        <label className="mt-4 block text-sm font-medium text-neutral-900">
          Reason
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            maxLength={500}
            aria-describedby="reason-help"
            className="mt-1.5 w-full rounded-lg border border-neutral-200 p-3 text-sm font-normal focus:outline-none focus:ring-2 focus:ring-corisio-blue/30"
          />
          <span id="reason-help" className="mt-1 block text-xs font-normal text-neutral-500">
            Required. Saved in the activity log{reasonRequired ? " and shared with the affected account." : "."}
          </span>
        </label>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={close}
          disabled={loading}
          className="h-10 rounded-lg border border-neutral-300 px-4 text-sm font-medium hover:bg-neutral-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={submit}
          disabled={loading || tooShort}
          className={`h-10 rounded-lg px-4 text-sm font-medium text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
            destructive ? "bg-red-600 hover:bg-red-700" : "bg-corisio-blue hover:brightness-110"
          }`}
        >
          {loading ? "Please wait..." : confirmLabel}
        </button>
      </div>
    </div>
  );
}

/** openReason({ ... }) opens a ReasonDialog in the shared dialog host. */
export function useReasonDialog() {
  const { openDialog } = useDialog();
  return (props: Omit<Parameters<typeof ReasonDialog>[0], "close">) =>
    openDialog(({ close }) => <ReasonDialog {...props} close={close} />, {
      side: "center",
      width: "sm",
      title: props.title,
    });
}

/** A small row button; hidden entirely when the admin lacks permission. */
export function RowButton({
  children,
  onClick,
  tone = "neutral",
}: {
  children: ReactNode;
  onClick: () => void;
  tone?: "neutral" | "danger" | "primary";
}) {
  const cls = {
    neutral: "border-neutral-200 text-neutral-700 hover:bg-neutral-50",
    danger: "border-red-200 text-red-600 hover:bg-red-50",
    primary: "border-corisio-blue bg-corisio-blue text-white hover:brightness-110",
  }[tone];
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`h-8 rounded-lg border px-3 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-corisio-blue ${cls}`}
    >
      {children}
    </button>
  );
}
