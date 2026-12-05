export interface CliAsset {
  os: string;
  arch: string;
  /** GitHub release asset name under `releases/latest/download/`. */
  asset: string;
  /** One-line install hint shown under the button. */
  hint: string;
}

export const RELEASES_URL =
  'https://github.com/hieudoanm/companion.spotify.com/releases/latest';

export const CLI_ASSETS: CliAsset[] = [
  {
    os: 'macOS',
    arch: 'Apple Silicon',
    asset: 'cli-spotify-wrapped-aarch64-apple-darwin',
    hint: 'chmod +x spotify-wrapped && ./spotify-wrapped analyze export.zip',
  },
  {
    os: 'macOS',
    arch: 'Intel',
    asset: 'cli-spotify-wrapped-x86_64-apple-darwin',
    hint: 'chmod +x spotify-wrapped && ./spotify-wrapped analyze export.zip',
  },
  {
    os: 'Linux',
    arch: 'x86_64',
    asset: 'cli-spotify-wrapped-x86_64-unknown-linux-gnu',
    hint: 'chmod +x spotify-wrapped && ./spotify-wrapped analyze export.zip',
  },
  {
    os: 'Windows',
    arch: 'x86_64',
    asset: 'cli-spotify-wrapped-x86_64-pc-windows-msvc.exe',
    hint: 'spotify-wrapped.exe analyze export.zip',
  },
];

export const downloadUrl = (asset: string): string =>
  `${RELEASES_URL}/download/${asset}`;
