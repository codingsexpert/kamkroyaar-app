"use client"

interface TestimonialItem {
  quote: string
  name: string
  role: string
  initials: string
  color: string
}

const rowOne: TestimonialItem[] = [
  {
    quote:
      "Compressed a 14 MB scanned application down to 480 KB in seconds. Text stayed crisp enough for portal review.",
    name: "Aarav Kulkarni",
    role: "Operations Lead, FinStack",
    initials: "AK",
    color: "#4F46E5",
  },
  {
    quote:
      "The SSC 20–50 KB preset saved me three retakes. Cropped, resized, and accepted on the first upload.",
    name: "Priya Sharma",
    role: "Exam Applicant, New Delhi",
    initials: "PS",
    color: "#0F766E",
  },
  {
    quote:
      "No login wall, no watermarks, and everything runs locally in the browser tab. Exactly how utilities should work.",
    name: "Marcus Reid",
    role: "Product Designer, Northstar",
    initials: "MR",
    color: "#1D4ED8",
  },
  {
    quote:
      "Merged twelve client invoices into one ordered PDF before a call without installing heavy desktop software.",
    name: "Neha Verma",
    role: "Independent Consultant",
    initials: "NV",
    color: "#9333EA",
  },
]

const rowTwo: TestimonialItem[] = [
  {
    quote:
      "Exact 100 KB targeting for product thumbnails keeps our storefront fast without manual trial and error.",
    name: "Daniel Lin",
    role: "Frontend Engineer, Cartly",
    initials: "DL",
    color: "#B45309",
  },
  {
    quote:
      "Splitting and rotating multi-page contracts takes two clicks. Clean UI with zero distracting popups.",
    name: "Sofia Chen",
    role: "Legal Ops, Meridian",
    initials: "SC",
    color: "#BE123C",
  },
  {
    quote:
      "Used the e-sign and watermark tools for an NDA on mobile—worked smoothly right in Safari.",
    name: "Rohan Kapoor",
    role: "Founder, Studio K",
    initials: "RK",
    color: "#0369A1",
  },
  {
    quote:
      "Being able to hit a 1 MB limit reliably for university submissions makes this my default bookmark.",
    name: "Elena Torres",
    role: "Graduate Researcher",
    initials: "ET",
    color: "#4338CA",
  },
]

function TestimonialCard({ item }: { item: TestimonialItem }) {
  return (
    <article className="w-[272px] sm:w-[310px] shrink-0 rounded-[14px] border border-black/[0.06] dark:border-white/10 bg-white dark:bg-card p-4 sm:p-5 shadow-[0_6px_20px_rgba(15,23,42,0.05)] flex flex-col justify-between gap-3.5 transition-all duration-200 ease-[cubic-bezier(.16,1,.3,1)] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(15,23,42,0.09)] motion-reduce:w-full">
      <p className="text-[13.5px] leading-[1.55] text-foreground">
        &ldquo;{item.quote}&rdquo;
      </p>
      <div className="flex items-center gap-2.5">
        <span
          className="inline-flex h-8.5 w-8.5 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white tracking-wide"
          style={{ backgroundColor: item.color }}
        >
          {item.initials}
        </span>
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-foreground truncate leading-tight">
            {item.name}
          </p>
          <p className="text-xs text-muted-foreground truncate leading-tight mt-0.5">
            {item.role}
          </p>
        </div>
      </div>
    </article>
  )
}

function MarqueeRow({
  items,
  reverse = false,
}: {
  items: TestimonialItem[]
  reverse?: boolean
}) {
  return (
    <div
      className="group w-full min-w-0 overflow-hidden motion-reduce:overflow-visible motion-reduce:px-4"
      style={{
        WebkitMaskImage:
          "linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)",
        maskImage:
          "linear-gradient(to right, transparent 0%, #000 8%, #000 92%, transparent 100%)",
      }}
    >
      <div
        className={`flex w-max gap-4 py-0.5 will-change-transform group-hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:block motion-reduce:animate-none ${
          reverse ? "animate-[marquee_42s_linear_infinite_reverse]" : "animate-[marquee_38s_linear_infinite]"
        }`}
      >
        <div className="flex gap-4 shrink-0 motion-reduce:grid motion-reduce:grid-cols-1 sm:motion-reduce:grid-cols-2 lg:motion-reduce:grid-cols-3 motion-reduce:w-full">
          {items.map((item) => (
            <TestimonialCard key={item.name} item={item} />
          ))}
        </div>
        <div
          aria-hidden="true"
          className="flex gap-4 shrink-0 motion-reduce:hidden"
        >
          {items.map((item) => (
            <TestimonialCard key={`${item.name}-dup`} item={item} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function TestimonialsSection() {
  return (
    <section
      aria-label="Customer testimonials"
      className="grid grid-cols-[minmax(0,1fr)] py-12 md:py-16 border-t border-border/60"
    >
      <style>{`
        @keyframes marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
        @media (prefers-reduced-motion: reduce) {
          [aria-label="Customer testimonials"] .group {
            -webkit-mask-image: none !important;
            mask-image: none !important;
          }
        }
      `}</style>

      <div className="container mx-auto px-4 max-w-6xl mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
          Testimonials
        </p>
        <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Trusted for everyday document workflows
        </h2>
        <p className="mt-2 mx-auto max-w-lg text-sm text-muted-foreground leading-relaxed">
          Teams, students, and applicants rely on fast, predictable compression without sign-ups.
        </p>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 w-full max-w-6xl mx-auto">
        <MarqueeRow items={rowOne} />
        <MarqueeRow items={rowTwo} reverse />
      </div>
    </section>
  )
}
