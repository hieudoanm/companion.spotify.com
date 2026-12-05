import type { FC } from 'react';
import SectionHead from '@/components/molecules/SectionHead';

const FAQS = [
  {
    q: 'How is companion.spotify.com different from Spotify Wrapped?',
    a: 'Spotify Wrapped is a curated story Spotify chooses once a year. companion.spotify.com computes your stats from the raw export — every play with timestamps — and works year-round, on any span of history the export covers.',
  },
  {
    q: 'What file do I need to upload?',
    a: 'The .zip Spotify emails you after a data request (Settings → Privacy → Request your data, extended streaming history). We read Streaming_History.json and the extended history files inside it.',
  },
  {
    q: 'When will Spotify send my data?',
    a: 'Extended streaming history requests usually arrive within a week, but Spotify warns it can take up to 30 days.',
  },
  {
    q: 'Is my data safe?',
    a: 'Yes — the ZIP never leaves your machine. It is parsed in your browser by a local wasm build of the same Rust core the CLI uses; nothing is uploaded, stored, or sent anywhere.',
  },
  {
    q: 'Do I need a Spotify account or an account here?',
    a: 'No account anywhere. You need a Spotify account only to request your own data export from Spotify.',
  },
  {
    q: 'Can I analyze more than one year?',
    a: 'Yes. The export covers your full streaming history, and the monthly trend chart shows every month it contains.',
  },
];

const Faq: FC = () => (
  <section className="mx-auto w-full max-w-3xl px-5 py-12">
    <SectionHead
      title="FAQs"
      description="Everything you need to know before dropping your export."
    />
    <div className="flex flex-col gap-3">
      {FAQS.map((faq) => (
        <details
          key={faq.q}
          className="collapse collapse-arrow rounded-box border border-primary/40 bg-base-200">
          <summary className="text-base-content cursor-pointer px-5 py-4 font-semibold">
            {faq.q}
          </summary>
          <div className="text-base-content/70 px-5 pb-4 text-sm">{faq.a}</div>
        </details>
      ))}
    </div>
  </section>
);

export default Faq;
