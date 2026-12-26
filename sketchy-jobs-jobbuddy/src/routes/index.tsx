import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AvatarIcon,
  BackpackIcon,
  BarChartIcon,
  BookmarkFilledIcon,
  BookmarkIcon,
  CardStackIcon,
  ClockIcon,
  DrawingPinIcon,
  FileTextIcon,
  GearIcon,
  HomeIcon,
  MagicWandIcon,
  MagnifyingGlassIcon,
  PersonIcon,
} from "@radix-ui/react-icons";
import { RoughBox, RoughCheck, RoughProgress, RoughRing } from "@/components/rough";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "JobBuddy AI — Your AI Job Application Agent" },
      {
        name: "description",
        content:
          "JobBuddy AI finds matching roles across Greenhouse, Lever, Workable, and Wellfound and applies for you.",
      },
      { property: "og:title", content: "JobBuddy AI" },
      { property: "og:description", content: "AI job application agent, hand-drawn on paper." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Kalam:wght@300;400;700&family=Architects+Daughter&display=swap",
      },
    ],
  }),
  component: Dashboard,
});

type JobStatus = "open" | "applied" | "queued";
interface Job {
  id: string;
  company: string;
  title: string;
  platform: "Lever" | "Greenhouse" | "Workable" | "Wellfound";
  location: string;
  mode: "On-site" | "Remote" | "Hybrid";
  seniority: string;
  stack: string[];
  match: number; // 0..100
  postedAgo: string;
  status: JobStatus;
  logoColor: string;
}

const INITIAL_JOBS: Job[] = [
  {
    id: "magnet-forensics",
    company: "Magnet Forensics",
    title: "Senior Software Engineer",
    platform: "Lever",
    location: "Mooresville, NC",
    mode: "On-site",
    seniority: "Senior",
    stack: ["TypeScript", "React"],
    match: 63,
    postedAgo: "about 9 hours ago",
    status: "open",
    logoColor: "#4263EB",
  },
  {
    id: "plutus",
    company: "Plutus",
    title: "Founding Engineer at Plutus · Kirkland",
    platform: "Wellfound",
    location: "Mooresville, NC",
    mode: "On-site",
    seniority: "Senior",
    stack: ["TypeScript", "React", "Node.js"],
    match: 63,
    postedAgo: "about 1 hour ago",
    status: "open",
    logoColor: "#7048E8",
  },
  {
    id: "owlish",
    company: "Owlish Technology",
    title: "Senior Site Reliability Engineer (SRE)",
    platform: "Lever",
    location: "Mooresville, NC",
    mode: "On-site",
    seniority: "Senior",
    stack: ["TypeScript"],
    match: 61,
    postedAgo: "about 1 hour ago",
    status: "open",
    logoColor: "#E8590C",
  },
  {
    id: "aledade",
    company: "Aledade",
    title: "Software Engineer II",
    platform: "Lever",
    location: "Mooresville, NC",
    mode: "On-site",
    seniority: "Mid",
    stack: ["Go", "Kubernetes"],
    match: 61,
    postedAgo: "about 1 hour ago",
    status: "queued",
    logoColor: "#37B24D",
  },
];

const MORE_JOBS: Job[] = [
  {
    id: "linear",
    company: "Linear",
    title: "Product Engineer, Growth",
    platform: "Greenhouse",
    location: "Remote",
    mode: "Remote",
    seniority: "Senior",
    stack: ["TypeScript", "React", "Postgres"],
    match: 71,
    postedAgo: "about 3 hours ago",
    status: "open",
    logoColor: "#4263EB",
  },
  {
    id: "vercel",
    company: "Vercel",
    title: "Full-Stack Engineer, Platform",
    platform: "Workable",
    location: "San Francisco, CA",
    mode: "Hybrid",
    seniority: "Senior",
    stack: ["Next.js", "Edge", "Rust"],
    match: 68,
    postedAgo: "about 5 hours ago",
    status: "open",
    logoColor: "#1E1E1E",
  },
];

const NAV = [
  { key: "jobs", label: "Jobs", icon: BackpackIcon },
  { key: "saved", label: "Saved Jobs", icon: BookmarkIcon },
  { key: "resume", label: "Resume", icon: FileTextIcon },
  { key: "profile", label: "Profile", icon: AvatarIcon },
  { key: "status", label: "Application Status", icon: BarChartIcon },
] as const;

