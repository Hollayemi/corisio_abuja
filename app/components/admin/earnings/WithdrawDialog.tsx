"use client";

import { useRef, useState } from "react";
import { btn, inputClass } from "@/app/components/admin/settings/store/fields";
import { formatNaira } from "@/app/utils/product";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useRequestPayoutMutation } from "@/redux/slices/payoutsApi";
import type { PayoutSummary } from "@/redux/types";

/** Ask Corisio to pay out cleared earnings to the saved bank account. */
export function WithdrawDialog({
  storeId,
  summary,
  close,
}: {
  storeId: string;
  summary: PayoutSummary;
  close: () => void;
}) {
  const [raw, setRaw] = useState("");
  const [error, setError] = useState("");
  const [request, { isLoading }] = useRequestPayoutMutation();
  // One id per dialog, so pressing the button twice (or retrying a slow request) can't pay out twice.
  const clientRequestId = useRef(crypto.randomUUID());

  const amount = Number(raw);
  const min = summary.minWithdrawal ?? 0;
  const bank = summary.bankAccount;

  const problem =
    raw === ""
      ? null
      : !Number.isFinite(amount) || amount <= 0
        ? "Enter an amount greater than zero."
        : amount > summary.available
          ? `You can withdraw up to ${formatNaira(summary.available)}.`
          : amount < min
            ? `The minimum withdrawal is ${formatNaira(min)}.`
            : null;
  const valid = raw !== "" && !problem;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!valid || isLoading) return;
    setError("");
    try {
      await request({ storeId, amount, clientRequestId: clientRequestId.current }).unwrap();
      notify.success("Withdrawal requested", { message: `${formatNaira(amount)} will be sent to ${bank?.bankName}.` });
      close();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <form onSubmit={submit} className="p-6">
      <h2 className="text-lg font-semibold text-neutral-900">Withdraw earnings</h2>
      <p className="mt-1 text-sm text-neutral-500">
        Available now: <span className="font-medium tabular-nums text-neutral-900">{formatNaira(summary.available)}</span>
      </p>

      <label htmlFor="withdraw-amount" className="mt-6 block text-sm font-medium text-neutral-900">
        Amount
      </label>
      <div className="relative mt-1.5">
        <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm text-neutral-500">
          ₦
        </span>
        <input
          id="withdraw-amount"
          inputMode="decimal"
          autoFocus
          value={raw}
          onChange={(e) => setRaw(e.target.value.replace(/[^\d.]/g, ""))}
          aria-invalid={!!problem}
          aria-describedby="withdraw-help"
          placeholder="0.00"
          className={`${inputClass} pl-8 tabular-nums`}
        />
      </div>
      <div className="mt-2 flex items-start justify-between gap-3 text-sm">
        <p id="withdraw-help" className={problem ? "text-red-600" : "text-neutral-500"}>
          {problem ?? (min > 0 ? `Minimum ${formatNaira(min)}.` : "Enter how much to withdraw.")}
        </p>
        <button type="button" className={`${btn.ghost} shrink-0`} onClick={() => setRaw(String(summary.available))}>
          Withdraw all
        </button>
      </div>

      {bank && (
        <div className="mt-6 rounded-xl bg-neutral-50 px-4 py-3 text-sm">
          <p className="text-neutral-500">Paid to</p>
          <p className="mt-0.5 font-medium text-neutral-900">
            {bank.accountName}
            <span className="font-normal text-neutral-600">
              {" "}
              · {bank.bankName} ending {bank.accountLast4}
            </span>
          </p>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={close} disabled={isLoading} className={btn.secondary}>
          Cancel
        </button>
        <button type="submit" disabled={!valid || isLoading} className={btn.primary}>
          {isLoading ? "Requesting..." : valid ? `Withdraw ${formatNaira(amount)}` : "Withdraw"}
        </button>
      </div>
    </form>
  );
}
