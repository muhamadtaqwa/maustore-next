import { notFound } from "next/navigation";
import { Receipt } from "@/components/receipt";
import { publicOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ invoice: string }> }) {
  const order = await publicOrder((await params).invoice);
  if (!order) notFound();
  return <Receipt order={order} />;
}
