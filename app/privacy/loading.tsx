export default function PrivacyLoading() {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-3xl px-4 py-16">
        <div className="h-10 w-56 animate-pulse rounded-lg bg-muted" />
        <div className="mt-4 h-5 w-80 animate-pulse rounded bg-muted" />
        <div className="mt-10 space-y-8">
          {[0, 1, 2, 3].map((item) => (
            <section key={item} className="space-y-3">
              <div className="h-6 w-40 animate-pulse rounded bg-muted" />
              <div className="h-4 w-full animate-pulse rounded bg-muted" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-muted" />
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}
