import { NextResponse } from "next/server";

import {
  getMunicipalitiesByState,
  isBrazilianState,
} from "@/services/locations/brazil-locations.service";

export const revalidate = 2592000;

export async function GET(request: Request) {
  const state = new URL(request.url).searchParams.get("uf")?.toUpperCase() ?? "";
  if (!isBrazilianState(state)) {
    return NextResponse.json({ message: "UF inválida." }, { status: 400 });
  }

  try {
    return NextResponse.json({ municipalities: await getMunicipalitiesByState(state) });
  } catch {
    return NextResponse.json(
      { message: "Não foi possível consultar os municípios agora." },
      { status: 503 },
    );
  }
}
