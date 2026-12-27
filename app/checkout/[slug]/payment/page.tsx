import { notFound } from "next/navigation";
import { Receipt } from "@/components/receipt";
import { publicOrder } from "@/lib/orders";

export const dynamic = "force-dynamic";

export default async function PaymentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: invoice } = await params;
  const order = await publicOrder(invoice);
  if (!order) notFound();
  return <Receipt order={order} payment />;
}
