"use client";

import { Check, FileSpreadsheet, LoaderCircle, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import {
  confirmCommercialImportAction,
  previewCommercialImportAction,
} from "@/app/(protected)/importacoes/actions";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@/components/ui/table";
import {
  detectImportColumnMapping,
  validateImportMapping,
} from "@/modules/commercial/application/parse-commercial-import";
import {
  readImportFile,
  type ParsedImportFile,
} from "@/modules/commercial/application/read-import-file";
import {
  IMPORT_FIELDS,
  IMPORT_FIELD_META,
  type CommercialImportDraft,
  type CommercialImportPreview,
  type ImportCell,
  type ImportColumnMapping,
  type ImportField,
} from "@/modules/commercial/domain/commercial-import";
import { DownloadImportTemplate } from "@/modules/commercial/ui/download-import-template";

const moneyFormatter = new Intl.NumberFormat("pt-BR", {
  currency: "BRL",
  style: "currency",
});

const steps = ["Arquivo", "Mapeamento", "Revisão", "Confirmação"] as const;

function displayCell(value: ImportCell | undefined) {
  return value === null || value === undefined || value === ""
    ? "—"
    : String(value);
}

function isUsefulRow(row: readonly ImportCell[]) {
  return row.some((value) => value !== null && String(value).trim() !== "");
}

type WizardFile = {
  parsed: ParsedImportFile;
  source: File;
};

export function ImportWizard() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<WizardFile | null>(null);
  const [sheetIndex, setSheetIndex] = useState(0);
  const [mapping, setMapping] = useState<ImportColumnMapping | null>(null);
  const [preview, setPreview] = useState<CommercialImportPreview | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [processing, setProcessing] = useState(false);

  const sheet = file?.parsed.sheets[sheetIndex] ?? null;
  const headers =
    sheet?.rows[0]?.map((value, index) => {
      const name = String(value ?? "").trim();
      return name || `Coluna ${index + 1}`;
    }) ?? [];
  const rows = sheet?.rows.slice(1) ?? [];
  const draft: CommercialImportDraft | null =
    file && mapping
      ? { fileName: file.source.name, headers, mapping, rows }
      : null;
  const mappingErrors = mapping
    ? validateImportMapping(mapping, headers.length)
    : [];

  async function chooseFile(selected: File | undefined) {
    if (!selected) return;
    setReading(true);
    setMessage(null);
    setPreview(null);
    try {
      const parsed = await readImportFile(selected);
      const firstUseful = parsed.sheets.find(
        (candidate) =>
          candidate.rows.length > 1 &&
          candidate.rows.slice(1).some(isUsefulRow),
      );
      if (!firstUseful) {
        setFile(null);
        setMapping(null);
        setMessage("O arquivo não possui linhas úteis para importar.");
        return;
      }
      const index = parsed.sheets.indexOf(firstUseful);
      setFile({ parsed, source: selected });
      setSheetIndex(index);
      setMapping(
        detectImportColumnMapping(
          firstUseful.rows[0]?.map((value) => String(value ?? "")) ?? [],
        ),
      );
      setStep(0);
    } catch {
      setFile(null);
      setMapping(null);
      setMessage(
        "Não foi possível ler o arquivo. Verifique se ele é um CSV ou XLSX válido.",
      );
    } finally {
      setReading(false);
    }
  }

  function changeSheet(index: number) {
    const next = file?.parsed.sheets[index];
    if (!next) return;
    setSheetIndex(index);
    setMapping(
      detectImportColumnMapping(
        next.rows[0]?.map((value) => String(value ?? "")) ?? [],
      ),
    );
    setPreview(null);
  }

  async function createPreview() {
    if (!draft || mappingErrors.length) return;
    setProcessing(true);
    setMessage(null);
    const result = await previewCommercialImportAction(draft);
    setProcessing(false);
    if (!result.success) {
      setMessage(result.message);
      return;
    }
    setPreview(result.preview);
    setStep(2);
  }

  async function confirm() {
    if (!draft || !preview?.validRows.length) return;
    setProcessing(true);
    setMessage(null);
    const result = await confirmCommercialImportAction(draft);
    if (!result.success) {
      setProcessing(false);
      setMessage(result.message);
      return;
    }
    router.push(`/importacoes/${result.importId}`);
    router.refresh();
  }

  return (
    <div className="mt-7">
      <ol
        className="border-line mb-7 grid grid-cols-4 border-y py-3"
        aria-label="Etapas da importação"
      >
        {steps.map((label, index) => (
          <li
            className="flex min-w-0 items-center gap-2 px-2 sm:px-3"
            key={label}
          >
            <span
              className={
                index <= step
                  ? "bg-accent text-white"
                  : "bg-surface-muted text-ink-muted" +
                    " grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold"
              }
            >
              {index < step ? (
                <Check aria-hidden="true" className="size-3" />
              ) : (
                index + 1
              )}
            </span>
            <span
              className={
                index === step
                  ? "text-ink text-xs font-bold"
                  : "text-ink-muted hidden text-xs sm:inline"
              }
            >
              {label}
            </span>
          </li>
        ))}
      </ol>

      {message ? (
        <Alert title="Não foi possível avançar" tone="critical">
          {message}
        </Alert>
      ) : null}

      {step === 0 ? (
        <section className="mt-6 grid gap-5">
          <Card className="border-dashed p-6 sm:p-8">
            <label
              className="flex min-h-44 cursor-pointer flex-col items-center justify-center text-center"
              onDragOver={(event) => event.preventDefault()}
              onDrop={(event) => {
                event.preventDefault();
                void chooseFile(event.dataTransfer.files[0]);
              }}
            >
              <span className="bg-accent-soft text-accent grid size-11 place-items-center rounded-full">
                <Upload aria-hidden="true" className="size-5" />
              </span>
              <span className="text-ink mt-4 text-sm font-bold">
                Selecione ou arraste uma planilha
              </span>
              <span className="text-ink-muted mt-1 text-xs">
                Formatos aceitos: CSV e XLSX
              </span>
              <input
                accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="sr-only"
                onChange={(event) => void chooseFile(event.target.files?.[0])}
                ref={inputRef}
                type="file"
              />
            </label>
            <div className="border-line mt-5 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-ink-muted text-xs leading-5">
                Primeira vez? Use o modelo oficial para começar com as colunas
                reconhecidas automaticamente.
              </p>
              <DownloadImportTemplate compact />
            </div>
          </Card>
          {reading ? (
            <p className="text-ink-muted flex items-center gap-2 text-sm">
              <LoaderCircle
                aria-hidden="true"
                className="size-4 animate-spin"
              />{" "}
              Lendo planilha…
            </p>
          ) : null}
          {file && sheet ? (
            <Card className="p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="bg-primary-soft text-primary grid size-9 shrink-0 place-items-center rounded-full">
                    <FileSpreadsheet aria-hidden="true" className="size-4" />
                  </span>
                  <div>
                    <p className="text-ink truncate text-sm font-bold">
                      {file.source.name}
                    </p>
                    <p className="text-ink-muted mt-0.5 text-xs">
                      {(file.source.size / 1024).toFixed(1)} KB ·{" "}
                      {file.parsed.extension.toUpperCase()} ·{" "}
                      {rows.filter(isUsefulRow).length} linhas encontradas
                    </p>
                  </div>
                </div>
                <Button
                  disabled={!rows.some(isUsefulRow)}
                  onClick={() => setStep(1)}
                >
                  Continuar
                </Button>
              </div>
              {file.parsed.sheets.length > 1 ? (
                <label className="mt-5 grid max-w-sm gap-1.5 text-xs font-semibold">
                  Aba da planilha
                  <select
                    className="rounded-control border-line bg-surface min-h-10 border px-3 text-sm"
                    onChange={(event) =>
                      changeSheet(Number(event.target.value))
                    }
                    value={sheetIndex}
                  >
                    {file.parsed.sheets.map((candidate, index) => (
                      <option key={candidate.name} value={index}>
                        {candidate.name} (
                        {Math.max(candidate.rows.length - 1, 0)} linhas)
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}
            </Card>
          ) : null}
        </section>
      ) : null}

      {step === 1 && mapping ? (
        <section className="mt-6 grid gap-5">
          <Card className="p-5 sm:p-6">
            <h2 className="text-ink text-base font-bold">
              Mapeamento de colunas
            </h2>
            <p className="text-ink-muted mt-1 text-sm leading-6">
              Confira as colunas identificadas automaticamente e ajuste apenas
              quando necessário.
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {IMPORT_FIELDS.map((field) => (
                <label className="grid gap-1.5" key={field}>
                  <span className="text-ink text-xs font-semibold">
                    {IMPORT_FIELD_META[field].label}
                    {IMPORT_FIELD_META[field].required ? " *" : ""}
                  </span>
                  <select
                    className="rounded-control border-line bg-surface min-h-10 border px-3 text-sm"
                    onChange={(event) =>
                      setMapping({
                        ...mapping,
                        [field]:
                          event.target.value === ""
                            ? null
                            : Number(event.target.value),
                      })
                    }
                    value={mapping[field] ?? ""}
                  >
                    <option value="">Não mapear</option>
                    {headers.map((header, index) => (
                      <option key={`${header}-${index}`} value={index}>
                        {header}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            {mappingErrors.length ? (
              <div className="mt-5">
                <Alert title="Revise o mapeamento" tone="critical">
                  {mappingErrors.join(" ")}
                </Alert>
              </div>
            ) : null}
          </Card>
          <div className="flex justify-between gap-3">
            <Button onClick={() => setStep(0)} variant="secondary">
              Voltar
            </Button>
            <Button
              disabled={
                Boolean(mappingErrors.length) ||
                !rows.some(isUsefulRow) ||
                processing
              }
              onClick={() => void createPreview()}
            >
              {processing ? "Validando…" : "Gerar revisão"}
            </Button>
          </div>
        </section>
      ) : null}

      {step === 2 && preview ? (
        <section className="mt-6 grid gap-5">
          <Card className="p-5">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-ink-muted text-xs">Linhas encontradas</p>
                <p className="text-ink mt-1 text-xl font-bold" data-numeric>
                  {preview.totalRows}
                </p>
              </div>
              <div>
                <p className="text-ink-muted text-xs">Válidas</p>
                <p className="text-healthy mt-1 text-xl font-bold" data-numeric>
                  {preview.validRows.length}
                </p>
              </div>
              <div>
                <p className="text-ink-muted text-xs">Com erro</p>
                <p
                  className="text-critical mt-1 text-xl font-bold"
                  data-numeric
                >
                  {preview.invalidRows.length}
                </p>
              </div>
            </div>
          </Card>
          <PreviewTable draft={draft!} preview={preview} />
          <div className="flex justify-between gap-3">
            <Button onClick={() => setStep(1)} variant="secondary">
              Voltar
            </Button>
            <Button
              disabled={!preview.validRows.length}
              onClick={() => setStep(3)}
            >
              Revisar confirmação
            </Button>
          </div>
        </section>
      ) : null}

      {step === 3 && preview ? (
        <section className="mt-6 grid gap-5">
          <Card className="p-5 sm:p-6">
            <h2 className="text-ink text-base font-bold">
              Confirmar importação
            </h2>
            <p className="text-ink-muted mt-2 text-sm leading-6">
              {preview.validRows.length} linhas válidas serão importadas.{" "}
              {preview.invalidRows.length} linhas possuem erros e serão
              rejeitadas.
            </p>
            {preview.invalidRows.length ? (
              <div className="mt-5">
                <Badge variant="accent">
                  A importação parcial será registrada
                </Badge>
              </div>
            ) : null}
          </Card>
          <div className="flex justify-between gap-3">
            <Button
              disabled={processing}
              onClick={() => setStep(2)}
              variant="secondary"
            >
              Voltar
            </Button>
            <Button
              disabled={processing || !preview.validRows.length}
              onClick={() => void confirm()}
              variant="accent"
            >
              {processing ? "Processando importação…" : "Confirmar importação"}
            </Button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function PreviewTable({
  draft,
  preview,
}: {
  draft: CommercialImportDraft;
  preview: CommercialImportPreview;
}) {
  const rows = [...preview.validRows, ...preview.invalidRows];
  const getValue = (row: (typeof rows)[number], field: ImportField) =>
    draft.mapping[field] === null ? undefined : row.raw[draft.mapping[field]!];
  return (
    <TableContainer>
      <Table>
        <thead>
          <tr>
            {[
              "Unidade",
              "Data",
              "Receita",
              "Meta",
              "LY",
              "Ticket médio",
              "TC",
              "Venda de produtos",
              "Situação",
            ].map((label) => (
              <TableHead key={label}>{label}</TableHead>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <TableRow key={row.rowNumber}>
              <TableCell>{displayCell(getValue(row, "store"))}</TableCell>
              <TableCell>
                {row.metric?.metric_date ??
                  displayCell(getValue(row, "metric_date"))}
              </TableCell>
              <TableCell>
                {row.metric
                  ? moneyFormatter.format(row.metric.revenue)
                  : displayCell(getValue(row, "revenue"))}
              </TableCell>
              <TableCell>
                {row.metric?.target_revenue === null || !row.metric
                  ? "—"
                  : moneyFormatter.format(row.metric.target_revenue)}
              </TableCell>
              <TableCell>
                {row.metric?.revenue_last_year === null || !row.metric
                  ? "—"
                  : moneyFormatter.format(row.metric.revenue_last_year)}
              </TableCell>
              <TableCell>
                {row.metric?.average_ticket === null || !row.metric
                  ? "—"
                  : moneyFormatter.format(row.metric.average_ticket)}
              </TableCell>
              <TableCell>{row.metric?.transaction_count ?? "—"}</TableCell>
              <TableCell>
                {row.metric?.product_sales === null || !row.metric
                  ? "—"
                  : moneyFormatter.format(row.metric.product_sales)}
              </TableCell>
              <TableCell>
                {row.errors.length ? (
                  <span className="text-critical text-xs font-semibold">
                    Linha {row.rowNumber}:{" "}
                    {row.errors.map((item) => item.message).join(" ")}
                  </span>
                ) : (
                  <span className="text-healthy text-xs font-semibold">
                    Válida
                  </span>
                )}
              </TableCell>
            </TableRow>
          ))}
        </tbody>
      </Table>
    </TableContainer>
  );
}
