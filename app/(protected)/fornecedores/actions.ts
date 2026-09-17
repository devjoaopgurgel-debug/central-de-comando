"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { supplierSchema } from "@/schemas/supplier.schema";
import {
  saveSupplier,
  setSupplierActive,
} from "@/services/suppliers/suppliers.service";
type State = { message?: string; fieldErrors?: Record<string, string[]> };
export async function saveSupplierAction(
  id: string | null,
  _: State,
  form: FormData,
): Promise<State> {
  const parsed = supplierSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success)
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  const result = await saveSupplier(parsed.data, id ?? undefined);
  if (!result.success) return { message: result.message };
  revalidatePath("/fornecedores");
  if (id) {
    revalidatePath(`/fornecedores/${id}`);
    redirect(`/fornecedores/${id}`);
  }
  redirect(`/fornecedores/${result.id}`);
}
export async function setSupplierActiveAction(id: string, active: boolean) {
  await setSupplierActive(id, active);
  revalidatePath("/fornecedores");
  revalidatePath(`/fornecedores/${id}`);
}
