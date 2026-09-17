import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/ui/page-header";
import { TutorialGuide } from "@/modules/tutorial/ui/tutorial-guide";

export default function TutorialPage() {
  return (
    <PageContainer size="wide">
      <PageHeader
        description="Encontre instruções diretas para as rotinas de gestão comercial e operacional da Rede Rubens."
        eyebrow="Ajuda"
        title="Tutorial"
      />
      <TutorialGuide />
    </PageContainer>
  );
}
