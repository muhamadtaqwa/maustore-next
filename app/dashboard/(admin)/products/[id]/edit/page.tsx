import { ProductEditor } from "@/components/admin-catalog";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return <ProductEditor raw={(await params).id} />;
}
