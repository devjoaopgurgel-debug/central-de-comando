"use client";

import { LoaderCircle, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { permanentlyDeleteDocumentAction, permanentlyDeleteRecordsAction, purgeChangeHistoryAction, restoreDeletedRecordAction, restoreHistoryVersionAction } from "@/app/(protected)/historico/actions";
import { Button } from "@/components/ui/button";
import { Dialog, DialogCloseButton } from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { HISTORY_ENTITY_LABELS, historyRecordLabel, type ChangeHistoryRecord } from "@/modules/history/domain/history";
import { formatDateTime } from "@/utils/format";

type Confirmation = "delete" | "purge" | null;

export function HistoryList({ items, mode }: { items: ChangeHistoryRecord[]; mode: "activity" | "deleted" }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [confirmation, setConfirmation] = useState<Confirmation>(null);
  const [clearAll, setClearAll] = useState(false);
  const [passwordStep, setPasswordStep] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string>();
  const [successMessage, setSuccessMessage] = useState<string>();
  const [pending, setPending] = useState(false);
  const router = useRouter();
  const selectedItems = useMemo(() => items.filter((item) => selected.includes(item.id)), [items, selected]);
  if (!items.length) return <EmptyState title={mode === "deleted" ? "Nenhum item excluído." : "Nenhuma alteração registrada."} description={mode === "deleted" ? "Itens excluídos aparecerão aqui e poderão ser restaurados." : "As alterações importantes da operação aparecerão aqui."} />;
  const deleted = mode === "deleted";
  const selectedDocumentCount = selectedItems.filter((item) => item.entity_type === "document").length;
  const actionLabel = deleted ? "Excluir permanentemente" : "Limpar selecionados";
  const close = () => { setConfirmation(null); setPasswordStep(false); setPassword(""); setMessage(undefined); setClearAll(false); };
  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
  async function restoreSelected() {
    setPending(true); setMessage(undefined);
    const results = await Promise.all(selectedItems.map((item) => restoreDeletedRecordAction(item.entity_type, item.entity_id, {})));
    setPending(false);
    if (results.some((result) => result.message)) { setMessage("Alguns itens não puderam ser restaurados. Confira a lista e tente novamente."); return; }
    setSelected([]); router.refresh();
  }
  async function confirm() {
    if (!confirmation) return;
    setPending(true); setMessage(undefined); setSuccessMessage(undefined);
    try {
      const result = confirmation === "purge"
        ? await purgeChangeHistoryAction(selectedItems.map((item) => item.id), clearAll, password)
        : selectedItems.length === 1 && selectedItems[0]?.entity_type === "document"
          ? await permanentlyDeleteDocumentAction(selectedItems[0].entity_id, password)
          : await permanentlyDeleteRecordsAction(selectedItems.map((item) => ({ entity_id: item.entity_id, entity_type: item.entity_type })), password);
      if (!result.success) { setMessage(result.message); return; }
      const completedOperation = confirmation;
      close(); setSelected([]);
      setSuccessMessage(completedOperation === "purge" ? "Histórico de atividades limpo com sucesso." : "Item excluído permanentemente com sucesso.");
      router.refresh();
    } catch {
      setMessage("Não foi possível concluir esta operação. Tente novamente.");
    } finally {
      setPending(false);
    }
  }
  return <>
    {successMessage ? <p className="border-healthy/30 bg-healthy-soft text-healthy-ink mb-4 border px-3 py-2 text-sm" role="status">{successMessage}</p> : null}
    <div className="mb-3 flex flex-wrap items-center gap-3 text-sm">
      <label className="text-ink flex min-h-10 items-center gap-2 font-semibold"><input checked={selected.length === items.length} onChange={() => setSelected(selected.length === items.length ? [] : items.map((item) => item.id))} type="checkbox" /> Selecionar todos</label>
      {selected.length ? <div className="border-line bg-surface flex flex-wrap items-center gap-2 border px-3 py-2"><span className="text-ink text-xs font-bold">{selected.length} {selected.length === 1 ? "item selecionado" : "itens selecionados"}</span>{deleted ? <><Button disabled={pending} onClick={() => void restoreSelected()} size="compact" variant="secondary">Restaurar selecionados</Button><Button disabled={pending || selectedDocumentCount > 0} onClick={() => setConfirmation("delete")} size="compact" title={selectedDocumentCount ? "Documentos devem ser excluídos individualmente." : undefined} variant="danger">Excluir permanentemente</Button>{selectedDocumentCount ? <span className="text-ink-muted text-xs">{selectedDocumentCount} {selectedDocumentCount === 1 ? "documento precisa" : "documentos precisam"} ser excluído individualmente para limpar o arquivo com segurança.</span> : null}</> : <Button disabled={pending} onClick={() => setConfirmation("purge")} size="compact" variant="danger">Limpar selecionados</Button>}</div> : null}
      {!deleted ? <Button onClick={() => { setSelected(items.map((item) => item.id)); setClearAll(true); setConfirmation("purge"); }} size="compact" variant="quiet">Limpar todo o histórico</Button> : null}
    </div>
    <div className="divide-line border-line bg-surface divide-y border">{items.map((item) => <HistoryListItem checked={selected.includes(item.id)} item={item} key={item.id} mode={mode} onDelete={() => { setSelected([item.id]); setConfirmation("delete"); }} onSelect={() => toggle(item.id)} />)}</div>
    <Dialog description={confirmation === "purge" ? "Isso apaga apenas o histórico de atividades. Seus registros do sistema não serão excluídos." : "Esta ação não poderá ser desfeita."} footer={<><DialogCloseButton onClick={close} />{passwordStep ? <Button disabled={pending || !password} onClick={() => void confirm()} variant="danger">{pending ? <LoaderCircle className="size-4 animate-spin" /> : actionLabel}</Button> : <Button onClick={() => setPasswordStep(true)} variant="danger">Continuar</Button>}</>} onClose={close} open={confirmation !== null} title={passwordStep ? "Confirme sua identidade" : confirmation === "purge" ? "Limpar histórico de atividades?" : "Excluir permanentemente?"}>
      {passwordStep ? <label className="grid gap-2 text-sm font-semibold">Digite sua senha atual para concluir.<input autoComplete="current-password" className="rounded-control border-line min-h-10 border px-3 font-normal" onChange={(event) => setPassword(event.target.value)} type="password" value={password} /></label> : <p className="text-ink text-sm">{confirmation === "purge" ? "Os eventos selecionados serão apagados. Seus registros e itens da Lixeira serão preservados." : `${selectedItems.length} ${selectedItems.length === 1 ? "item será excluído" : "itens serão excluídos"} permanentemente.`}</p>}
      {message ? <p className="bg-critical-soft text-critical mt-4 px-3 py-2 text-xs" role="alert">{message}</p> : null}
    </Dialog>
  </>;
}

function HistoryListItem({ checked, item, mode, onDelete, onSelect }: { checked: boolean; item: ChangeHistoryRecord; mode: "activity" | "deleted"; onDelete: () => void; onSelect: () => void }) {
  const [restoring, setRestoring] = useState(false); const [message, setMessage] = useState<string>(); const router = useRouter();
  const canRestoreVersion = ["store", "action_plan", "checklist_template", "document", "supplier", "maintenance_request"].includes(item.entity_type) && item.action !== "DELETED";
  async function restore() { setRestoring(true); const result = mode === "deleted" ? await restoreDeletedRecordAction(item.entity_type, item.entity_id, {}) : await restoreHistoryVersionAction(item.id, {}); setRestoring(false); if (result.message) setMessage(result.message); else router.refresh(); }
  return <article className="flex flex-wrap items-center gap-3 p-4"><input aria-label={`Selecionar ${historyRecordLabel(item)}`} checked={checked} className="size-4" onChange={onSelect} type="checkbox" /><div className="min-w-0 flex-1"><p className="text-ink text-sm font-bold">{HISTORY_ENTITY_LABELS[item.entity_type]} · {historyRecordLabel(item)}</p><p className="text-ink-muted mt-1 text-xs">{formatDateTime(item.occurred_at)} · {item.action.replaceAll("_", " ")}</p>{message ? <p className="text-critical mt-2 text-xs" role="alert">{message}</p> : null}</div>{(mode === "deleted" || canRestoreVersion) ? <Button disabled={restoring} icon={restoring ? <LoaderCircle className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />} onClick={() => void restore()} size="compact" variant="secondary">Restaurar</Button> : null}{mode === "deleted" ? <Button onClick={onDelete} size="compact" variant="danger">Excluir permanentemente</Button> : null}</article>;
}
