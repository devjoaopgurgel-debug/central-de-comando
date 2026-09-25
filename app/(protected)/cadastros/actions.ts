"use server";

import { revalidatePath } from "next/cache";

import {
  createCategory,
  createResponsible,
  createStoreClassification,
  updateCategory,
  updateResponsible,
  updateStoreClassification,
} from "@/services/registries/general-registries.service";
import {
  createVisitType,
  updateVisitType,
} from "@/services/visits/field-visits.service";
import {
  createMaintenanceType,
  updateMaintenanceType,
} from "@/services/maintenance/maintenance.service";
import {
  createDocumentCategory,
  updateDocumentCategory,
} from "@/services/documents/documents.service";
import {
  createSupplierCategory,
  updateSupplierCategory,
} from "@/services/suppliers/suppliers.service";

type BasicCategoryType = "action" | "checklist";
type CategoryType =
  | BasicCategoryType
  | "visit"
  | "maintenance"
  | "document"
  | "supplier"
  | "unit"
  | "property";
const categoryTable = (type: BasicCategoryType) =>
  type === "action" ? "action_categories" : "checklist_categories";

function revalidateCategoryConsumers(type: CategoryType) {
  revalidatePath("/cadastros");
  if (type === "document") revalidatePath("/documentos/novo");
  if (type === "unit" || type === "property") {
    revalidatePath("/unidades/nova");
    revalidatePath("/unidades");
    return;
  }
  revalidatePath(
    type === "action"
      ? "/acoes/nova"
      : type === "checklist"
        ? "/checklists/novo"
        : type === "visit"
          ? "/visitas/nova"
          : "/manutencoes/nova",
  );
}

export async function createCategoryAction(
  type: CategoryType,
  formData: FormData,
) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  if (type === "visit") await createVisitType(name);
  else if (type === "maintenance") await createMaintenanceType(name);
  else if (type === "document") await createDocumentCategory(name);
  else if (type === "supplier") await createSupplierCategory(name);
  else if (type === "unit") await createStoreClassification("unit", name);
  else if (type === "property")
    await createStoreClassification("property", name);
  else await createCategory(categoryTable(type), name);
  revalidateCategoryConsumers(type);
}

export async function updateCategoryAction(
  type: CategoryType,
  id: string,
  formData: FormData,
) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  if (type === "visit") await updateVisitType(id, { name });
  else if (type === "maintenance") await updateMaintenanceType(id, { name });
  else if (type === "document") await updateDocumentCategory(id, { name });
  else if (type === "supplier") await updateSupplierCategory(id, { name });
  else if (type === "unit")
    await updateStoreClassification("unit", id, { name });
  else if (type === "property")
    await updateStoreClassification("property", id, { name });
  else await updateCategory(categoryTable(type), id, { name });
  revalidateCategoryConsumers(type);
}

export async function setCategoryStatusAction(
  type: CategoryType,
  id: string,
  isActive: boolean,
) {
  if (type === "visit") await updateVisitType(id, { is_active: isActive });
  else if (type === "maintenance")
    await updateMaintenanceType(id, { is_active: isActive });
  else if (type === "document")
    await updateDocumentCategory(id, { is_active: isActive });
  else if (type === "supplier")
    await updateSupplierCategory(id, { is_active: isActive });
  else if (type === "unit")
    await updateStoreClassification("unit", id, { is_active: isActive });
  else if (type === "property")
    await updateStoreClassification("property", id, { is_active: isActive });
  else await updateCategory(categoryTable(type), id, { is_active: isActive });
  revalidateCategoryConsumers(type);
}

export async function createResponsibleAction(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  await createResponsible({
    email: String(formData.get("email") ?? "").trim(),
    name,
    phone: String(formData.get("phone") ?? "").trim(),
    role: String(formData.get("role") ?? "").trim(),
  });
  revalidatePath("/cadastros");
  revalidatePath("/acoes/nova");
  revalidatePath("/auditorias/nova");
  revalidatePath("/visitas/nova");
}

export async function updateResponsibleAction(id: string, formData: FormData) {
  await updateResponsible(id, {
    email: String(formData.get("email") ?? "").trim(),
    name: String(formData.get("name") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    role: String(formData.get("role") ?? "").trim(),
  });
  revalidatePath("/cadastros");
  revalidatePath("/acoes/nova");
  revalidatePath("/auditorias/nova");
  revalidatePath("/visitas/nova");
}

export async function setResponsibleStatusAction(
  id: string,
  isActive: boolean,
) {
  await updateResponsible(id, { is_active: isActive });
  revalidatePath("/cadastros");
  revalidatePath("/acoes/nova");
  revalidatePath("/auditorias/nova");
  revalidatePath("/visitas/nova");
}
