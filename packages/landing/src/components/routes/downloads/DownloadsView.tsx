import type { FC } from 'react';
import {
  PiAppleLogo,
  PiDownloadSimple,
  PiLinuxLogo,
  PiTerminal,
  PiWindowsLogo,
} from 'react-icons/pi';
import { CLI_ASSETS, RELEASES_URL, downloadUrl } from './data';
import type { CliAsset } from './data';

const OS_ICONS: Record<string, FC<{ className?: string }>> = {
  macOS: PiAppleLogo,
  Linux: PiLinuxLogo,
  Windows: PiWindowsLogo,
};

const AssetCard: FC<{ asset: CliAsset }> = ({ asset }) => {
  const Icon = OS_ICONS[asset.os] ?? PiTerminal;
  return (
    <article className="card border-base-300 bg-base-100 flex flex-col border p-5">
      <div className="flex items-center gap-3">
        <span className="bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-lg">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h3 className="text-base-content m-0 text-base font-bold">
            {asset.os}
          </h3>
          <p className="text-base-content/50 m-0 text-xs">{asset.arch}</p>
        </div>
      </div>
      <code className="bg-base-200 text-base-content/70 mt-4 block truncate rounded-md px-3 py-2 text-[11px]">
        {asset.asset}
      </code>
      <a
        href={downloadUrl(asset.asset)}
        className="btn btn-primary mt-4 gap-1.5">
        <PiDownloadSimple className="h-4 w-4" /> Download
      </a>
      <p className="text-base-content/50 mt-3 mb-0 font-mono text-[11px] break-all">
        {asset.hint}
      </p>
    </article>
  );
};

const DownloadsView: FC = () => (
  <div className="mx-auto w-full max-w-5xl px-5 py-12">
    <div className="mb-8 text-center">
      <h1 className="text-base-content m-0 text-3xl font-bold tracking-tight md:text-4xl">
        Downloads
      </h1>
      <p className="text-base-content/60 mx-auto mt-3 max-w-xl">
        Prebuilt <code>spotify-wrapped</code> binaries for every platform,
        published by CI on each release. Or install straight from the
        terminal:
      </p>
      <pre className="bg-base-200 text-base-content/80 mx-auto mt-5 w-fit rounded-box px-5 py-3 text-sm">
        <code>
          curl -fsSL{' '}
          https://raw.githubusercontent.com/hieudoanm/companion.spotify.com/master/scripts/install.sh
          | bash
        </code>
      </pre>
      <p className="text-base-content/40 mt-3 text-xs">
        No binary for your platform?{' '}
        <a
          href={RELEASES_URL}
          target="_blank"
          rel="noreferrer"
          className="text-primary hover:underline">
          All releases
        </a>{' '}
        · or build from source with{' '}
        <code>cargo install --path crates/spotify-wrapped-cli</code>
      </p>
    </div>

    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {CLI_ASSETS.map((asset) => (
        <AssetCard key={asset.asset} asset={asset} />
      ))}
    </div>
  </div>
);

export default DownloadsView;
