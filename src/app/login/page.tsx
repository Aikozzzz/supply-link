import Link from "next/link";
import { Store, Truck, Building2, ShieldCheck, ArrowRight } from "lucide-react";
import { AuthLayout } from "@/components/auth-layout";
export default function Login() {
  return (
    <AuthLayout>
      <div className="portal-picker">
        <div className="auth-kicker">Oceanpride Longyi</div>
        <h1>Choose your portal</h1>
        <p>Select where you work to sign in.</p>
        {[
          {
            role: "sme",
            title: "SME portal",
            text: "Browse styles, order stock and track deliveries.",
            icon: Store,
          },
          {
            role: "driver",
            title: "Driver portal",
            text: "See your next stop and confirm deliveries.",
            icon: Truck,
          },
          {
            role: "branch",
            title: "Branch portal",
            text: "Receive stock and record retail sales.",
            icon: Building2,
          },
          {
            role: "hq",
            title: "Headquarters",
            text: "Manage orders, inventory and accounts.",
            icon: ShieldCheck,
          },
        ].map((p) => (
          <Link
            href={`/${p.role}/login`}
            className="portal-choice"
            key={p.role}
          >
            <span className="portal-icon">
              <p.icon size={21} aria-hidden />
            </span>
            <span>
              <strong>{p.title}</strong>
              <small>{p.text}</small>
            </span>
            <ArrowRight size={18} />
          </Link>
        ))}
        <small>Need an account? Contact headquarters.</small>
      </div>
    </AuthLayout>
  );
}
