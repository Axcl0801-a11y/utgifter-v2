"use server";

import { revalidatePath } from "next/cache";
import { createRate, RateValidationError } from "@/lib/rates";

export type SubmitRateState = {
  error?: string;
  success?: boolean;
};

export async function submitRate(
  _prevState: SubmitRateState,
  formData: FormData,
): Promise<SubmitRateState> {
  const groupId = String(formData.get("groupId") ?? "");
  const value = Number(formData.get("value"));
  const currency = String(formData.get("currency") ?? "USD");
  const validForDateRaw = String(formData.get("validForDate") ?? "");

  if (!groupId) return { error: "Velg en gruppe." };
  if (!validForDateRaw) return { error: "Velg en gyldig dato." };

  const validForDate = new Date(validForDateRaw);
  if (Number.isNaN(validForDate.getTime())) {
    return { error: "Ugyldig dato." };
  }

  try {
    await createRate({ groupId, value, currency, validForDate });
  } catch (err) {
    if (err instanceof RateValidationError) return { error: err.message };
    throw err;
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true };
}
