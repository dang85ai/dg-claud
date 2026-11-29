import Link from "next/link";
import { PublicPageHero } from "@/components/PublicPageHero";
import { PublicShell } from "@/components/PublicShell";
import { PublicMediaGallery } from "@/components/PublicMediaGallery";

export default function MediaPage() {
  return (
    <PublicShell>
      <PublicPageHero banner="media"
        eyebrow="Team Albums"
        title="Team Media"
        usePageTitle
        copy="Public team albums contain consent-reviewed photos."
      />
      <section className="section">
        <div className="container">
          <section aria-labelledby="warmup-video-title" className="mb-10">
            <h2 id="warmup-video-title" className="text-2xl font-black uppercase">Game Day Warm Up</h2>
            <figure className="mt-4 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
              <div className="bg-black">
                <video controls playsInline preload="metadata" aria-label="Warm up before the game Caledon United FC vs Georgetown United FC" className="mx-auto max-h-[75vh] w-full max-w-md">
                  <source src="/videos/caledon-georgetown-warmup-20261128.mp4" type="video/mp4" />
                  Your browser does not support video playback. <a href="/videos/caledon-georgetown-warmup-20261128.mp4">Watch the warm-up video</a>.
                </video>
              </div>
              <figcaption className="p-5 text-base font-semibold">Warm up before the game Caledon United FC vs Georgetown United FC</figcaption>
            </figure>
          </section>
          <PublicMediaGallery />
          <p className="mt-5 text-sm text-neutral-700">
            Families can submit photos through the <Link href="/portal/media" className="font-bold underline">Parent Portal</Link>.
            {" "}<Link href="/photo-safety" className="font-bold underline">Photo safety and consent</Link>
          </p>
        </div>
      </section>
    </PublicShell>
  );
}
