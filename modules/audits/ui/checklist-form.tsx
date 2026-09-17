"use client";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
type Item = {
  id?: string;
  title: string;
  description: string;
  is_required: boolean;
};
export function ChecklistForm({
  action,
  categories = [],
  initial = [],
  values,
}: {
  action: (formData: FormData) => void | Promise<void>;
  categories?: readonly string[];
  initial?: Item[];
  values?: { category: string; description: string; name: string };
}) {
  const [items, setItems] = useState<Item[]>(
    initial.length
      ? initial
      : [{ title: "", description: "", is_required: true }],
  );
  const update = (index: number, patch: Partial<Item>) =>
    setItems(
      items.map((item, current) =>
        current === index ? { ...item, ...patch } : item,
      ),
    );
  const move = (index: number, direction: -1 | 1) => {
    const destination = index + direction;
    if (destination < 0 || destination >= items.length) return;
    const next = [...items];
    [next[index], next[destination]] = [next[destination]!, next[index]!];
    setItems(next);
  };
  return (
    <form action={action} className="mt-7 grid gap-5">
      <datalist id="checklist-categories">
        {categories.map((category) => <option key={category} value={category} />)}
      </datalist>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-1.5 text-xs font-semibold">
          Nome
          <input
            className="rounded-control border-line min-h-10 border px-3 text-sm"
            defaultValue={values?.name}
            name="name"
            required
          />
        </label>
        <label className="grid gap-1.5 text-xs font-semibold">
          Categoria
          <input
            className="rounded-control border-line min-h-10 border px-3 text-sm"
            defaultValue={values?.category}
            list="checklist-categories"
            name="category"
          />
        </label>
      </div>
      <label className="grid gap-1.5 text-xs font-semibold">
        Descrição
        <textarea
          className="rounded-control border-line min-h-24 border px-3 py-2 text-sm"
          defaultValue={values?.description}
          name="description"
        />
      </label>
      <input name="items" type="hidden" value={JSON.stringify(items)} />
      <section className="grid gap-3">
        <div className="flex justify-between">
          <h2 className="font-bold">Itens do checklist</h2>
          <Button
            icon={<Plus className="size-4" />}
            onClick={() =>
              setItems([
                ...items,
                { title: "", description: "", is_required: true },
              ])
            }
            size="compact"
            variant="secondary"
          >
            Adicionar item
          </Button>
        </div>
        {items.map((item, index) => (
          <div
            className="border-line rounded-panel grid gap-3 border p-4 md:grid-cols-[1fr_1fr_auto_auto]"
            key={index}
          >
            <input
              aria-label={`Título do item ${index + 1}`}
              className="rounded-control border-line min-h-10 border px-3 text-sm"
              onChange={(event) => update(index, { title: event.target.value })}
              placeholder="Item"
              value={item.title}
            />
            <input
              aria-label={`Descrição do item ${index + 1}`}
              className="rounded-control border-line min-h-10 border px-3 text-sm"
              onChange={(event) =>
                update(index, { description: event.target.value })
              }
              placeholder="Orientação opcional"
              value={item.description}
            />
            <label className="flex min-h-10 items-center gap-2 text-xs">
              <input
                checked={item.is_required}
                onChange={(event) =>
                  update(index, { is_required: event.target.checked })
                }
                type="checkbox"
              />{" "}
              Obrigatório
            </label>
            <div className="flex items-center gap-1">
              <Button
                aria-label="Mover item para cima"
                disabled={index === 0}
                icon={<ArrowUp className="size-4" />}
                onClick={() => move(index, -1)}
                size="compact"
                variant="quiet"
              />
              <Button
                aria-label="Mover item para baixo"
                disabled={index === items.length - 1}
                icon={<ArrowDown className="size-4" />}
                onClick={() => move(index, 1)}
                size="compact"
                variant="quiet"
              />
            </div>
            <Button
              aria-label="Remover item"
              disabled={items.length === 1 || Boolean(item.id)}
              icon={<Trash2 className="size-4" />}
              onClick={() =>
                setItems(items.filter((_, current) => current !== index))
              }
              size="compact"
              title={
                item.id
                  ? "Itens já salvos são preservados; inclua ou reordene os itens para próximas auditorias."
                  : undefined
              }
              variant="quiet"
            />
          </div>
        ))}
      </section>
      <div>
        <Button type="submit">Salvar checklist</Button>
      </div>
    </form>
  );
}
