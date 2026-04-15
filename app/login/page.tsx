import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";
import { LoadingState } from "@/components/data-state";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-100 via-white to-indigo-100 px-4">
      <Suspense fallback={<div className="w-full max-w-md"><LoadingState label="Loading sign-in..." /></div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
