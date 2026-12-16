// Temporary component preview (F3/F4). Replaced by the real home page in F7.
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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

      <section className="flex flex-wrap items-center gap-3">
        <Button size="lg">
          Sell scrap <ArrowRight data-icon="inline-end" />
        </Button>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Delete</Button>
        <Button variant="link">Link</Button>
        <Button size="icon" variant="outline" aria-label="Chat on WhatsApp">
          <MessageCircle />
        </Button>
      </section>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Log in</CardTitle>
          <CardDescription>We&apos;ll email you a 6-digit code.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" placeholder="you@example.com" autoComplete="email" />
        </CardContent>
        <CardFooter>
          <Button className="w-full">Send code</Button>
        </CardFooter>
      </Card>
    </main>
  );
}
