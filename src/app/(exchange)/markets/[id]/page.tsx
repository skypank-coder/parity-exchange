import { MarketTrade } from "@/components/app/market-trade";

export const dynamic = "force-dynamic";

export default async function MarketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <MarketTrade marketId={id} />;
}
