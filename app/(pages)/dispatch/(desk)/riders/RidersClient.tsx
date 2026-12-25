"use client";

import AdminPageHeader from "@/app/components/admin/AdminPageHeader";
import StaffDialog from "@/app/components/dispatch/StaffDialog";
import { useDialog } from "@/app/components/dialog/DialogProvider";
import { RowButton, StatusBadge } from "@/app/components/super-admin/kit";
import { notify } from "@/lib/notify";
import { getErrorMessage } from "@/redux/config/errors";
import { useCreateRiderMutation, useListRidersQuery, useSetRiderActiveMutation } from "@/redux/slices/dispatchApi";

const th = "pb-4 pr-4 text-xs font-medium uppercase tracking-wide text-neutral-500";

export default function RidersClient() {
  const riders = useListRidersQuery();
  const [createRider] = useCreateRiderMutation();
  const [setActive] = useSetRiderActiveMutation();
  const { openDialog } = useDialog();
  const rows = riders.data?.data;

  async function toggle(id: string, isActive: boolean) {
    try {
      await setActive({ id, isActive }).unwrap();
    } catch (err) {
      notify.error("Couldn't update the rider", { message: getErrorMessage(err) });
    }
  }

  const add = () =>
    openDialog(
      ({ close }) => <StaffDialog title="Add a rider" withVehicle close={close} onSubmit={(v) => createRider(v).unwrap()} />,
      { side: "center", width: "sm", title: "Add a rider" },
    );

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Riders"
        description="Who can be given deliveries."
        actions={<button type="button" onClick={add} className="h-11 rounded-xl bg-corisio-blue px-5 text-sm font-medium text-white">Add rider</button>}
      />

      <div className="rounded-2xl border border-neutral-100 bg-white p-5 sm:p-6">
        {riders.isError ? (
          <p role="alert" className="py-10 text-center text-sm text-red-600">{getErrorMessage(riders.error)}</p>
        ) : !rows ? (
          <div role="status" aria-label="Loading" className="h-32 animate-pulse rounded-lg bg-neutral-100" />
        ) : rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-neutral-500">No riders yet. Add the first one.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <caption className="sr-only">Riders</caption>
              <thead>
                <tr>
                  {["Rider", "Phone", "Vehicle", "Open deliveries", "Status", "Actions"].map((h) => (
                    <th key={h} scope="col" className={th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-t border-neutral-100 text-sm text-neutral-900">
                    <td className="py-4 pr-4 font-medium">{r.name}<span className="block text-xs font-normal text-neutral-500">{r.email}</span></td>
                    <td className="py-4 pr-4">{r.phone}</td>
                    <td className="py-4 pr-4 text-neutral-600">{r.vehicle || "-"}</td>
                    <td className="py-4 pr-4 tabular-nums">{r.openDeliveries}</td>
                    <td className="py-4 pr-4"><StatusBadge status={r.isActive ? "active" : "inactive"} /></td>
                    <td className="py-4">
                      <RowButton tone={r.isActive ? "danger" : "neutral"} onClick={() => toggle(r.id, !r.isActive)}>
                        {r.isActive ? "Switch off" : "Switch on"}
                      </RowButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
