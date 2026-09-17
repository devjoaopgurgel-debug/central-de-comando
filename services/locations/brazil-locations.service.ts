import "server-only";

import {
  BRAZILIAN_STATES,
  type BrazilianState,
  isBrazilianState,
  normalizeLocationName,
} from "@/lib/brazilian-states";
import type { MunicipalityValidation } from "@/lib/store-location-validation";

export {
  BRAZILIAN_STATES,
  type BrazilianState,
  isBrazilianState,
  normalizeLocationName,
};

type IbgeMunicipality = { id: number; nome: string };

export type Municipality = { id: number; name: string };

export async function getMunicipalitiesByState(
  state: string,
): Promise<Municipality[]> {
  const normalizedState = state.toUpperCase();
  if (!isBrazilianState(normalizedState)) return [];

  const response = await fetch(
    `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${normalizedState}/municipios`,
    { next: { revalidate: 60 * 60 * 24 * 30 } },
  );

  if (!response.ok) {
    throw new Error("IBGE municipalities request failed");
  }

  const municipalities = (await response.json()) as IbgeMunicipality[];
  return municipalities
    .map((municipality) => ({ id: municipality.id, name: municipality.nome }))
    .sort((first, second) => first.name.localeCompare(second.name, "pt-BR"));
}

export async function validateMunicipalityInState(
  state: string,
  city: string,
): Promise<MunicipalityValidation> {
  try {
    const municipalities = await getMunicipalitiesByState(state);
    const target = normalizeLocationName(city);
    return {
      kind: "available",
      valid: municipalities.some(
        (municipality) => normalizeLocationName(municipality.name) === target,
      ),
    };
  } catch {
    return { kind: "unavailable" };
  }
}
