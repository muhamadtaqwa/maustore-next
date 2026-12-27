import { CategoryEditor } from "@/components/admin-catalog";

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  return <CategoryEditor raw={(await params).id} />;
}
