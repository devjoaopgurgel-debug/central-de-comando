"use client";

import { useEffect, useState } from "react";

import { BRAZILIAN_STATES } from "@/lib/brazilian-states";

type Municipality = { id: number; name: string };

type StateCityFieldsProps = {
  cityError?: string;
  defaultCity?: string;
  defaultState?: string;
  stateError?: string;
  optional?: boolean;
};

export function StateCityFields({
  cityError,
  defaultCity = "",
  defaultState = "",
  stateError,
  optional = false,
}: StateCityFieldsProps) {
  const [state, setState] = useState(defaultState.toUpperCase());
  const [city, setCity] = useState(defaultCity);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [isLoading, setIsLoading] = useState(Boolean(defaultState));
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!state) return;

    const controller = new AbortController();
    let mounted = true;
    fetch(`/api/localidades/municipios?uf=${encodeURIComponent(state)}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("municipalities unavailable");
        return (await response.json()) as { municipalities: Municipality[] };
      })
      .then(({ municipalities: nextMunicipalities }) => {
        if (!mounted) return;
        setMunicipalities(nextMunicipalities);
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
        if (!mounted) return;
        setMunicipalities([]);
        setMessage("Lista oficial indisponível. Informe a cidade manualmente.");
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [state]);

  const handleStateChange = (nextState: string) => {
    setState(nextState);
    setCity("");
    setMunicipalities([]);
    setMessage("");
    setIsLoading(Boolean(nextState));
  };

  return (
    <>
      <label className="grid gap-1.5 text-sm font-semibold" htmlFor="state">
        Estado (UF)
        <select
          aria-describedby={stateError ? "state-error" : undefined}
          className="rounded-control border-line bg-surface text-ink focus:border-primary focus:ring-primary/15 min-h-10 border px-3 text-sm transition-colors outline-none focus:ring-2"
          id="state"
          name="state"
          onChange={(event) => handleStateChange(event.target.value)}
          value={state}
        >
          <option value="">Selecione o estado</option>
          {BRAZILIAN_STATES.map(([code, name]) => (
            <option key={code} value={code}>{`${code} — ${name}`}</option>
          ))}
        </select>
        {stateError ? (
          <span className="text-critical text-xs" id="state-error">
            {stateError}
          </span>
        ) : null}
      </label>

      <label className="grid gap-1.5 text-sm font-semibold" htmlFor="city">
        Cidade
        {message ? (
          <input
            aria-describedby="city-message"
            className="rounded-control border-attention bg-surface text-ink focus:border-primary focus:ring-primary/15 min-h-10 border px-3 text-sm transition-colors outline-none focus:ring-2"
            id="city"
            name="city"
            onChange={(event) => setCity(event.target.value)}
            placeholder="Informe a cidade"
            required={!optional}
            value={city}
          />
        ) : (
          <select
            aria-describedby={cityError ? "city-message" : undefined}
            className="rounded-control border-line bg-surface text-ink focus:border-primary focus:ring-primary/15 disabled:bg-surface-muted min-h-10 border px-3 text-sm transition-colors outline-none focus:ring-2 disabled:cursor-not-allowed"
            disabled={!state || isLoading}
            id="city"
            name="city"
            onChange={(event) => setCity(event.target.value)}
            required={!optional}
            value={city}
          >
            <option value="">
              {isLoading ? "Carregando cidades…" : "Selecione a cidade"}
            </option>
            {defaultCity &&
            !municipalities.some(
              (municipality) => municipality.name === defaultCity,
            ) ? (
              <option value={defaultCity}>{defaultCity}</option>
            ) : null}
            {municipalities.map((municipality) => (
              <option key={municipality.id} value={municipality.name}>
                {municipality.name}
              </option>
            ))}
          </select>
        )}
        {cityError || message ? (
          <span
            className={
              message ? "text-attention text-xs" : "text-critical text-xs"
            }
            id="city-message"
            role={message ? "status" : undefined}
          >
            {cityError ?? message}
          </span>
        ) : null}
      </label>
    </>
  );
}
