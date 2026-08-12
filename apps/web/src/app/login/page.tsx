import LoginForm from "./_component/LoginForm";

export default async function login() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-[#f4f6f3] px-5 py-8 sm:px-8">
      <section aria-label="Sign in" className="w-full max-w-md">
        <LoginForm />
      </section>
    </main>
  );
}
