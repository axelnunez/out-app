import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-light-gray">
      {/* header */}
      <div className="bg-navy text-white px-6 pt-12 pb-8">
        <Link href="/settings" className="inline-block mb-4">
          <ArrowLeft size={22} className="text-white/60" />
        </Link>
        <h1 className="text-2xl font-bold">privacy policy</h1>
        <p className="text-white/50 text-sm mt-1">last updated: february 2025</p>
      </div>

      {/* content */}
      <div className="px-6 py-8 max-w-lg mx-auto space-y-8">
        <Section title="what we collect">
          <ul className="space-y-2">
            <li>your email address (for login)</li>
            <li>your display name</li>
            <li>daily check-in data: mood rating, sleep/eat/move habits</li>
            <li>songs you share (via spotify search, no spotify account data)</li>
            <li>messages with the ai coach</li>
            <li>inner circle names and contact info you provide</li>
          </ul>
        </Section>

        <Section title="what we don't collect">
          <ul className="space-y-2">
            <li>your location</li>
            <li>your phone contacts</li>
            <li>your browsing history</li>
            <li>health records or medical information</li>
            <li>payment information (handled by stripe)</li>
          </ul>
        </Section>

        <Section title="how we use it">
          <ul className="space-y-2">
            <li>to provide the service — showing your check-ins, tracking progress, powering the ai coach</li>
            <li>to show you your journey over time</li>
            <li>to notify you about circle activity (if you enable notifications)</li>
            <li>we never use your data for advertising</li>
          </ul>
        </Section>

        <Section title="who sees it">
          <ul className="space-y-2">
            <li>your data is yours. only you can see your check-in details, mood scores, and coach conversations.</li>
            <li>your inner circle can see whether you checked in today and your general mood trend — not the details.</li>
            <li>we never sell, share, or monetize your personal data.</li>
          </ul>
        </Section>

        <Section title="data deletion">
          <p>
            you can delete all your data at any time from settings. this permanently removes
            everything — check-ins, messages, songs, circle data, and your account. there is
            no recovery.
          </p>
        </Section>

        <Section title="ai coach">
          <p>
            conversations with the ai coach are sent to anthropic&apos;s claude api for processing.
            anthropic does not use api conversations to train models. we store your message
            history so you can continue conversations. you can delete all messages by deleting
            your data in settings.
          </p>
        </Section>

        <Section title="third-party services">
          <ul className="space-y-2">
            <li><strong>supabase</strong> — database and authentication</li>
            <li><strong>vercel</strong> — hosting and deployment</li>
            <li><strong>anthropic</strong> — ai coach (claude api)</li>
            <li><strong>spotify</strong> — music search (no account connection required)</li>
            <li><strong>stripe</strong> — payment processing (coming soon)</li>
          </ul>
        </Section>

        <Section title="contact">
          <p>
            questions? reach us at{" "}
            <a href="mailto:hello@imout.club" className="text-blue underline">
              hello@imout.club
            </a>
          </p>
        </Section>
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h2 className="text-navy text-base font-medium mb-2">{title}</h2>
      <div className="text-gray text-sm leading-relaxed">{children}</div>
    </div>
  );
}
