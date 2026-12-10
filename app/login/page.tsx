import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <div
      className="flex min-h-screen items-center justify-center p-5"
      style={{
        background:
          "radial-gradient(1200px 600px at 10% -10%,#26478A 0,transparent 60%),radial-gradient(900px 500px at 110% 110%,#4B33C9 0,transparent 55%),var(--navy)",
      }}
    >
      <div className="flex w-full max-w-[400px] flex-col gap-3.5 rounded-[26px] bg-white p-7 shadow-[0_30px_80px_#0006]">
        <div className="text-[34px] font-extrabold tracking-[-0.06em]">
          say<span className="text-blue">.</span>
        </div>
        <div>
          <h1 className="text-[23px] font-bold">Admin sign in</h1>
          <div className="mt-[3px] text-[13px] text-muted">
            Team members only. Every sign-in is logged.
          </div>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
