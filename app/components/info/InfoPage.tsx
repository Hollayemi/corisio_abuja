import type { ReactNode } from "react";

export type Section = { id: string; title: string; body: ReactNode };

export default function InfoPage({ title, intro, updated, children, sections }: {
  title: string;
  intro: string;
  updated?: string;
  children?: ReactNode;
  sections: Section[];
}) {
  return (
    <div className="bg-white">
      <header className="border-b-4 border-corisio-yellow bg-corisio-blue text-white">
        <div className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
          <h1 className="text-3xl font-bold sm:text-5xl">{title}</h1>
          <p className="mt-4 max-w-2xl leading-relaxed text-corisio-100">{intro}</p>
          {updated && <p className="mt-4 text-sm text-corisio-200">Last updated {updated}</p>}
          {children}
        </div>
      </header>
      <div className="mx-auto grid max-w-[1100px] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[230px_1fr]">
        <nav aria-label="On this page" className="h-fit lg:sticky lg:top-24">
          <ul className="space-y-2 border-l-2 border-neutral-200 pl-4 text-sm">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="text-neutral-500 hover:text-corisio-blue">{s.title}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-[70ch] space-y-10">
          {sections.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="text-xl font-semibold text-corisio-blue">{s.title}</h2>
              <div className="mt-3 space-y-3 leading-relaxed text-neutral-600 [&_a]:font-medium [&_a]:text-corisio-blue [&_a]:underline [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                {s.body}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
