import type { Metadata } from "next";
import Link from "next/link";
import ContactModal from "@/components/ContactModal";

export const metadata: Metadata = {
  title: "About Us | Am I Paid Fairly?",
  description:
    "Meet the team behind Am I Paid Fairly — a free global salary comparison platform covering 42 countries and 175+ occupations. Learn our story, methodology, and mission.",
  alternates: {
    canonical: "https://amipaidfairly.com/about",
    languages: {
      en: "https://amipaidfairly.com/about",
      ko: "https://amipaidfairly.com/ko/about",
      "x-default": "https://amipaidfairly.com/about",
    },
  },
  openGraph: {
    title: "About Us | Am I Paid Fairly?",
    description: "Meet the team behind Am I Paid Fairly — a free global salary comparison platform covering 42 countries and 175+ occupations. Learn our story, methodology, and mission.",
    url: "https://amipaidfairly.com/about",
    siteName: "Am I Paid Fairly?",
    type: "website",
  },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 to-slate-900 px-4 py-12">
      {/* JSON-LD: AboutPage + Person */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "AboutPage",
            name: "About Am I Paid Fairly?",
            description: "Free global salary comparison platform covering 42 countries and 175+ occupations.",
            mainEntity: {
              "@type": "Organization",
              name: "Am I Paid Fairly?",
              url: "https://amipaidfairly.com",
              logo: "https://amipaidfairly.com/icon-512.png",
              founder: {
                "@type": "Person",
                name: "Chanhyeok Oh",
                jobTitle: "Founder & Data Engineer",
                url: "https://amipaidfairly.com/about",
              },
              foundingDate: "2025",
              description: "A free, transparent salary comparison tool powered by OECD, BLS, and Big Mac Index data.",
            },
          }),
        }}
      />

      <div className="max-w-3xl mx-auto">
        {/* Breadcrumb */}
        <nav className="text-sm text-slate-500 mb-8">
          <Link href="/" className="hover:text-slate-300 transition-colors">
            Home
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-300">About</span>
        </nav>

        {/* Header */}
        <header className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-50 leading-tight">
            About Am I Paid Fairly?
          </h1>
          <p className="text-slate-400 text-sm mt-3 max-w-lg mx-auto">
            A free, transparent tool to compare your salary across 42 countries
            &mdash; built by a data engineer who wanted to answer one simple question.
          </p>
        </header>

        <div className="flex flex-col gap-10">
          {/* Founder Story */}
          <section>
            <h2 className="text-xl font-bold text-slate-100 mb-4">
              Why I Built This
            </h2>
            <div className="bg-dark-card rounded-xl border border-dark-border p-6">
              {/* Founder profile card */}
              <div className="flex items-start gap-4 mb-5 pb-5 border-b border-dark-border">
                {/* Placeholder profile image — 교체 필요: public/images/founder.jpg */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center text-white text-xl font-bold shrink-0">
                  CO
                </div>
                <div>
                  <p className="text-slate-100 font-bold text-lg">Chanhyeok Oh</p>
                  <p className="text-slate-400 text-sm">Founder &amp; Data Engineer</p>
                  <p className="text-slate-500 text-xs mt-1">
                    Building data-driven tools for salary transparency since 2025
                  </p>
                </div>
              </div>

              <div className="text-slate-300 text-sm leading-relaxed space-y-4">
                <p>
                  In 2025, I was exploring career opportunities across different countries and
                  hit a frustrating wall: there was no single tool that could tell me what the
                  same job pays in different countries, adjusted for purchasing power. Glassdoor
                  focuses on individual companies. PayScale requires sign-up. Numbeo covers
                  cost of living but not occupation-specific salaries.
                </p>
                <p>
                  So I built <strong className="text-slate-100">Am I Paid Fairly?</strong> &mdash;
                  a free tool that combines data from the U.S. Bureau of Labor Statistics (BLS),
                  OECD average wages, World Bank GDP figures, and The Economist&apos;s Big Mac
                  Index to estimate what any job pays across 42 countries and 98 cities. No
                  login, no paywall, no hidden data.
                </p>
                <p>
                  The goal was simple: <em>help people make more informed career and relocation
                  decisions by making salary data transparent and globally comparable.</em> Whether
                  you&apos;re a software engineer in Seoul weighing a move to Berlin, or a nurse in
                  Manila considering opportunities in Australia, this tool gives you a data-backed
                  starting point.
                </p>
                <p>
                  As a data engineer, I care deeply about methodology. Every salary estimate on this
                  site is calculated using a transparent, documented formula &mdash; not scraped from
                  job postings, and not mixed with visitor-submitted salaries. You can read exactly how we compute each figure
                  in the methodology section below.
                </p>
              </div>
            </div>
          </section>

          {/* Mission */}
          <section>
            <h2 className="text-xl font-bold text-slate-100 mb-4">
              Our Mission
            </h2>
            <div className="bg-dark-card rounded-xl border border-dark-border p-6">
              <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                <p>
                  <strong className="text-slate-100">Salary transparency should be free and global.</strong>{" "}
                  Most salary tools focus on a single country (usually the United States) or require
                  you to share your own salary data before showing you anything. We believe
                  that knowing how your pay compares internationally is a basic right, not a
                  premium feature.
                </p>
                <p>
                  Am I Paid Fairly? is built on three principles:
                </p>
                <ul className="space-y-2 ml-4">
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-400 mt-0.5">1.</span>
                    <span><strong className="text-slate-200">Transparent methodology</strong> &mdash; Every
                    number can be traced back to its source (BLS, OECD, World Bank, Big Mac Index).
                    No black boxes.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-400 mt-0.5">2.</span>
                    <span><strong className="text-slate-200">Free and open access</strong> &mdash; No
                    login walls, no &quot;give us your salary to see data&quot; tricks, no premium tiers.
                    Everything is available to everyone.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-emerald-400 mt-0.5">3.</span>
                    <span><strong className="text-slate-200">Global perspective</strong> &mdash; Covering
                    42 countries (38 OECD members + India, China, Singapore, and Brazil) with
                    purchasing power adjustments that go beyond simple currency conversion.</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* What We Cover */}
          <section>
            <h2 className="text-xl font-bold text-slate-100 mb-4">
              What We Cover
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-dark-card rounded-xl border border-dark-border p-4 text-center">
                <p className="text-2xl font-bold text-emerald-400">42</p>
                <p className="text-slate-500 text-xs mt-1">Countries</p>
              </div>
              <div className="bg-dark-card rounded-xl border border-dark-border p-4 text-center">
                <p className="text-2xl font-bold text-emerald-400">175</p>
                <p className="text-slate-500 text-xs mt-1">Occupations</p>
              </div>
              <div className="bg-dark-card rounded-xl border border-dark-border p-4 text-center">
                <p className="text-2xl font-bold text-emerald-400">98</p>
                <p className="text-slate-500 text-xs mt-1">Cities</p>
              </div>
              <div className="bg-dark-card rounded-xl border border-dark-border p-4 text-center">
                <p className="text-2xl font-bold text-emerald-400">40K+</p>
                <p className="text-slate-500 text-xs mt-1">Data Pages</p>
              </div>
            </div>
            <div className="bg-dark-card rounded-xl border border-dark-border p-5 mt-3">
              <p className="text-slate-300 text-sm leading-relaxed">
                Every occupation page shows salary estimates in nominal USD, purchasing power
                parity (PPP), and the Big Mac Index &mdash; giving you three different ways to
                understand what a salary actually means in each country. We also offer country
                comparisons, city-level data, relocation calculators, and global rankings for
                every tracked occupation.
              </p>
            </div>
          </section>

          {/* Methodology */}
          <section>
            <h2 className="text-xl font-bold text-slate-100 mb-4">
              Our Methodology
            </h2>
            <div className="bg-dark-card rounded-xl border border-dark-border p-6">
              <p className="text-slate-300 text-sm leading-relaxed mb-4">
                We estimate global salaries using a transparent, reproducible formula
                based on publicly available data from trusted institutions:
              </p>
              <ol className="list-decimal list-inside text-slate-400 text-sm space-y-3 ml-2">
                <li>
                  <span className="text-slate-300 font-medium">US pay by occupation</span>:{" "}
                  We start from the median annual wage for the occupation in the U.S. Bureau of Labor Statistics OEWS survey (May 2025). When no BLS title fits exactly, such as DevOps engineer or CFO, we use the closest one.
                </li>
                <li>
                  <span className="text-slate-300 font-medium">Average wage of each country</span>:{" "}
                  We take the average wage in local currency from the OECD (national sources or the ILO for India, China, Singapore and Brazil), convert it at the market exchange rate, and compare it with the US average.
                </li>
                <li>
                  <span className="text-slate-300 font-medium">Pay by occupation group</span>:{" "}
                  We compare how much managers, professionals, trades and other ISCO groups earn relative to the national average in that country and in the US, using ILO data. Japan, Canada and New Zealand have no recent ILO figures, so they get the median of similar high-income countries.
                </li>
                <li>
                  <span className="text-slate-300 font-medium">Official pay by occupation</span>:{" "}
                  Nurses, doctors, teachers and software developers are set to published national figures where they exist (see below).
                </li>
                <li>
                  <span className="text-slate-300 font-medium">Purchasing power</span>:{" "}
                  The adjusted figure uses the price of a Big Mac in each country from The Economist (July 2026). It is not the World Bank PPP rate. The price for Luxembourg and Iceland is our own estimate, because the index does not cover them.
                </li>
                <li>
                  <span className="text-slate-300 font-medium">Cities</span>:{" "}
                  For 98 cities we multiply the country figure by a cost-of-living factor, and by 1.08 for tech jobs in major tech hubs. This is the roughest step. City pay does not follow city prices closely.
                </li>
              </ol>
              <p className="text-slate-500 text-xs mt-4 leading-relaxed">
                <strong className="text-slate-400">Formula:</strong>{" "}
                Country salary = US median &times; (country average wage &divide; US average wage, at market
                exchange rates) &times; (occupation group pay ratio in the country &divide; the same ratio in the US).{" "}
                City salary = country salary &times; cost-of-living factor &times; tech hub factor.{" "}
                Adjusted salary = salary &times; (US Big Mac price / local Big Mac price).
              </p>
              <p className="text-slate-500 text-xs mt-3 leading-relaxed">
                <strong className="text-slate-400">Exchange rates:</strong>{" "}
                Average of the European Central Bank reference rates for October to December 2026
                (about 1,335 won, 159 yen and 0.91 euros to the dollar). Chile, Colombia and Costa Rica use December market rates.
                Turkish wages are converted at the rate of the year they were earned, because inflation there is high.
              </p>
              <p className="text-slate-500 text-xs mt-3 leading-relaxed">
                <strong className="text-slate-400">Software developers:</strong>{" "}
                These countries are set to a published figure, and other tech jobs there move by the same factor:
                South Korea ₩55 million (Jobplanet 2026, employment-insurance records), Japan ¥5.8 million (MHLW 2025),
                Germany €5,907 a month (Federal Employment Agency 2024), the UK £54,700 (Home Office going rate based on ONS data),
                Canada C$56.49 an hour (Job Bank 2025), Australia A$2,537 a week (ABS 2025), the Netherlands €34.80 an hour (CBS 2025),
                Switzerland about CHF 113,000 (FSO 2022), Sweden SEK 55,500 a month (SCB 2025), Norway NOK 979,440 (SSB 2025),
                Denmark DKK 66,986 a month including pension (2024), Finland €4,445 a month (2024), Spain about €45,900 (INE 2022, updated),
                Poland PLN 13,900 a month (GUS 2024), Czechia CZK 113,200 a month (CZSO 2025), Singapore S$7,808 a month (MOM 2025),
                Israel ILS 36,052 a month (CBS 2026, software and consulting firms), China about CN¥188,000 (NBS 2025, IT industry), Brazil R$8,432 a month (labour ministry records)
                and India about ₹980,000 (median pay at Infosys and TCS, since no official figure exists). Figures from before 2025 are raised by
                national wage growth. For the remaining countries we fit a line through these points: the lower the average wage, the bigger
                the premium for developers.
              </p>
              <p className="text-slate-500 text-xs mt-3 leading-relaxed">
                <strong className="text-slate-400">Nurses, doctors and teachers:</strong>{" "}
                Hospital nurse pay and salaried specialist pay come from OECD Health Statistics, and teacher pay from OECD Education at a Glance.
                Switzerland, Australia, Canada and Austria publish only self-employed GP income, so we use that. Where a country publishes nothing,
                the general formula applies.
              </p>
              <p className="text-slate-500 text-xs mt-3 leading-relaxed">
                <strong className="text-slate-400">Changed in December 2026:</strong>{" "}
                Earlier versions used OECD wages in PPP dollars and treated them as market dollars, which overstated pay in lower-wage countries.
                We also replaced our own industry multipliers with ILO data, so many figures and rankings moved.
              </p>
            </div>
          </section>

          {/* Data Sources */}
          <section>
            <h2 className="text-xl font-bold text-slate-100 mb-4">
              Data Sources
            </h2>
            <div className="bg-dark-card rounded-xl border border-dark-border p-5">
              <p className="text-slate-400 text-sm mb-4">
                All data used on this site comes from publicly available, trusted institutions.
                We do not scrape job postings. Anonymous salary reports from visitors are shown separately
                and never feed into these estimates.
              </p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <div>
                    <a
                      href="https://www.bls.gov/oes/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-emerald-400 underline hover:text-emerald-300 transition-colors"
                    >
                      U.S. Bureau of Labor Statistics (BLS)
                    </a>
                    <p className="text-slate-400 text-xs mt-0.5">
                      Occupational Employment and Wage Statistics for 830+ occupations
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <div>
                    <a
                      href="https://stats.oecd.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-emerald-400 underline hover:text-emerald-300 transition-colors"
                    >
                      OECD Average Wages
                    </a>
                    <p className="text-slate-400 text-xs mt-0.5">
                      Average annual wages for the 38 OECD countries, plus nurse, doctor and teacher pay
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <div>
                    <a
                      href="https://ilostat.ilo.org/topics/wages/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-emerald-400 underline hover:text-emerald-300 transition-colors"
                    >
                      ILOSTAT
                    </a>
                    <p className="text-slate-400 text-xs mt-0.5">
                      Average earnings by occupation group, and average wages for India and Brazil
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <div>
                    <a
                      href="https://data.worldbank.org/indicator/NY.GDP.PCAP.CD"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-emerald-400 underline hover:text-emerald-300 transition-colors"
                    >
                      World Bank
                    </a>
                    <p className="text-slate-400 text-xs mt-0.5">
                      GDP per capita, shown on the country list only
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <div>
                    <a
                      href="https://github.com/TheEconomist/big-mac-data"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-emerald-400 underline hover:text-emerald-300 transition-colors"
                    >
                      The Economist Big Mac Index
                    </a>
                    <p className="text-slate-400 text-xs mt-0.5">
                      Informal exchange rate and cost-of-living comparison used since 1986
                    </p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 shrink-0" />
                  <div>
                    <a
                      href="https://www.numbeo.com/cost-of-living/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-emerald-400 underline hover:text-emerald-300 transition-colors"
                    >
                      Numbeo Cost of Living
                    </a>
                    <p className="text-slate-400 text-xs mt-0.5">
                      City-level cost of living indices used to derive our COL multipliers
                    </p>
                  </div>
                </li>
              </ul>
            </div>
          </section>

          {/* Limitations & Honesty */}
          <section>
            <h2 className="text-xl font-bold text-slate-100 mb-4">
              Limitations &amp; What We Don&apos;t Cover
            </h2>
            <div className="bg-dark-card rounded-xl border border-dark-border p-6">
              <div className="text-slate-300 text-sm leading-relaxed space-y-3">
                <p>
                  We believe in being upfront about what this tool can and cannot do:
                </p>
                <ul className="space-y-2 ml-4 text-slate-400">
                  <li className="flex items-start gap-2">
                    <span className="text-slate-500 mt-0.5">&bull;</span>
                    <span><strong className="text-slate-300">Estimates, not exact figures.</strong>{" "}
                    Our numbers are statistical estimates based on national averages. Your actual
                    salary depends on experience, company, specific city, education, and negotiation.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-slate-500 mt-0.5">&bull;</span>
                    <span><strong className="text-slate-300">No experience-level breakdown.</strong>{" "}
                    Each figure is one national estimate per occupation. Junior pay is usually lower and
                    senior pay higher, but we don&apos;t have sourced figures by level, so we don&apos;t publish them.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-slate-500 mt-0.5">&bull;</span>
                    <span><strong className="text-slate-300">Gross pay.</strong>{" "}
                    Salary pages show pay before tax. The take-home calculator covers seven countries.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-slate-500 mt-0.5">&bull;</span>
                    <span><strong className="text-slate-300">Not real-time data.</strong>{" "}
                    Our data is updated periodically based on the latest available releases from
                    BLS, OECD, and other sources. Salary markets can shift faster than official
                    statistics.</span>
                  </li>
                </ul>
                <p>
                  We recommend using Am I Paid Fairly? as a <em>starting point</em> for your
                  research, combined with local job market data, employer reviews, and professional
                  salary surveys for the most complete picture.
                </p>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section>
            <h2 className="text-xl font-bold text-slate-100 mb-4">
              Get in Touch
            </h2>
            <div className="bg-dark-card rounded-xl border border-dark-border p-6">
              <p className="text-slate-300 text-sm leading-relaxed mb-3">
                Have questions about our methodology? Found a data error? Want to suggest
                a feature? I read every message and respond as quickly as I can.
              </p>
              <ContactModal />
              <p className="text-slate-500 text-xs mt-3">
                You can also reach me through the{" "}
                <Link
                  href="/contact"
                  className="text-emerald-400 hover:text-emerald-300 underline transition-colors"
                >
                  Contact page
                </Link>
                .
              </p>
            </div>
          </section>

          {/* CTA */}
          <div className="text-center py-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-8 rounded-full text-sm transition-colors"
            >
              Compare your own salary
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Footer */}
        <footer className="border-t border-dark-border mt-6 pt-6 pb-8">
          <p className="text-slate-600 text-[11px] text-center leading-relaxed">
            All salary figures are estimates derived from publicly available
            data. Actual salaries vary by experience, company, location, and
            other factors.{" "}
            <span className="block mt-1">
              Sources:{" "}
              <a
                href="https://www.bls.gov/oes/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-slate-400 transition-colors"
              >
                U.S. Bureau of Labor Statistics (BLS)
              </a>
              {" "}&middot;{" "}
              <a
                href="https://stats.oecd.org"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-slate-400 transition-colors"
              >
                OECD Average Wages
              </a>
              {" "}&middot;{" "}
              <a
                href="https://data.worldbank.org"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-slate-400 transition-colors"
              >
                World Bank
              </a>
              {" "}&middot;{" "}
              <a
                href="https://github.com/TheEconomist/big-mac-data"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-slate-400 transition-colors"
              >
                The Economist Big Mac Index
              </a>
            </span>
          </p>
        </footer>
      </div>
    </main>
  );
}
