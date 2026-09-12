import { Card } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";

export default function UnitsLoading() {
  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 py-7 sm:px-6 sm:py-9 lg:px-8 lg:py-10">
      <div className="border-line border-b pb-6">
        <div className="bg-line h-3 w-24 animate-pulse rounded" />
        <div className="bg-line mt-3 h-9 w-52 animate-pulse rounded" />
      </div>
      <Card className="mt-7">
        <LoadingState label="Carregando unidades" rows={6} />
      </Card>
    </main>
  );
}
