import Link from "next/link";
import Image from "next/image";
import { BrandLogo } from "./brand-logo";
import { WovenBackdrop } from "./woven-backdrop";
import "@/styles/sign-in.css";

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-page">
      <WovenBackdrop />
      <aside className="auth-story" aria-label="Oceanpride Longyi">
        <Image
          src="/brand/ocean-pride-longyi-model.png"
          width={1024}
          height={1536}
          sizes="(max-width: 760px) 260px, 55vw"
          loading="eager"
          className="auth-model"
          alt="Model wearing an Oceanpride longyi and presenting a matching gift set"
        />
        <Link
          href="/login"
          className="auth-wordmark"
          aria-label="Oceanpride portals"
        >
          <BrandLogo inverse />
        </Link>
        <div className="auth-signature">
          <svg
            aria-hidden="true"
            width="86"
            height="20"
            viewBox="0 0 86 20"
            fill="none"
            stroke="currentColor"
          >
            <path d="M0 10H26M60 10H86M34 10L43 1L52 10L43 19ZM26 10L32 4L38 10L32 16ZM48 10L54 4L60 10L54 16Z" />
            <path d="M40 10L43 7L46 10L43 13Z" fill="currentColor" />
          </svg>
          <p>
            Wear with pride,
            <br />
            <em>like Ocean.</em>
          </p>
          <div>
            <span>Oceanpride Longyi</span>
            <span>Yangon, Myanmar</span>
          </div>
        </div>
      </aside>
      <section className="auth-content">{children}</section>
    </main>
  );
}
