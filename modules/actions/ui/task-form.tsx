"use client";
import { useActionState } from "react";
import { createTaskAction } from "@/app/(protected)/acoes/actions";
export function TaskForm({
  actionId,
  responsibleNames = [],
}: {
  actionId: string;
  responsibleNames?: readonly string[];
}) {
  const [state, action] = useActionState(
    createTaskAction.bind(null, actionId),
    {},
  );
  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <datalist id="task-responsibles">
        {responsibleNames.map((name) => <option key={name} value={name} />)}
      </datalist>
      <input
        className="rounded-control border-line min-h-10 border px-3"
        name="title"
        placeholder="Título da tarefa"
      />
      <input
        className="rounded-control border-line min-h-10 border px-3"
        list="task-responsibles"
        name="responsible_name"
        placeholder="Responsável"
      />
      <input
        className="rounded-control border-line min-h-10 border px-3"
        name="due_date"
        type="date"
      />
      <select
        className="rounded-control border-line min-h-10 border px-3"
        defaultValue="PENDING"
        name="status"
      >
        <option value="PENDING">Pendente</option>
        <option value="IN_PROGRESS">Em andamento</option>
      </select>
      <textarea
        className="rounded-control border-line min-h-20 border p-3 sm:col-span-2"
        name="description"
        placeholder="Descrição opcional"
      />
      <button className="rounded-control bg-accent min-h-10 px-4 text-sm font-bold text-white sm:col-span-2">
        Adicionar tarefa
      </button>
      {state.message ? (
        <p className="text-critical sm:col-span-2">{state.message}</p>
      ) : null}
    </form>
  );
}
