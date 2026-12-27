import { redirect } from "next/navigation";
import { ActionForm } from "@/components/action-form";
import { Input } from "@/components/ui/input";
import { login } from "@/app/dashboard/actions";
import { admin } from "@/lib/auth";

export default async function LoginPage() {
  if (await admin()) redirect("/dashboard");
  return <section className="panel mx-auto grid max-w-md gap-5">
    <h1 className="text-2xl font-bold">Masuk ke dashboard</h1>
    <ActionForm action={login} label="Masuk">
      <label className="form-label">Email<Input name="email" type="email" autoComplete="username" required /></label>
      <label className="form-label">Kata sandi<Input name="password" type="password" autoComplete="current-password" required /></label>
    </ActionForm>
  </section>;
}
