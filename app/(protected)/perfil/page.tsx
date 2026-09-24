import { ShieldCheck, Users } from "lucide-react";
import Link from "next/link";

import { ChangePasswordForm } from "@/app/(protected)/perfil/change-password-form";
import { ChangeEmailForm } from "@/app/(protected)/perfil/change-email-form";
import { PageContainer } from "@/components/layout/page-container";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { userRoleLabel } from "@/modules/auth/domain/user-profile";
import { getCurrentUserProfile } from "@/services/auth/user-profiles.service";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<{ mensagem?: string }> }) {
  const { mensagem } = await searchParams;
  const profile = await getCurrentUserProfile();
  return <PageContainer size="default"><PageHeader description="Consulte seus dados de acesso e mantenha sua senha protegida." eyebrow="Conta" title="Meu perfil" />
    {mensagem === "sem-permissao" ? <div className="mt-6"><Alert title="Acesso restrito" tone="attention">Você não possui permissão para gerenciar usuários.</Alert></div> : null}
    {!profile ? <Alert title="Perfil ainda não disponível" tone="attention">Seu acesso ao sistema continua ativo, mas o perfil precisa ser associado por um administrador.</Alert> : <div className="mt-7 grid gap-6 lg:grid-cols-2"><Card className="p-5"><h2 className="text-ink text-base font-bold">Dados de acesso</h2><dl className="mt-5 grid gap-4 text-sm"><div><dt className="text-ink-muted text-xs font-semibold">Nome</dt><dd className="text-ink mt-1">{profile.displayName || "Não informado"}</dd></div><div><dt className="text-ink-muted text-xs font-semibold">Tipo de acesso</dt><dd className="text-ink mt-1 inline-flex items-center gap-2 font-semibold"><ShieldCheck className="text-primary size-4" />{userRoleLabel[profile.role]}</dd></div></dl>{profile.role === "ADMIN" ? <Link className="rounded-control bg-primary mt-6 inline-flex min-h-10 items-center gap-2 px-4 text-sm font-bold text-white hover:bg-primary-hover" href="/perfil/usuarios"><Users className="size-4" />Gestão de usuários</Link> : null}</Card><Card className="p-5"><h2 className="text-ink text-base font-bold">E-mail de acesso</h2><p className="text-ink-muted mt-1 text-xs leading-5">Altere somente o e-mail usado para entrar no NEXO.</p><div className="mt-5"><ChangeEmailForm currentEmail={profile.email} /></div></Card><Card className="p-5"><h2 className="text-ink text-base font-bold">Alterar senha</h2><p className="text-ink-muted mt-1 text-xs leading-5">Confirme sua senha atual antes de definir uma nova.</p><div className="mt-5"><ChangePasswordForm /></div></Card></div>}</PageContainer>;
}
