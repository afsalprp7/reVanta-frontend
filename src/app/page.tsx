// Temporary theme preview (F3). Replaced by the real home page in F7.
const swatches = [
  { name: "background", className: "bg-background text-foreground border" },
  { name: "primary", className: "bg-primary text-primary-foreground" },
  { name: "secondary", className: "bg-secondary text-secondary-foreground" },
  { name: "accent", className: "bg-accent text-accent-foreground" },
  { name: "muted", className: "bg-muted text-muted-foreground" },
  { name: "destructive", className: "bg-destructive text-destructive-foreground" },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl space-y-10 px-4 py-12 sm:px-6">
      <header className="space-y-2">
        <p className="text-sm font-medium tracking-widest text-primary uppercase">Collect • Trade • Recycle</p>
        <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Re-Vanta</h1>
        <p className="text-muted-foreground">Sell your scrap to verified shops near you.</p>
        <p className="text-lg">നിങ്ങളുടെ ആക്രി അടുത്തുള്ള കടകൾക്ക് വിൽക്കൂ.</p>
      </header>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {swatches.map((s) => (
          <div key={s.name} className={`rounded-lg p-4 text-sm font-semibold ${s.className}`}>
            {s.name}
          </div>
        ))}
      </section>

      <section className="flex flex-wrap gap-3">
        <button className="rounded-md bg-primary px-5 py-2.5 font-semibold text-primary-foreground transition-colors hover:bg-primary-hover">
          Primary button
        </button>
        <button className="rounded-md bg-secondary px-5 py-2.5 font-semibold text-secondary-foreground">
          Secondary
        </button>
        <a href="#" className="self-center font-semibold text-primary underline-offset-4 hover:underline">
          A link
        </a>
      </section>
    </main>
  );
}
