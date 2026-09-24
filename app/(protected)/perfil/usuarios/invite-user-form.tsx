"use client";
import { Check, Copy, LoaderCircle, UserPlus } from "lucide-react";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { inviteUserAction, type InviteUserFormState } from "@/app/(protected)/perfil/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
const initialState: InviteUserFormState = {};
function SubmitButton(){const {pending}=useFormStatus();return <Button className="w-full" disabled={pending} icon={pending?<LoaderCircle className="size-4 animate-spin"/>:<UserPlus className="size-4"/>} type="submit">{pending?"Adicionando…":"Adicionar usuário"}</Button>}
function CopySetupLink({setupLink}:{setupLink:string}){const [copied,setCopied]=useState(false);async function copy(){await navigator.clipboard.writeText(setupLink);setCopied(true)}return <div className="mt-4 grid gap-2"><label className="text-ink text-xs font-semibold" htmlFor="setup-link">Link para definir a senha</label><div className="flex gap-2"><input className="rounded-control border-line bg-surface-muted text-ink min-w-0 flex-1 border px-3 py-2 text-xs" id="setup-link" readOnly value={setupLink}/><Button aria-label="Copiar link" icon={copied?<Check className="size-4"/>:<Copy className="size-4"/>} onClick={copy} size="compact" variant="secondary">{copied?"Copiado":"Copiar"}</Button></div><p className="text-ink-muted text-xs leading-5">Envie este link diretamente para o usuário. Ele será usado para definir a primeira senha de acesso ao NEXO.</p></div>}
export function InviteUserForm(){const [state,action]=useActionState(inviteUserAction,initialState);return <form action={action} className="grid gap-4" noValidate><Input autoComplete="name" error={state.fieldErrors?.displayName?.[0]} id="displayName" label="Nome" name="displayName" type="text"/><Input autoCapitalize="none" autoComplete="email" error={state.fieldErrors?.email?.[0]} id="email" label="Email" name="email" type="email"/><p className="text-ink-muted text-xs">Tipo de acesso: <strong className="text-ink">Usuário</strong></p>{state.message?<Alert title="Usuário não adicionado" tone="critical">{state.message}</Alert>:null}{state.success?<Alert title="Usuário adicionado com sucesso." tone="healthy"><CopySetupLink setupLink={state.setupLink!}/></Alert>:null}<SubmitButton/></form>}
