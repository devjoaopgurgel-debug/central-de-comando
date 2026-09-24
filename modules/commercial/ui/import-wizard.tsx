"use client";

import { Check, FileSpreadsheet, LoaderCircle, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { confirmCommercialImportAction, previewCommercialImportAction } from "@/app/(protected)/importacoes/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Table, TableCell, TableContainer, TableHead, TableRow } from "@/components/ui/table";
import { detectImportColumnMapping, parseCommercialDate, validateImportMapping } from "@/modules/commercial/application/parse-commercial-import";
import { readImportFile, type ParsedImportFile } from "@/modules/commercial/application/read-import-file";
import type { CommercialImportDraft, CommercialImportPreview, ImportCell, ImportColumnMapping } from "@/modules/commercial/domain/commercial-import";
import { DownloadImportTemplate } from "@/modules/commercial/ui/download-import-template";
import { formatDate } from "@/utils/format";

const moneyFormatter = new Intl.NumberFormat("pt-BR", { currency: "BRL", style: "currency" });
const steps = ["Enviar planilha", "Revisar", "Concluir"] as const;
type WizardFile = { parsed: ParsedImportFile; source: File };

function isUsefulRow(row: readonly ImportCell[]) { return row.some((value) => value !== null && String(value).trim() !== ""); }
function displayCell(value: ImportCell | undefined) { return value === null || value === undefined || value === "" ? "—" : String(value); }
function fileSummary(draft: CommercialImportDraft) {
  const rows = draft.rows.filter(isUsefulRow);
  const stores = new Set(rows.map((row) => String(draft.mapping.store === null ? "" : row[draft.mapping.store] ?? "").trim()).filter(Boolean));
  const dates = rows.map((row) => parseCommercialDate(draft.mapping.metric_date === null ? "" : row[draft.mapping.metric_date]!)).filter((date): date is string => Boolean(date)).sort();
  return { end: dates.at(-1) ?? null, rows: rows.length, start: dates[0] ?? null, stores: stores.size };
}
function issueGuidance(code: string) {
  const guidance: Record<string, { how: string; problem: string }> = {
    DATE_INVALID: { how: "Confira a data informada.", problem: "Data inválida" }, DATE_REQUIRED: { how: "Informe uma data.", problem: "Data não informada" },
    DUPLICATE_STORE_DATE: { how: "Mantenha apenas uma linha para esta unidade e data.", problem: "Unidade e data repetidas" },
    MONEY_INVALID: { how: "Informe um valor numérico igual ou maior que zero.", problem: "Valor inválido" }, REVENUE_REQUIRED: { how: "Informe a Venda.", problem: "Venda não informada" },
    STORE_NOT_FOUND: { how: "Confira o código ou nome da unidade.", problem: "Unidade não encontrada" }, STORE_REQUIRED: { how: "Informe a unidade.", problem: "Unidade não informada" },
    TC_INVALID: { how: "Informe um número inteiro igual ou maior que zero.", problem: "TC inválido" },
  };
  return guidance[code] ?? { how: "Confira os dados desta linha.", problem: "Dados inválidos" };
}

export function ImportWizard() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<WizardFile | null>(null);
  const [mapping, setMapping] = useState<ImportColumnMapping | null>(null);
  const [preview, setPreview] = useState<CommercialImportPreview | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const sheet = file?.parsed.sheets.find((candidate) => candidate.rows.length > 1 && candidate.rows.slice(1).some(isUsefulRow)) ?? null;
  const headers = sheet?.rows[0]?.map((value, index) => String(value ?? "").trim() || `Coluna ${index + 1}`) ?? [];
  const rows = sheet?.rows.slice(1) ?? [];
  const draft = file && mapping ? { fileName: file.source.name, headers, mapping, rows } satisfies CommercialImportDraft : null;
  const summary = draft ? fileSummary(draft) : null;

  async function chooseFile(selected: File | undefined) {
    if (!selected) return;
    setReading(true); setMessage(null); setPreview(null);
    try {
      const parsed = await readImportFile(selected);
      const firstSheet = parsed.sheets.find((candidate) => candidate.rows.length > 1 && candidate.rows.slice(1).some(isUsefulRow));
      if (!firstSheet) { setFile(null); setMapping(null); setMessage("Não encontramos linhas para importar nesta planilha."); return; }
      setFile({ parsed, source: selected });
      setMapping(detectImportColumnMapping(firstSheet.rows[0]?.map((value) => String(value ?? "")) ?? []));
      setStep(0);
    } catch {
      setFile(null); setMapping(null); setMessage("Não foi possível ler a planilha. Envie um arquivo CSV ou XLSX válido.");
    } finally { setReading(false); }
  }
  async function review() {
    if (!draft) return;
    if (validateImportMapping(draft.mapping, draft.headers.length).length) { setMessage("Não reconhecemos as colunas principais. Use o modelo oficial ou confira se a planilha contém Unidade, Data e Venda."); return; }
    setProcessing(true); setMessage(null);
    const result = await previewCommercialImportAction(draft);
    setProcessing(false);
    if (!result.success) { setMessage(result.message); return; }
    setPreview(result.preview); setStep(1);
  }
  async function confirm() {
    if (!draft || !preview?.validRows.length) return;
    setProcessing(true); setMessage(null);
    const result = await confirmCommercialImportAction(draft);
    if (!result.success) { setProcessing(false); setMessage(result.message); return; }
    router.push(`/importacoes/${result.importId}`); router.refresh();
  }

  return <div className="mt-7">
    <ol className="border-line mb-7 grid grid-cols-3 border-y py-3" aria-label="Etapas da importação">{steps.map((label, index) => <li className="flex min-w-0 items-center gap-2 px-2 sm:px-3" key={label}><span className={index <= step ? "bg-accent grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold text-white" : "bg-surface-muted text-ink-muted grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-bold"}>{index < step ? <Check aria-hidden="true" className="size-3" /> : index + 1}</span><span className={index === step ? "text-ink text-xs font-bold" : "text-ink-muted text-xs"}>{label}</span></li>)}</ol>
    {message ? <Alert title="Não foi possível avançar" tone="critical">{message}</Alert> : null}
    {step === 0 ? <section className="mt-6 grid gap-5">
      <Card className="border-dashed p-6 sm:p-8"><label className="flex min-h-48 cursor-pointer flex-col items-center justify-center text-center" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); void chooseFile(event.dataTransfer.files[0]); }}><span className="bg-accent-soft text-accent grid size-11 place-items-center rounded-full"><Upload aria-hidden="true" className="size-5" /></span><span className="text-ink mt-4 text-sm font-bold">Arraste a planilha aqui</span><span className="text-ink-muted mt-1 text-xs">ou selecione um arquivo CSV ou XLSX</span><input accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" onChange={(event) => void chooseFile(event.target.files?.[0])} ref={inputRef} type="file" /></label><div className="border-line mt-5 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between"><p className="text-ink-muted text-xs">Precisa de um modelo?</p><DownloadImportTemplate compact /></div></Card>
      {reading ? <p className="text-ink-muted flex items-center gap-2 text-sm"><LoaderCircle aria-hidden="true" className="size-4 animate-spin" /> Lendo planilha…</p> : null}
      {file && summary ? <Card className="p-5"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div className="flex min-w-0 gap-3"><span className="bg-primary-soft text-primary grid size-9 shrink-0 place-items-center rounded-full"><FileSpreadsheet aria-hidden="true" className="size-4" /></span><div><p className="text-ink truncate text-sm font-bold">{file.source.name}</p><p className="text-ink-muted mt-0.5 text-xs">{file.parsed.extension.toUpperCase()} · {(file.source.size / 1024).toFixed(1)} KB</p></div></div><Button onClick={() => inputRef.current?.click()} variant="secondary">Trocar arquivo</Button></div><dl className="border-line mt-5 grid gap-4 border-t pt-4 text-sm sm:grid-cols-3"><div><dt className="text-ink-muted text-xs">Período encontrado</dt><dd className="text-ink mt-1 font-bold">{summary.start && summary.end ? `${formatDate(summary.start)} a ${formatDate(summary.end)}` : "Confira as datas na revisão"}</dd></div><div><dt className="text-ink-muted text-xs">Unidades encontradas</dt><dd className="text-ink mt-1 font-bold" data-numeric>{summary.stores}</dd></div><div><dt className="text-ink-muted text-xs">Linhas encontradas</dt><dd className="text-ink mt-1 font-bold" data-numeric>{summary.rows}</dd></div></dl><div className="mt-5"><Button disabled={processing} onClick={() => void review()}>{processing ? "Preparando revisão…" : "Revisar planilha"}</Button></div></Card> : null}
      <details className="text-ink-muted px-1 text-xs"><summary className="cursor-pointer font-bold">Como preencher a planilha</summary><div className="mt-3 grid gap-3 sm:grid-cols-2"><p><strong className="text-ink">Obrigatórios:</strong> Unidade, Data e Venda.</p><p><strong className="text-ink">Opcionais:</strong> Meta, LY, Ticket Médio (TM), TC e Venda de Produtos.</p><p><strong className="text-ink">TC:</strong> quantidade de clientes atendidos.</p><p><strong className="text-ink">TM:</strong> valor médio gasto por cliente.</p><p><strong className="text-ink">LY:</strong> venda do mesmo período do ano anterior.</p></div></details>
    </section> : null}
    {step === 1 && preview ? <ReviewStep draft={draft!} onBack={() => setStep(0)} onConfirm={() => void confirm()} preview={preview} processing={processing} /> : null}
  </div>;
}

