"use client"

import {
  LogIn, LogOut, Ban, Baby, Dog,
  CigaretteOff, PartyPopper, Banknote, Info
} from "lucide-react"

const rules = [
  { icon: LogIn, label: "Check-in", value: "From 2:00 PM" },
  { icon: LogOut, label: "Check-out", value: "Until 11:00 AM" },
  { icon: Ban, label: "Cancellation", value: "Free up to 48hrs before" },
  { icon: Banknote, label: "Payment", value: "Cash only - pay on arrival" },
  { icon: Baby, label: "Children", value: "All ages welcome" },
  { icon: Dog, label: "Pets", value: "No pets allowed" },
  { icon: CigaretteOff, label: "Smoking", value: "No smoking inside" },
  { icon: PartyPopper, label: "Parties", value: "No parties or events" },
]

export function HouseRulesSection() {
  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="font-serif text-2xl sm:text-3xl text-foreground mb-6">House Rules</h2>

        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {rules.map((rule) => (
              <div key={rule.label} className="flex items-start gap-3 p-3 rounded-xl bg-secondary/50">
                <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  <rule.icon className="w-4 h-4 text-foreground" />
                </div>
                <div>
                  <div className="font-medium text-foreground text-sm">{rule.label}</div>
                  <div className="text-muted-foreground text-xs">{rule.value}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-border">
            <div className="flex items-start gap-2.5 text-xs text-muted-foreground">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <p>
                {"Quiet hours: 10 PM - 7 AM. Paul & Bev are available by phone if you need anything during your stay."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
