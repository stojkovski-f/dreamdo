import Image from "next/image";
import Link from "next/link";
import {
  ManifestoAside,
  ManifestoBeat,
  ManifestoLead,
  ManifestoHeroSubtitle,
  ManifestoMoment,
  ManifestoP,
  manifestoBody,
  manifestoHero,
  manifestoLabel,
} from "@/app/manifesto/manifesto-typography";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "The Dreamdo Manifesto",
  description:
    "Who Dreamdo is for — dreamers, makers, and anyone ready to turn meaningful projects into real progress.",
};

function BackToHomeLink({ className }: { className?: string }) {
  return (
    <Link href="/?landing=1" className={className}>
      <span className="inline-flex items-center gap-1.5">
        <svg
          aria-hidden
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          className="size-4 shrink-0"
        >
          <path
            d="M12.5 15 7.5 10l5-5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        go back to Homepage
      </span>
    </Link>
  );
}

export default function ManifestoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 via-white to-zinc-100 text-foreground dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6 max-sm:justify-center">
        <BackToHomeLink className="hidden text-sm font-medium text-zinc-600 hover:text-foreground sm:inline-flex dark:text-zinc-400 dark:hover:text-zinc-100" />
        <div className="ml-auto flex flex-col items-end gap-1.5 max-sm:ml-0 max-sm:items-center sm:ml-0">
          <Link
            href="/?landing=1"
            className="inline-flex shrink-0"
            aria-label="Dreamdo home"
          >
            <Image
              src="/dreamdo-logo.png"
              alt="Dreamdo"
              width={600}
              height={94}
              className="h-8 w-auto dark:brightness-0 dark:invert"
            />
          </Link>
          <BackToHomeLink className="text-sm font-medium text-zinc-600 hover:text-foreground sm:hidden dark:text-zinc-400 dark:hover:text-zinc-100" />
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-6 pb-24 pt-4">
        <header className="border-b border-black/10 pb-10 dark:border-white/10">
          <h1
            className={`${manifestoLabel.className} text-center text-sm uppercase tracking-[0.35em] text-zinc-500 md:text-base`}
          >
            The Dreamdo Manifesto
          </h1>
          <ManifestoHeroSubtitle>
            <span className="block md:whitespace-nowrap">
              For the ones who dream differently.
            </span>
            <span className="mt-1 block md:mt-1.5 md:whitespace-nowrap">
              And dare to do something about it.
            </span>
          </ManifestoHeroSubtitle>
        </header>

        <div
          className={`${manifestoBody.className} mt-10 space-y-6`}
        >
          <ManifestoLead>
            We believe there is more to life than getting things done.
          </ManifestoLead>
          <ManifestoP>
            More than ticking boxes, answering emails, keeping up, and being
            busy. More than filling your days with things that don&apos;t
            necessarily bring you any closer to the person you want to become.
          </ManifestoP>
          <ManifestoP>
            We believe in the ideas that keep coming back. The projects
            you&apos;ve been thinking about for years. The book you want to
            write. The business you want to build. The skill you want to master.
            The journey you keep postponing. The version of yourself you know is
            waiting on the other side of starting.
          </ManifestoP>
          <ManifestoP>We believe those things matter.</ManifestoP>

          <ManifestoBeat>
            Dreamdo is for the ones who want to go deeper.
          </ManifestoBeat>
          <ManifestoP>
            For the curious minds, the creative souls, the independent thinkers,
            the quiet rebels. For those who have always felt a little different.
            For the ones who fill notebooks with ideas, draw plans in the
            margins, collect inspiration, and imagine possibilities.
          </ManifestoP>
          <ManifestoP>
            For the bullet journalers, the list makers, the big-picture thinkers,
            and the people who love turning a blank page into a world of
            possibilities.
          </ManifestoP>
          <ManifestoP>
            But also for those who have learned that planning is not the same as
            living. That motivation comes and goes. That a beautifully organized
            list means very little if the things that matter most never make it
            off the page.
          </ManifestoP>

          <ManifestoBeat>Dreamdo is for the brave.</ManifestoBeat>
          <ManifestoLead>
            Not the fearless. The ones who feel the fear and start anyway.
          </ManifestoLead>
          <ManifestoP>
            The ones willing to look at the projects they&apos;ve been avoiding.
            The conversations they&apos;ve been postponing. The ambitions
            they&apos;ve quietly put aside because life got busy, because the
            timing wasn&apos;t right, or because starting meant risking failure.
          </ManifestoP>
          <ManifestoP>Because deep down, they know something important:</ManifestoP>
          <ManifestoLead>
            The things we avoid often hold the greatest potential for growth.
          </ManifestoLead>
          <ManifestoP>
            And growth doesn&apos;t happen by thinking about it. It happens when
            we take action. When we make a little progress. When we show up
            again, even after losing momentum. When we choose the meaningful thing
            over the easy distraction.
          </ManifestoP>
          <ManifestoP>We believe productivity should have a purpose.</ManifestoP>
          <ManifestoP>
            Not productivity for productivity&apos;s sake. Not endless
            optimization. Not squeezing every last minute out of the day.
          </ManifestoP>
          <ManifestoAside>But making room for what matters.</ManifestoAside>
          <ManifestoP>
            Connecting your daily actions to your bigger ambitions. Finding
            motivation in meaning. Celebrating not only what you&apos;ve
            accomplished, but how far you&apos;ve come and how it makes you
            feel.
          </ManifestoP>
          <ManifestoLead>
            Because progress isn&apos;t always a finished project. Sometimes
            it&apos;s finding the courage to begin. Sometimes it&apos;s showing
            up after a difficult week. Sometimes it&apos;s discovering that
            you&apos;re becoming someone you didn&apos;t think you could be.
          </ManifestoLead>

          <ManifestoBeat>
            Your dreams deserve more than a place in your head. They deserve a
            place in your life.
          </ManifestoBeat>
          <ManifestoP>That&apos;s why we built Dreamdo.</ManifestoP>
          <ManifestoP>
            A space for your projects, your ambitions, your thoughts, your
            milestones, and all the little steps that bring them to life.
          </ManifestoP>
          <ManifestoLead>
            No noise. No comparison. No pressure to keep up with anyone
            else&apos;s pace.
          </ManifestoLead>
          <ManifestoAside>
            Just you, your direction, and the next step.
          </ManifestoAside>
          <ManifestoP>
            You don&apos;t need to have it all figured out. You don&apos;t need
            a perfect plan. You don&apos;t need to become someone else.
          </ManifestoP>
          <ManifestoMoment>You just need to begin.</ManifestoMoment>
          <ManifestoP>And then, one step at a time, keep going.</ManifestoP>
        </div>

        <footer className="mt-12 border-t border-black/10 pt-10 dark:border-white/10">
          <div className="relative pr-0 sm:pr-52">
            <ManifestoLead>Be brave. Do what matters. Today.</ManifestoLead>
            <div className="mt-2">
              <p
                className={`${manifestoHero.className} text-2xl uppercase leading-snug tracking-wide text-foreground md:text-3xl`}
              >
                Dreamdo.
              </p>
              <p className="mt-1 text-xs font-medium tracking-wide text-zinc-500 dark:text-zinc-400 md:mt-1.5">
                for the projects that matter
              </p>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/manifesto-signature.png"
              alt="Signature of Filip Stojkovski"
              width={376}
              height={285}
              decoding="async"
              className="manifesto-signature pointer-events-none mt-4 h-[6.3rem] w-auto max-sm:relative max-sm:translate-none sm:absolute sm:right-0 sm:top-1/2 sm:mt-0 sm:h-[7.2rem] sm:-translate-y-[42%]"
            />
          </div>
        </footer>

        <p className="mt-16 text-center">
          <BackToHomeLink className="text-sm font-medium text-zinc-600 underline underline-offset-2 hover:text-foreground dark:text-zinc-400" />
        </p>
      </article>
    </div>
  );
}