const PLATFORMS = [
  { name: "Greenhouse", color: "#2F9E44", letter: "G" },
  { name: "Lever", color: "#1E1E1E", letter: "L" },
  { name: "Workable", color: "#2F9E44", letter: "W" },
  { name: "Wellfound", color: "#1E1E1E", letter: "W:" },
] as const;

const PROFILE_CHECKLIST = [
  "Basic Information",
  "Summary",
  "Work Experience",
  "Education",
  "Skills",
  "Resume",
];

function Dashboard() {
  const [activeNav, setActiveNav] = useState<(typeof NAV)[number]["key"]>("jobs");
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set(["plutus"]));
  const [query, setQuery] = useState("");
  const [dailyApplies, setDailyApplies] = useState(4);
  const [showMore, setShowMore] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const dailyCap = 25;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter(
      (j) => j.company.toLowerCase().includes(q) || j.title.toLowerCase().includes(q),
    );
  }, [query, jobs]);

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const apply = (id: string) => {
    if (dailyApplies >= dailyCap) {
      setToast("Daily apply cap reached");
      setTimeout(() => setToast(null), 2000);
      return;
    }
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, status: "applied" } : j)));
    setDailyApplies((n) => Math.min(dailyCap, n + 1));
    setToast("Application submitted");
    setTimeout(() => setToast(null), 1800);
  };

  const recentSaved = jobs.find((j) => savedIds.has(j.id));

  return (
    <div className="min-h-screen w-full">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-6 lg:flex-row lg:px-8 lg:py-8">
        {/* SIDEBAR */}
        <aside className="w-full lg:w-[240px] lg:shrink-0">
          <div className="mb-6 flex items-center gap-3">
            <RoughBox
              className="grid h-10 w-10 place-items-center"
              fill="#37B24D"
              fillStyle="solid"
              stroke="#1E1E1E"
              radius={8}
              seed={11}
            >
              <span className="font-display text-sm font-bold text-white">JB</span>
            </RoughBox>
            <span className="font-display text-xl font-bold">JobBuddy AI</span>
          </div>

          <nav className="flex flex-col gap-1.5">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = item.key === activeNav;
              return active ? (
                <RoughBox
                  key={item.key}
                  as="button"
                  onClick={() => setActiveNav(item.key)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left"
                  fill="#E9FBEF"
                  fillStyle="solid"
                  stroke="#2F9E44"
                  strokeWidth={1.35}
                  radius={8}
                  seed={100 + item.key.length}
                >
                  <Icon className="h-[18px] w-[18px] text-[#2F9E44]" />
                  <span className="font-display text-[15px] font-bold text-[#1E1E1E]">
                    {item.label}
                  </span>
                </RoughBox>
              ) : (
                <button
                  key={item.key}
                  onClick={() => setActiveNav(item.key)}
                  className="flex w-full items-center gap-3 rounded-md px-4 py-2.5 text-left text-[15px] text-[#1E1E1E] transition-colors hover:bg-black/5"
                >
                  <Icon className="h-[18px] w-[18px]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Daily applies card */}
          <div className="mt-8">
            <RoughBox
              className="p-5"
              stroke="#2F9E44"
              strokeWidth={1.4}
              radius={10}
              seed={42}
            >
              <div className="text-[13px] text-[#1E1E1E]/70">Daily applies</div>
              <div className="font-display text-3xl font-bold text-[#1E1E1E]">
                {dailyApplies}
                <span className="font-normal text-[#6B6B6B]">/{dailyCap}</span>
              </div>
              <div className="mt-3">
                <RoughProgress value={dailyApplies / dailyCap} color="#2F9E44" height={6} seed={43} />
              </div>
              <div className="mt-2 text-[12px] text-[#6B6B6B]">
                {dailyApplies}/{dailyCap} used today
              </div>
            </RoughBox>
          </div>

          <div className="mt-8 flex flex-col gap-1 text-[13px] text-[#6B6B6B]">
            <button className="flex items-center gap-2 rounded-md px-4 py-2 text-left hover:bg-black/5">
              <CardStackIcon className="h-4 w-4" /> Billing & Subscription
            </button>
            <button className="flex items-center gap-2 rounded-md px-4 py-2 text-left hover:bg-black/5">
              <GearIcon className="h-4 w-4" /> Profile Settings
            </button>
          </div>
        </aside>

        {/* MAIN */}
        <main className="min-w-0 flex-1">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BackpackIcon className="h-[22px] w-[22px]" />
              <h1 className="font-display text-2xl font-bold">Jobs</h1>
            </div>
            <RoughBox
              as="button"
              className="px-4 py-2 text-[13px] font-bold"
              stroke="#1E1E1E"
              radius={7}
              seed={7}
              hoverLift
              onClick={() => setToast("Signed out (demo)")}
            >
              Sign out
            </RoughBox>
          </div>

          {/* AI banner */}
          <RoughBox
            className="mb-6 flex flex-col gap-3 p-6 sm:flex-row sm:items-start sm:justify-between"
            stroke="#1E1E1E"
            radius={10}
            seed={9}
          >
            <div>
              <div className="mb-1 flex items-center gap-2">
                <MagicWandIcon className="h-4 w-4 text-[#2F9E44]" />
                <span className="text-[11px] font-bold tracking-[0.18em] text-[#2F9E44]">
                  AI AGENT ACTIVE
                </span>
              </div>
              <h2 className="font-display text-xl font-bold sm:text-2xl">
                Welcome back, RAHUL!
              </h2>
              <p className="mt-1 text-[13px] font-normal text-[#6B6B6B]">
                Fetched 14 jobs from all platforms via Brave Search.
              </p>
            </div>
            <RoughBox
              as="button"
              className="self-start px-4 py-2 text-[13px] font-bold"
              stroke="#1E1E1E"
              radius={7}
              seed={91}
              hoverLift
            >
              View Analytics
            </RoughBox>
          </RoughBox>

          {/* Platforms */}
          <h3 className="mb-3 font-display text-lg font-bold">Job Platforms</h3>
          <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
            {PLATFORMS.map((p, i) => (
              <div key={p.name} className="relative">
                <RoughBox
                  className="flex items-center gap-3 p-4"
                  stroke="#2F9E44"
                  strokeWidth={1.35}
                  radius={9}
                  seed={200 + i}
                >
                  <RoughBox
                    className="grid h-9 w-9 place-items-center"
                    fill={p.color}
                    fillStyle="solid"
                    stroke={p.color}
                    radius={7}
                    seed={210 + i}
                  >
                    <span className="text-xs font-bold text-white">{p.letter}</span>
                  </RoughBox>
                  <div>
                    <div className="font-display text-[15px] font-bold leading-tight">{p.name}</div>
                    <div className="text-[11px] font-normal text-[#6B6B6B]">Job board</div>
                  </div>
                </RoughBox>
                <div
                  className="absolute -right-2.5 -top-2.5 rotate-[-8deg]"
                  aria-hidden
                >
                  <RoughCheck size={24} color="#2F9E44" seed={220 + i} />
                </div>
              </div>
            ))}
          </div>

          {/* Top matches header + search */}
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="font-display text-lg font-bold">Top Job Matches</h3>
            <RoughBox
              className="flex items-center gap-2 px-3 py-2 sm:w-72"
              stroke="#1E1E1E"
              strokeWidth={1.4}
              radius={999}
              seed={55}
            >
              <MagnifyingGlassIcon className="h-4 w-4 text-[#6B6B6B]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search jobs..."
                className="w-full bg-transparent text-[14px] placeholder:text-[#6B6B6B] focus:outline-none"
              />
            </RoughBox>
          </div>

          {/* Job cards */}
          <div className="flex flex-col gap-5">
            <AnimatePresence initial={false}>
              {visible.map((job, i) => (
                <motion.div
                  key={job.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: i * 0.06 } }}
                  exit={{ opacity: 0, y: -6 }}
                >
                  <JobCard
                    job={job}
                    saved={savedIds.has(job.id)}
                    onSave={() => toggleSave(job.id)}
                    onApply={() => apply(job.id)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            {showMore &&
              MORE_JOBS.map((job, i) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: i * 0.06 } }}
                >
                  <JobCard
                    job={job}
                    saved={savedIds.has(job.id)}
                    onSave={() => toggleSave(job.id)}
                    onApply={() => apply(job.id)}
                  />
                </motion.div>
              ))}

            {!showMore && (
              <button
                className="mx-auto mt-2 font-display text-[15px] font-bold text-[#1E1E1E] hover:underline"
                onClick={() => {
                  setJobs((prev) => [...prev, ...MORE_JOBS.filter((m) => !prev.find((p) => p.id === m.id))]);
                  setShowMore(true);
                }}
              >
                View more matches... ↓
              </button>
            )}
          </div>
        </main>

        {/* RIGHT RAIL */}
        <aside className="w-full lg:w-[320px] lg:shrink-0">
          <RoughBox className="p-6" stroke="#1E1E1E" radius={10} seed={301}>
            <h3 className="mb-3 font-display text-lg font-bold">Profile Completeness</h3>
            <div className="mb-4 flex items-center gap-4">
              <RoughRing value={1} size={110} stroke="#2F9E44" seed={302}>
                <div className="font-display text-xl font-bold">100%</div>
                <div className="text-[10px] text-[#6B6B6B]">Complete</div>
              </RoughRing>
              <div>
                <div className="font-display text-[16px] font-bold">Profile complete 🎉</div>
                <div className="text-[12px] text-[#6B6B6B]">
                  Your profile is complete and ready for applications.
                </div>
              </div>
            </div>
            <ul className="mb-4 flex flex-col gap-2">
              {PROFILE_CHECKLIST.map((label, i) => (
                <motion.li
                  key={label}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.15 + i * 0.06, type: "spring", stiffness: 300, damping: 18 }}
                  className="flex items-center gap-2 text-[14px]"
                >
                  <RoughCheck size={20} color="#2F9E44" seed={310 + i} />
                  <span>{label}</span>
                </motion.li>
              ))}
            </ul>
            <RoughBox
              as="button"
              className="w-full py-2.5 text-center font-display text-[14px] font-bold text-white"
              fill="#2F9E44"
              fillStyle="solid"
              stroke="#1E1E1E"
              radius={7}
              seed={320}
              hoverLift
            >
              Improve Profile →
            </RoughBox>
          </RoughBox>

          <div className="mt-5">
            <RoughBox className="p-6" stroke="#1E1E1E" radius={10} seed={330}>
              <div className="mb-3 flex items-center gap-2">
                <ClockIcon className="h-4 w-4" />
                <h3 className="font-display text-lg font-bold">Recent Activity</h3>
              </div>
              <div className="mb-2 text-[11px] font-bold tracking-[0.18em] text-[#6B6B6B]">
                RECENTLY SAVED
              </div>
              {recentSaved ? (
                <div className="flex items-start gap-2">
                  <BookmarkFilledIcon className="mt-0.5 h-[18px] w-[18px] text-[#2F9E44]" />
                  <div>
                    <div className="text-[14px] font-bold">{recentSaved.title}</div>
                    <div className="text-[12px] text-[#6B6B6B]">about 1 hour ago</div>
                  </div>
                </div>
              ) : (
                <div className="text-[13px] text-[#6B6B6B]">Nothing saved yet.</div>
              )}
            </RoughBox>
          </div>
        </aside>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2"
          >
            <RoughBox
              className="px-4 py-2 text-[13px] font-bold text-white"
              fill="#2F9E44"
              fillStyle="solid"
              stroke="#1E1E1E"
              radius={999}
              seed={999}
            >
              {toast}
            </RoughBox>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function JobCard({
  job,
  saved,
  onSave,
  onApply,
}: {
  job: Job;
  saved: boolean;
  onSave: () => void;
  onApply: () => void;
}) {
  const isApplied = job.status === "applied" || job.status === "queued";
  const stroke = isApplied ? "#4263EB" : "#1E1E1E";
  const platformIcon =
    job.platform === "Lever" ? "⚡" : job.platform === "Greenhouse" ? "🌱" : job.platform === "Workable" ? "◆" : "W:";

  return (
    <RoughBox className="p-5 sm:p-6" stroke={stroke} strokeWidth={1.35} radius={10} seed={hash(job.id)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <RoughBox
          className="grid h-10 w-10 shrink-0 place-items-center bg-[#FAFAFA]"
          stroke="rgba(30,30,30,0.55)"
          strokeWidth={1.1}
          radius={7}
          seed={hash(job.id) + 1}
        >
          <span className="sr-only">{job.company} logo</span>
        </RoughBox>

        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <div className="font-display text-[16px] font-bold text-[#1E1E1E]">{job.company}</div>
            <RoughBox
              className="px-2 py-0.5 text-[11px]"
              stroke="#1E1E1E"
              strokeWidth={1.1}
              radius={999}
              seed={hash(job.id) + 2}
            >
              <span className="font-normal text-[#1E1E1E]">
                {platformIcon} {job.platform}
              </span>
            </RoughBox>
            {job.status === "queued" && (
              <RoughBox
                className="px-2 py-0.5 text-[11px]"
                stroke="#4263EB"
                strokeWidth={1.1}
                radius={999}
                seed={hash(job.id) + 3}
              >
                <span className="font-normal text-[#4263EB]">◷ Queued</span>
              </RoughBox>
            )}
          </div>
          <div className="text-[14px] font-bold text-[#1E1E1E]">{job.title}</div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] font-normal text-[#6B6B6B]">
            <span className="flex items-center gap-1">
              <HomeIcon className="h-[13px] w-[13px]" /> {job.mode}
            </span>
            <span className="flex items-center gap-1">
              <PersonIcon className="h-[13px] w-[13px]" /> {job.seniority}
            </span>
            <span className="flex items-center gap-1">
              <DrawingPinIcon className="h-[13px] w-[13px]" /> {job.location}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {job.stack.map((s, i) => (
              <RoughBox
                key={s}
                className="px-2 py-0.5 text-[11px] font-normal"
                stroke="#1E1E1E"
                strokeWidth={1}
                radius={999}
                seed={hash(job.id) + 10 + i}
              >
                {s}
              </RoughBox>
            ))}
          </div>
        </div>

        <div className="w-full sm:w-56 sm:shrink-0">
          <div className="font-display text-lg font-bold text-[#E8590C]">{job.match}% Match</div>
          <div className="text-[11px] font-normal text-[#F08C00]">Potential match</div>
          <div className="mt-2">
            <RoughProgress value={job.match / 100} color="#F08C00" height={5} seed={hash(job.id) + 20} />
          </div>
          <div className="mt-1 text-[11px] font-normal text-[#6B6B6B]">Posted {job.postedAgo}</div>

          {isApplied ? (
            <RoughBox
              className="mt-3 flex items-center justify-between px-3 py-2 text-[12px]"
              stroke="#4263EB"
              strokeWidth={1.3}
              radius={8}
              seed={hash(job.id) + 30}
            >
              <span className="text-[#4263EB]">
                <span className="font-bold">Application in progress</span>
                <br />
                <span className="text-[10px] font-normal text-[#6B6B6B]">Started 23 minutes ago</span>
              </span>
              <button className="text-[11px] font-bold text-[#4263EB] hover:underline">
                View details →
              </button>
            </RoughBox>
          ) : (
            <div className="mt-3 flex items-center gap-2">
              <motion.div whileTap={{ scale: 0.96 }} className="flex-1">
                <RoughBox
                  as="button"
                  onClick={onApply}
                  className="w-full py-2 text-center font-display text-[13px] font-bold text-white"
                  fill="#2F9E44"
                  fillStyle="solid"
                  stroke="#1E1E1E"
                  radius={7}
                  seed={hash(job.id) + 40}
                >
                  Apply Now
                </RoughBox>
              </motion.div>
              <RoughBox
                as="button"
                onClick={onSave}
                className="flex items-center gap-1 px-3 py-2 text-[12px] font-normal"
                stroke="#1E1E1E"
                strokeWidth={1.3}
                radius={7}
                seed={hash(job.id) + 41}
                title={saved ? "Unsave" : "Save"}
              >
                {saved ? (
                  <BookmarkFilledIcon className="h-[15px] w-[15px] text-[#2F9E44]" />
                ) : (
                  <BookmarkIcon className="h-[15px] w-[15px]" />
                )}
                <span>Save</span>
              </RoughBox>
            </div>
          )}
        </div>
      </div>
    </RoughBox>
  );
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 2 ** 31;
}
