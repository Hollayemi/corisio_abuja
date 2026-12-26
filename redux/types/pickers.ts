/** Someone the customer trusts to collect a pickup order. */
export type Picker = { id: string; name: string; phone: string; email: string };

export type PickerDraft = Omit<Picker, "id">;

export type SetOrderPickerRequest = { orderId: string; pickerId?: string };
