"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type {
  DeleteStoreState,
  StoreFormState,
} from "@/app/(protected)/unidades/store-form-state";
import {
  createStoreRecord,
  deleteStoreRecord,
  updateStoreRecord,
} from "@/modules/stores/application/manage-stores";
import { storeFormSchema } from "@/schemas/store.schema";
import { cityValidationError } from "@/lib/store-location-validation";
import { validateMunicipalityInState } from "@/services/locations/brazil-locations.service";
import { isActiveStoreClassification } from "@/services/registries/general-registries.service";
import {
  createSupabaseStoreCommandGateway,
  getStoreById,
} from "@/services/stores/store.service";
import type { Store } from "@/modules/stores/domain/store";

function readStoreFormData(formData: FormData) {
  return {
    address: formData.get("address"),
    city: formData.get("city"),
    code: formData.get("code"),
    employees_count: formData.get("employees_count"),
    is_active: formData.get("is_active"),
    manager_name: formData.get("manager_name"),
    name: formData.get("name"),
    opening_date: formData.get("opening_date"),
    ownership_type: formData.get("ownership_type"),
    state: formData.get("state"),
    status: formData.get("status"),
    unit_type: formData.get("unit_type"),
  };
}

function mutationErrorMessage(): string {
  return "Não foi possível salvar a unidade. Tente novamente.";
}

async function locationErrors(data: { city: string; state: string }) {
  const message = cityValidationError(
    await validateMunicipalityInState(data.state, data.city),
  );
  return message ? { city: [message] } : undefined;
}

async function classificationErrors(
  data: { ownership_type: string; unit_type: string },
  current?: Pick<Store, "ownership_type" | "unit_type">,
) {
  try {
    const [unitTypeAvailable, propertyTypeAvailable] = await Promise.all([
      data.unit_type === current?.unit_type
        ? true
        : isActiveStoreClassification("unit", data.unit_type),
      data.ownership_type === current?.ownership_type
        ? true
        : isActiveStoreClassification("property", data.ownership_type),
    ]);
    return {
      ...(unitTypeAvailable
        ? {}
        : { unit_type: ["Selecione um tipo de unidade ativo."] }),
      ...(propertyTypeAvailable
        ? {}
        : { ownership_type: ["Selecione um tipo de propriedade ativo."] }),
    };
  } catch {
    return {
      ownership_type: ["Não foi possível validar o tipo de propriedade."],
      unit_type: ["Não foi possível validar o tipo de unidade."],
    };
  }
}

export async function createStoreAction(
  _previousState: StoreFormState,
  formData: FormData,
): Promise<StoreFormState> {
  const parsed = storeFormSchema.safeParse(readStoreFormData(formData));

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const invalidLocation = await locationErrors(parsed.data);
  if (invalidLocation) return { fieldErrors: invalidLocation };

  const invalidClassifications = await classificationErrors(parsed.data);
  if (Object.keys(invalidClassifications).length) {
    return { fieldErrors: invalidClassifications };
  }

  let result;

  try {
    const gateway = await createSupabaseStoreCommandGateway();
    result = await createStoreRecord(gateway, parsed.data);
  } catch {
    return { message: mutationErrorMessage() };
  }

  if (!result.success) {
    if (result.reason === "unauthenticated") redirect("/login?reason=session");
    if (result.reason === "duplicate") {
      return {
        fieldErrors: { code: ["Já existe uma unidade com este código."] },
      };
    }

    return { message: mutationErrorMessage() };
  }

  revalidatePath("/unidades");
  redirect(`/unidades/${result.value.id}?notice=created`);
}

export async function updateStoreAction(
  id: string,
  _previousState: StoreFormState,
  formData: FormData,
): Promise<StoreFormState> {
  const parsed = storeFormSchema.safeParse(readStoreFormData(formData));

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const invalidLocation = await locationErrors(parsed.data);
  if (invalidLocation) return { fieldErrors: invalidLocation };

  const current = await getStoreById(id);
  if (!current.success) {
    return { message: "A unidade não existe mais ou não foi encontrada." };
  }
  const invalidClassifications = await classificationErrors(
    parsed.data,
    current.store,
  );
  if (Object.keys(invalidClassifications).length) {
    return { fieldErrors: invalidClassifications };
  }

  let result;

  try {
    const gateway = await createSupabaseStoreCommandGateway();
    result = await updateStoreRecord(gateway, id, parsed.data);
  } catch {
    return { message: mutationErrorMessage() };
  }

  if (!result.success) {
    if (result.reason === "unauthenticated") redirect("/login?reason=session");
    if (result.reason === "not_found") {
      return { message: "A unidade não existe mais ou não foi encontrada." };
    }
    if (result.reason === "duplicate") {
      return {
        fieldErrors: { code: ["Já existe uma unidade com este código."] },
      };
    }

    return { message: mutationErrorMessage() };
  }

  revalidatePath("/unidades");
  revalidatePath(`/unidades/${id}`);
  redirect(`/unidades/${id}?notice=updated`);
}

export async function deleteStoreAction(
  id: string,
  _previousState: DeleteStoreState,
  _formData: FormData,
): Promise<DeleteStoreState> {
  void _previousState;
  void _formData;

  let result;

  try {
    const gateway = await createSupabaseStoreCommandGateway();
    result = await deleteStoreRecord(gateway, id);
  } catch {
    return { message: "Não foi possível excluir a unidade. Tente novamente." };
  }

  if (!result.success) {
    if (result.reason === "unauthenticated") redirect("/login?reason=session");
    if (result.reason === "not_found") {
      return { message: "A unidade não existe mais ou não foi encontrada." };
    }

    return {
      message:
        result.message ??
        "Não foi possível excluir a unidade. Tente novamente.",
    };
  }

  revalidatePath("/unidades");
  redirect("/unidades?notice=deleted");
}
