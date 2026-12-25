"use client";
import Link from "next/link";
import { useActionState, useState } from "react";
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Truck,
  Store,
  Building2,
  ArrowRight,
  ArrowLeftRight,
  UserRound,
  LockKeyhole,
  CircleHelp,
  ChevronDown,
  LoaderCircle,
} from "lucide-react";
import { changePassword } from "@/app/actions";
import { DEMO_PASSWORD, demoUsernames } from "@/lib/auth/demo-presets";
import type { LoginPortal } from "@/lib/portals";

export function AuthForm({
  change = false,
  demo = false,
  portal = "hq",
}: {
  change?: boolean;
  demo?: boolean;
  portal?: LoginPortal;
}) {
  return change ? (
    <PasswordForm />
  ) : (
    <PortalLoginForm demo={demo} portal={portal} />
  );
}
function PortalLoginForm({
  demo,
  portal,
}: {
  demo: boolean;
  portal: LoginPortal;
}) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const label = {
    hq: "Headquarters",
    sme: "SME",
    driver: "Driver",
    branch: "Branch",
  }[portal];
  const PortalIcon = {
    driver: Truck,
    sme: Store,
    hq: ShieldCheck,
    branch: Building2,
  }[portal];
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    try {
      const response = await fetch(`/api/auth/${portal}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Unable to sign in. Try again.");
        setPending(false);
        return;
      }
      // The server returns only internal, role-derived destinations.
      if (
        typeof result.redirectTo !== "string" ||
        !result.redirectTo.startsWith("/") ||
        result.redirectTo.startsWith("//")
      )
        throw new Error("Invalid destination");
      window.location.assign(result.redirectTo);
    } catch {
      setError("Sign-in is temporarily unavailable. Please try again.");
      setPending(false);
    }
  }
  return (
    <form className="auth-form" onSubmit={submit}>
      <div className="auth-context">
        <span>
          <PortalIcon size={19} aria-hidden />
          {portal === "hq" ? label : label + " portal"}
        </span>
        <Link href="/login">
          <ArrowLeftRight size={15} aria-hidden />
          Switch portal
        </Link>
      </div>
      <div className="auth-heading">
        <h1>Welcome back</h1>
        <p>
          {
            {
              sme: "Sign in to browse the collection and manage orders.",
              driver: "Sign in to see your route and assigned deliveries.",
              branch: "Sign in to manage branch stock and retail sales.",
              hq: "Sign in to manage orders, inventory and branches.",
            }[portal]
          }
        </p>
      </div>
      <label className="field">
        Account ID or full name
        <span className="auth-input">
          <UserRound size={18} aria-hidden />
          <input
            name="username"
            required
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={100}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your account ID or full name"
            aria-describedby={error ? "login-error" : undefined}
          />
        </span>
      </label>
      <label className="field">
        Password
        <span className="auth-input password-input">
          <LockKeyhole size={18} aria-hidden />
          <input
            name="password"
            aria-label="Password"
            placeholder="Enter your password"
            required
            type={visible ? "text" : "password"}
            maxLength={128}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby={error ? "login-error" : undefined}
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </span>
      </label>
      {error && (
        <p id="login-error" role="alert" className="form-error">
          {error}
        </p>
      )}
      <button className="button primary" disabled={pending}>
        {pending ? (
          <>
            <LoaderCircle className="auth-spinner" size={18} aria-hidden />
            Signing in…
          </>
        ) : (
          <>
            Sign in <ArrowRight size={18} aria-hidden />
          </>
        )}
      </button>
      <details className="auth-help">
        <summary>
          <CircleHelp size={16} aria-hidden />
          Need help signing in?
          <ChevronDown size={16} aria-hidden />
        </summary>
        <p>
          Use the name on your account. If someone shares your name, use your
          account ID. Contact headquarters for a new account or password reset.
        </p>
      </details>
      {demo && (
        <div className="demo-credentials">
          <span>Local demo</span>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setUsername(demoUsernames[portal]);
              setPassword(DEMO_PASSWORD);
            }}
          >
            Use sample credentials
          </button>
        </div>
      )}
    </form>
  );
}
function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, {
    error: "",
  });
  return (
    <form className="auth-form" action={action}>
      <span className="portal-icon">
        <ShieldCheck size={24} />
      </span>
      <h1>Set a new password</h1>
      <p>
        Change your HQ-issued temporary password before entering your portal.
      </p>
      <label className="field">
        New password
        <input
          name="password"
          type="password"
          required
          minLength={12}
          maxLength={128}
          autoComplete="new-password"
        />
        <small>
          Use at least 12 characters and choose a different password.
        </small>
      </label>
      <label className="field">
        Confirm new password
        <input
          name="confirm"
          type="password"
          required
          minLength={12}
          maxLength={128}
          autoComplete="new-password"
        />
      </label>
      {state.error && (
        <p role="alert" className="form-error">
          {state.error}
        </p>
      )}
      <button className="button primary" disabled={pending}>
        {pending ? "Saving password…" : "Save password & continue"}
      </button>
    </form>
  );
}
