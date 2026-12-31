import { Headphones, RotateCcw, ShieldCheck, Truck, type LucideIcon } from "lucide-react"
import { storeConfig } from "@/conf/config.store"

const featureIcons: Record<string, LucideIcon> = {
  Truck,
  Shield: ShieldCheck,
  RotateCcw,
  Headphones,
}

const FeaturesStrip = () => (
  <section aria-label="Store benefits" className="mt-14 border-y border-border bg-secondary/60 lg:mt-16">
    <div className="container-page grid grid-cols-2 gap-x-6 gap-y-6 py-7 lg:grid-cols-4">
      {storeConfig.features.map((feature) => {
        const Icon = featureIcons[feature.icon] ?? ShieldCheck
        return (
          <div key={feature.title} className="flex items-start gap-3">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-background text-accent-strong">
              <Icon aria-hidden="true" className="size-[18px]" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-foreground">{feature.title}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                {feature.desc}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  </section>
)

export default FeaturesStrip
