import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import ConsentButton from "@/components/ConsentButton";
import ContactModal from "@/components/ContactModal";
import { SITE } from "@/i18n/ko";

const title = "Privacy Policy | Am I Paid Fairly?";
const description =
  "What Am I Paid Fairly? stores and what it doesn't: salary comparisons, anonymous salary reports, server logs, cookies, Google Analytics and AdSense.";

export const metadata: Metadata = {
  title,
  description,
  alternates: {
    canonical: `${SITE}/privacy`,
    languages: { en: `${SITE}/privacy`, ko: `${SITE}/ko/privacy`, "x-default": `${SITE}/privacy` },
  },
  openGraph: { title, description, url: `${SITE}/privacy`, siteName: "Am I Paid Fairly?", type: "website" },
};

const link = "text-emerald-400 underline hover:text-emerald-300";

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="mb-3 text-xl font-bold text-slate-100">{title}</h2>
      <div className="space-y-3 rounded-xl border border-dark-border bg-dark-card p-5 text-sm leading-relaxed text-slate-300 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <nav className="mb-8 text-sm text-slate-500">
          <Link href="/" className="hover:text-slate-300">Home</Link>
          <span className="mx-2">/</span>
          <span className="text-slate-300">Privacy Policy</span>
        </nav>
        <header className="mb-10">
          <h1 className="text-3xl font-extrabold leading-tight text-slate-50 sm:text-4xl">Privacy Policy</h1>
          <p className="mt-3 text-sm text-slate-500">Last updated: December 28, 2026</p>
          <p className="mt-4 text-sm leading-relaxed text-slate-300">
            amipaidfairly.com is run by one developer in South Korea. There are no accounts, and we never ask for your name or employer.
            This page lists what is stored, where, and for how long.
          </p>
        </header>

        <div className="flex flex-col gap-8">
          <Section title="Salary comparisons and calculators">
            <p>
              When you compare your salary, the job, country and amount are sent to our server, used to work out your result, and not saved.
              The take-home, offer and savings calculators run in your browser.
            </p>
            <p>
              Your browser keeps the amount in the open tab, and the home page keeps your last five comparisons in your browser&apos;s local
              storage so you can reopen them. Clearing site data removes both. Amounts are not put in the page address. The one exception is the
              savings simulator&apos;s &quot;copy link&quot; button, which adds your numbers to the link you copy so the person you send it to can see them.
            </p>
          </Section>

          <Section id="salary-reports" title="Anonymous salary reports">
            <p>Reporting your salary is optional. If you do, we store:</p>
            <ul>
              <li>Job, country, years-of-experience range, base salary and currency</li>
              <li>Total compensation, type of company and company size, if you add them</li>
              <li>The month you reported (not the day) and whether the report was approved</li>
              <li>
                A one-way code made from your IP address, job and country, used to block repeat reports on the same day. The random key behind it is
                thrown away daily, so the code can&apos;t be turned back into an address, even by us
              </li>
            </ul>
            <p>
              We use reports only to publish group statistics (the median and the 25th to 75th percentile range), and only for groups with at
              least five approved reports. We don&apos;t sell or share individual reports.
            </p>
            <p>
              Reports are deleted three years after the month they were made. Nothing in a report tells us who sent it, so we usually can&apos;t find
              yours later. If you want one removed, email us its exact details soon after sending it and we&apos;ll delete it if we can match it.
            </p>
          </Section>

          <Section title="Server logs">
            <p>
              Like most websites, our server keeps an access log: IP address, time, page address and browser type. We use it to
              keep the site running and block abuse. Old log files are deleted automatically as new ones replace them. The log doesn&apos;t include what you
              type into a salary report.
            </p>
          </Section>

          <Section title="Cookies, analytics and ads">
            <p>
              <strong className="text-slate-100">Google Analytics 4</strong> tells us which pages are visited, roughly where visitors come from
              and what kind of device they use. It sets cookies and gives your browser a random ID. We send it the job and country you compare, never the salary.
            </p>
            <p>
              <strong className="text-slate-100">Google AdSense</strong> code is installed so that we can show ads. Google and its partners may use cookies to
              choose ads based on your visits to this and other sites. You can turn off personalized ads in{" "}
              <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer" className={link}>Google Ads Settings</a>. How
              Google uses this data is explained in{" "}
              <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className={link}>
                Google&apos;s own notice
              </a>.
            </p>
            <p>
              If your device is set to a time zone in the EEA, the UK or Switzerland, neither script loads until you accept. Elsewhere they load by default unless your
              browser sends a Global Privacy Control signal. You can change your choice at any time:{" "}
              <ConsentButton label="open cookie choices" className={link} />.
            </p>
          </Section>

          <Section title="Who handles the data">
            <ul>
              <li>Oracle Cloud (Japan): the website server and its access logs</li>
              <li>Neon (Singapore): the database of anonymous salary reports</li>
              <li>Google (United States and other countries): analytics and advertising</li>
            </ul>
          </Section>

          <Section title="Your rights">
            <p>
              Depending on where you live, you can ask to see, correct or delete personal data about you, object to its use, or withdraw consent.
              Where the GDPR applies, we rely on your consent for analytics, ads and salary reports, and on our legitimate interest in keeping the
              site secure for server logs. You can also complain to your local data protection authority.
            </p>
          </Section>

          <Section title="Children">
            <p>The site is not meant for children under 16, and we don&apos;t knowingly collect their data.</p>
          </Section>

          <Section title="Changes and contact">
            <p>If this policy changes, we&apos;ll update this page and the date at the top. Questions and requests go to:</p>
            <ContactModal />
          </Section>
        </div>
      </div>
    </main>
  );
}
