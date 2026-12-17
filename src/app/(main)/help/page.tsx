import Link from "next/link";

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-24 border-b border-black/10 py-10 dark:border-white/10">
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
        {children}
      </div>
    </section>
  );
}

function Feature({
  name,
  children,
}: {
  name: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-black/10 bg-white p-4 dark:border-white/10 dark:bg-zinc-900/50">
      <h3 className="font-medium text-foreground">{name}</h3>
      <div className="mt-2 space-y-2">{children}</div>
    </div>
  );
}

export default function HelpPage() {
  return (
    <div className="px-8 pb-20 pt-4">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500">
          Documentation
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">How to use Dreamdo</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Dreamdo is built for one person pursuing meaningful projects — not for team
          coordination. The design favors clarity, emotional reward, and the next
          small step over infinite backlogs.
        </p>

        <nav className="mt-8 flex flex-wrap gap-2 text-sm">
          {[
            ["philosophy", "Philosophy"],
            ["overview", "Overview"],
            ["projects", "Projects"],
            ["tasks", "Tasks"],
            ["repeating", "Repeating"],
            ["vision", "Vision"],
            ["calendar", "Calendar"],
            ["tips", "Daily use"],
          ].map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-full border border-black/15 px-3 py-1 hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
            >
              {label}
            </a>
          ))}
        </nav>

        <Section id="philosophy" title="Philosophy">
          <p>
            <strong className="text-foreground">Personal, not shared.</strong>{" "}
            There are no assignees, comment threads, or shared boards. That reduces
            social comparison and keeps attention on what you chose to build.
          </p>
          <p>
            <strong className="text-foreground">One next step.</strong> Each active
            project highlights a single next action. Research on implementation
            intentions and reducing cognitive load suggests that “what do I do
            next?” should have one obvious answer — not a list of equal-priority
            items.
          </p>
          <p>
            <strong className="text-foreground">Feelings, not just ticks.</strong>{" "}
            Linking milestones to how you want to feel taps intrinsic motivation
            and emotional encoding of progress, which supports persistence better
            than checkbox-only systems.
          </p>
        </Section>

        <Section id="overview" title="Overview (home)">
          <Feature name="What you see">
            <p>
              Today, upcoming tasks, projects missing a next step, activity on prio
              projects, and light summaries — your control room without opening
              every project.
            </p>
          </Feature>
          <Feature name="Why it’s like this">
            <p>
              Separating <em>today</em> from <em>upcoming</em> matches how we
              plan: near-term execution vs horizon. Surfacing “define next step”
              prevents projects from stalling in vague intent.
            </p>
          </Feature>
        </Section>

        <Section id="projects" title="Projects">
          <Feature name="Status & priority">
            <p>
              Projects move through idle → active → done/closed. <strong>Top prio</strong>{" "}
              marks what deserves attention now; the sidebar shows how recently
              prio projects were updated (a nudge without nagging notifications).
            </p>
            <p>
              <em>Why:</em> Limited “slots” for priority fight the paradox of
              choice — if everything is urgent, nothing is.
            </p>
          </Feature>
          <Feature name="Next step">
            <p>
              One task is the official next step for the project. Complete it or
              replace it; placeholders guide you to name something concrete.
            </p>
            <p>
              <em>Why:</em> Bridges the gap between vision and action (goal-gradient
              and small-wins effects).
            </p>
          </Feature>
          <Feature name="Objectives">
            <p>
              Track percent, counts, or simple todo objectives. Optionally spawn a
              milestone when reached, with a feeling attached.
            </p>
            <p>
              <em>Why:</em> Measurable sub-goals increase feedback frequency; tying
              completion to a milestone + feeling reinforces the reward loop.
            </p>
          </Feature>
          <Feature name="Milestones & updates">
            <p>
              Milestones mark meaningful points; achievements can be flagged.{" "}
              <strong>Updates</strong> log what changed — lightweight journaling
              for momentum and the projects-updated chart.
            </p>
          </Feature>
          <Feature name="Timeline">
            <p>
              Start and target dates visualize how far through the journey you are.
            </p>
            <p>
              <em>Why:</em> Time visualization improves planning and urgency
              calibration without replacing daily tasks.
            </p>
          </Feature>
        </Section>

        <Section id="tasks" title="Tasks">
          <Feature name="Checkboxes & count">
            <p>
              A task can need more than one completion (e.g. three workouts). Partial
              progress is visible before “done.”
            </p>
            <p>
              <em>Why:</em> Supports habits and multi-rep goals without duplicating
              rows.
            </p>
          </Feature>
          <Feature name="General tasks">
            <p>
              Tasks without a project live under <strong>General Tasks</strong>{" "}
              (create from the + menu). Everything else belongs to a project.
            </p>
          </Feature>
          <Feature name="Scheduling">
            <p>
              Set a date on a task to show it on <Link href="/calendar" className="text-foreground underline">calendar</Link>,{" "}
              in Today/Upcoming, or pick today from the task menu.
            </p>
            <p>
              <em>Why:</em> Timeboxing and implementation intentions (“when”) improve
              follow-through.
            </p>
          </Feature>
        </Section>

        <Section id="repeating" title="Repeating tasks">
          <Feature name="Weekly days">
            <p>
              Use the clock icon on a task to pick weekdays. Done/pending state rolls
              with the week on the repeating page.
            </p>
          </Feature>
          <Feature name="Monthly (optional)">
            <p>
              Limit repeats to bands of the month: days 1–7, 8–14, 15–21, or 22 to
              month end — not calendar “week rows.” See the (i) tip on the schedule
              editor.
            </p>
            <p>
              <em>Why:</em> Simple rules beat fragile “5th Tuesday” logic for personal
              planning; bands match “first part / last part of month” thinking.
            </p>
          </Feature>
        </Section>

        <Section id="vision" title="Vision">
          <Feature name="Identity">
            <p>
              Statements in “I am … because … when …” form — who you are becoming,
              not only what you do.
            </p>
            <p>
              <em>Why:</em> Identity-based habits outperform outcome-only goals in
              long-term behavior change.
            </p>
          </Feature>
          <Feature name="Feelings">
            <p>
              A shared catalog of feelings (emoji + name) used when marking
              milestones and objectives. The list shows how often each feeling
              appeared this year.
            </p>
            <p>
              <em>Why:</em> Makes desired emotional states explicit — motivation is
              affective as well as rational.
            </p>
          </Feature>
          <Feature name="Dreams, week, month, ideas">
            <p>
              Space reserved for longer-horizon vision and capture. Sections may
              still be minimal as the product grows.
            </p>
          </Feature>
        </Section>

        <Section id="calendar" title="Calendar">
          <p>
            Tasks with a schedule appear by day; active projects with a target date
            show as deadlines. Use it to see load and deadlines together.
          </p>
          <p>
            <em>Why:</em> One temporal view reduces planning anxiety and missed
            dates compared to scattered lists alone.
          </p>
        </Section>

        <Section id="tips" title="Suggested daily use">
          <ol className="list-decimal space-y-2 pl-5">
            <li>Open <strong>overview</strong> — clear Today, glance at prio projects.</li>
            <li>For each active project, ensure there is a concrete <strong>next step</strong>.</li>
            <li>When you finish meaningful work, add a short <strong>project update</strong>.</li>
            <li>When something big lands, add a <strong>milestone</strong> and pick a <strong>feeling</strong>.</li>
            <li>Review <strong>repeating</strong> tasks once a week; adjust weekdays or monthly bands if life shifted.</li>
          </ol>
        </Section>

        <p className="pt-10 text-xs text-zinc-500">
          Questions or ideas? This doc lives in the app and will grow with Dreamdo.
        </p>
      </div>
    </div>
  );
}