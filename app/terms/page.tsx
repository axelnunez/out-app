import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-light-gray">
      {/* header */}
      <div className="bg-navy text-white px-6 pt-12 pb-8">
        <Link href="/settings" className="inline-block mb-4">
          <ArrowLeft size={22} className="text-white/60" />
        </Link>
        <h1 className="text-2xl font-bold">terms of service</h1>
        <p className="text-white/50 text-sm mt-1">last updated: february 2025</p>
      </div>

      {/* content */}
      <div className="px-6 py-8 max-w-lg mx-auto space-y-8">
        <Section title="what out is">
          <p>
            out is a daily wellness habit tracking tool. it helps you build consistency
            around sleep, food, and movement. it includes an ai coach for reflection,
            not therapy.
          </p>
        </Section>

        <Section title="what out is not">
          <ul className="space-y-2">
            <li>out is not a medical service, therapy platform, or crisis intervention tool.</li>
            <li>the ai coach is not a licensed therapist, counselor, or medical professional.</li>
            <li>out does not provide diagnoses, treatment plans, or medical advice.</li>
            <li>if you are in crisis, please use the resources in our &quot;get support&quot; section or call 988.</li>
          </ul>
        </Section>

        <Section title="who can use out">
          <ul className="space-y-2">
            <li>you must be 13 years or older to create an account.</li>
            <li>out is currently invite-only. you need a valid invite code to join.</li>
            <li>one account per person.</li>
          </ul>
        </Section>

        <Section title="your responsibilities">
          <ul className="space-y-2">
            <li>you are responsible for your own health and wellness decisions.</li>
            <li>information shared with the ai coach should not replace professional medical advice.</li>
            <li>treat other users in your circle with respect.</li>
            <li>don&apos;t use out to harm, harass, or impersonate others.</li>
          </ul>
        </Section>

        <Section title="your data">
          <ul className="space-y-2">
            <li>your data belongs to you. you can export or delete it at any time.</li>
            <li>we don&apos;t sell your data. ever.</li>
            <li>see our <Link href="/privacy" className="text-blue underline">privacy policy</Link> for details on what we collect and how we use it.</li>
          </ul>
        </Section>

        <Section title="subscriptions">
          <ul className="space-y-2">
            <li>out offers a free plan and a pro plan ($14.99/month).</li>
            <li>students with .edu email addresses get pro features free.</li>
            <li>you can cancel your subscription at any time.</li>
            <li>refunds are handled on a case-by-case basis — email us.</li>
          </ul>
        </Section>

        <Section title="account termination">
          <ul className="space-y-2">
            <li>you can delete your account at any time from settings.</li>
            <li>we may terminate accounts used for harmful behavior, spam, or abuse.</li>
            <li>if terminated, your data will be permanently deleted.</li>
          </ul>
        </Section>

        <Section title="changes to these terms">
          <p>
            we may update these terms from time to time. if we make significant changes,
            we&apos;ll notify you through the app. continued use after changes means you accept
            the updated terms.
          </p>
        </Section>

        <Section title="third-party services">
          <p>
            the &quot;get support&quot; resources (988 lifeline, crisis text line, etc.) are provided
            for your information. we are not affiliated with or responsible for these
            third-party services.
          </p>
        </Section>

        <Section title="contact">
          <p>
            questions about these terms? reach us at{" "}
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
