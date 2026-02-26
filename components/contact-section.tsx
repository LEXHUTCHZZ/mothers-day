"use client"

import { Phone, MessageCircle, Mail, MapPin } from "lucide-react"

const contactMethods = [
  {
    icon: Phone,
    label: "Call Us",
    value: "+1 (876) 555-0123",
    href: "tel:+18765550123",
    desc: "Available 7 AM - 10 PM",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Message Us",
    href: "https://wa.me/18765550123",
    desc: "Quick replies",
  },
  {
    icon: Mail,
    label: "Email",
    value: "paulandbev@email.com",
    href: "mailto:paulandbev@email.com",
    desc: "We reply within 24hrs",
  },
  {
    icon: MapPin,
    label: "Location",
    value: "Spanish Town, Jamaica",
    href: "https://maps.google.com/?q=Spanish+Town+Jamaica",
    desc: "Get directions",
  },
]

export function ContactSection() {
  return (
    <section id="contact" className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="font-serif text-2xl sm:text-3xl text-foreground mb-2">Get in Touch</h2>
        <p className="text-muted-foreground text-sm mb-8">
          {"Paul & Bev are happy to help with any questions about your stay."}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {contactMethods.map((method) => (
            <a
              key={method.label}
              href={method.href}
              target={method.href.startsWith("http") ? "_blank" : undefined}
              rel={method.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="bg-card border border-border rounded-2xl p-5 hover:shadow-lg hover:border-foreground/20 hover:-translate-y-1 transition-all duration-300 group active:scale-[0.98]"
            >
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mb-3 group-hover:bg-foreground group-hover:text-card transition-colors">
                <method.icon className="w-5 h-5" />
              </div>
              <h3 className="text-foreground font-semibold text-sm mb-0.5">{method.label}</h3>
              <p className="text-foreground text-xs font-medium">{method.value}</p>
              <p className="text-muted-foreground text-xs mt-1">{method.desc}</p>
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
