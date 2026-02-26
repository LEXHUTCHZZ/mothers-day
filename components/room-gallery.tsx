"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, X, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { GalleryImage } from "@/lib/booking-store"

export function RoomGallery({ gallery }: { gallery: GalleryImage[] }) {
  const [showAll, setShowAll] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const next = () => setActiveIndex((i) => (i + 1) % gallery.length)
  const prev = () => setActiveIndex((i) => (i - 1 + gallery.length) % gallery.length)

  if (gallery.length === 0) return null

  // Show first 4 as "featured" cards, rest behind "Explore All"
  const featured = gallery.slice(0, 4)

  return (
    <section id="rooms" className="pt-32 sm:pt-40 pb-16 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section header - FlyHigh style */}
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-serif text-2xl sm:text-3xl text-foreground">Our Rooms</h2>
          {gallery.length > 4 && (
            <button
              onClick={() => { setActiveIndex(0); setShowAll(true) }}
              className="flex items-center gap-1.5 text-sm font-medium text-foreground hover:text-primary transition-colors group"
            >
              Explore All
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          )}
        </div>

        {/* Card grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((img, i) => (
            <button
              key={img.id}
              onClick={() => { setActiveIndex(i); setShowAll(true) }}
              className="group text-left"
            >
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-3">
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <h3 className="text-foreground font-medium text-sm">{img.label}</h3>
              <p className="text-muted-foreground text-xs mt-0.5">
                {"Paul & Bev's Place"}
              </p>
            </button>
          ))}
        </div>

        {/* Extra row for more images */}
        {gallery.length > 4 && (
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-7 gap-3 mt-6">
            {gallery.slice(4).map((img, i) => (
              <button
                key={img.id}
                onClick={() => { setActiveIndex(i + 4); setShowAll(true) }}
                className="group"
              >
                <div className="relative aspect-square rounded-xl overflow-hidden">
                  <Image
                    src={img.src}
                    alt={img.alt}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex items-end p-2">
                    <span className="bg-card/80 backdrop-blur-sm text-foreground text-[10px] px-2 py-0.5 rounded-md font-medium truncate">
                      {img.label}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Full photo gallery overlay */}
      {showAll && (
        <div className="fixed inset-0 z-[100] bg-background overflow-y-auto">
          <div className="sticky top-0 z-10 bg-background border-b border-border px-6 py-3">
            <div className="max-w-5xl mx-auto flex items-center justify-between">
              <h3 className="text-foreground font-medium text-sm">
                {gallery[activeIndex].label} ({activeIndex + 1}/{gallery.length})
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAll(false)}
                className="rounded-full text-foreground hover:bg-secondary"
              >
                <X className="w-4 h-4 mr-1.5" />
                Close
              </Button>
            </div>
          </div>

          <div className="max-w-5xl mx-auto px-6 py-8">
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-muted mb-6">
              <Image
                src={gallery[activeIndex].src}
                alt={gallery[activeIndex].alt}
                fill
                className="object-contain"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={prev}
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full w-11 h-11 bg-card/80 hover:bg-card text-foreground shadow-lg"
                aria-label="Previous"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={next}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full w-11 h-11 bg-card/80 hover:bg-card text-foreground shadow-lg"
                aria-label="Next"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>

            <div className="overflow-x-auto pb-2">
              <div className="flex gap-2">
                {gallery.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveIndex(i)}
                    className={`relative flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden transition-all ${
                      i === activeIndex ? "ring-2 ring-foreground opacity-100" : "opacity-40 hover:opacity-70"
                    }`}
                    aria-label={img.label}
                  >
                    <Image src={img.src} alt={img.alt} fill className="object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
