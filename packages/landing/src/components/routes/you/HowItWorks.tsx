import type { FC } from 'react';
import SectionHead from '@/components/molecules/SectionHead';
import { PiDownloadSimple, PiFileZip, PiUploadSimple } from 'react-icons/pi';

const STEPS = [
  {
    title: 'Request your data',
    body: 'Open Spotify → Settings → Privacy → Request your data and choose extended streaming history — that is the full play-by-play export.',
    icon: PiFileZip,
  },
  {
    title: 'Download the ZIP',
    body: 'Spotify emails you a download link, usually within a week (it can take up to 30 days).',
    icon: PiDownloadSimple,
  },
  {
    title: 'Drop it here',
    body: 'Upload the .zip above — it is parsed locally in your browser and your results load instantly.',
    icon: PiUploadSimple,
  },
];

const HowItWorks: FC = () => (
  <section id="how-it-works" className="mx-auto w-full max-w-5xl px-5 py-12">
    <SectionHead
      title="How it works"
      description="Three steps between you and your Wrapped — no account, no upload, nothing leaves your browser."
    />
    <div className="grid gap-4 md:grid-cols-3">
      {STEPS.map((step, i) => (
        <div
          key={step.title}
          className="card rounded-box border border-primary/40 bg-base-200 p-6">
          <div className="mb-3 flex items-center gap-3">
            <span className="bg-primary text-primary-content flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold">
              {i + 1}
            </span>
            <step.icon className="text-primary h-5 w-5" />
          </div>
          <h3 className="text-base-content m-0 text-lg font-semibold">
            {step.title}
          </h3>
          <p className="text-base-content/60 mt-2 mb-0 text-sm">{step.body}</p>
        </div>
      ))}
    </div>
  </section>
);

export default HowItWorks;