function ReviewStep({ draft, onBack, onConfirm, preview, processing }: { draft: CommercialImportDraft; onBack: () => void; onConfirm: () => void; preview: CommercialImportPreview; processing: boolean }) {
  const validStoreCount = new Set(preview.validRows.map((row) => row.metric?.store_id).filter(Boolean)).size;
  return <section className="mt-6 grid gap-5"><Card className="p-5"><h2 className="text-ink text-base font-bold">Revisar importação</h2><p className="text-ink-muted mt-1 text-sm">Confira os dados antes de concluir.</p><div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">{[["Linhas encontradas", preview.totalRows], ["Prontas", preview.validRows.length], ["Com problema", preview.invalidRows.length], ["Unidades", validStoreCount]].map(([label, value]) => <div className="bg-surface-muted p-3" key={String(label)}><p className="text-ink-muted text-xs">{label}</p><p className="text-ink mt-1 text-xl font-bold" data-numeric>{value}</p></div>)}</div></Card>
    {preview.invalidRows.length ? <Alert title="Encontramos algumas linhas que precisam de atenção." tone="attention">{preview.validRows.length} linhas serão importadas. {preview.invalidRows.length} linhas não serão importadas porque possuem problemas.</Alert> : <Alert title="Planilha pronta para importar." tone="healthy">Não encontramos problemas que impeçam a importação.</Alert>}
    <Card className="p-5"><h2 className="text-ink text-base font-bold">Prévia dos dados</h2><p className="text-ink-muted mt-1 text-xs">Mostrando até 8 primeiras linhas prontas para importar.</p><div className="mt-4"><TableContainer><Table><thead><tr>{["Unidade", "Data", "Venda", "Ticket Médio (TM)", "Clientes atendidos (TC)"].map((label) => <TableHead key={label}>{label}</TableHead>)}</tr></thead><tbody>{preview.validRows.slice(0, 8).map((row) => <TableRow key={row.rowNumber}><TableCell>{displayCell(row.raw[draft.mapping.store!])}</TableCell><TableCell>{row.metric?.metric_date ?? "—"}</TableCell><TableCell>{row.metric ? moneyFormatter.format(row.metric.revenue) : "—"}</TableCell><TableCell>{row.metric?.average_ticket === null || !row.metric ? "—" : moneyFormatter.format(row.metric.average_ticket)}</TableCell><TableCell>{row.metric?.transaction_count ?? "—"}</TableCell></TableRow>)}</tbody></Table></TableContainer></div></Card>
    {preview.invalidRows.length ? <Card className="p-5"><h2 className="text-ink text-base font-bold">Linhas com problema</h2><div className="mt-4 grid gap-3">{preview.invalidRows.slice(0, 10).map((row) => <div className="border-line grid gap-2 border p-3 text-sm sm:grid-cols-[5rem_1fr_1fr]" key={row.rowNumber}><p className="text-ink font-bold">Linha {row.rowNumber}</p><p className="text-critical">{issueGuidance(row.errors[0]?.code ?? "").problem}</p><p className="text-ink-muted">{issueGuidance(row.errors[0]?.code ?? "").how}</p></div>)}</div></Card> : null}
    <p className="text-ink-muted text-xs">Se já houver dados da mesma unidade na mesma data, eles serão atualizados.</p><div className="flex flex-col-reverse justify-between gap-3 sm:flex-row"><Button disabled={processing} onClick={onBack} variant="secondary">Trocar planilha</Button><Button disabled={processing || !preview.validRows.length} onClick={onConfirm} variant="accent">{processing ? "Concluindo importação…" : "Concluir importação"}</Button></div>
  </section>;
}
