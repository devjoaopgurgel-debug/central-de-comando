import { PageContainer } from "@/components/layout/page-container";
import { Card } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";

export default function UnitsLoading() {
  return (
    <PageContainer size="wide">
      <div className="border-line border-b pb-6">
        <div className="bg-line h-3 w-24 animate-pulse rounded" />
        <div className="bg-line mt-3 h-9 w-52 animate-pulse rounded" />
      </div>
      <Card className="mt-7">
        <LoadingState label="Carregando unidades" rows={6} />
      </Card>
    </PageContainer>
  );
}
