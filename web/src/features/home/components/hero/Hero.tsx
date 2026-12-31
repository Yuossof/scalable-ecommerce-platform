"use client"

import React, { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Headphones,
  Pause,
  Play,
  Smartphone,
  type LucideIcon,
} from "lucide-react"
import { storeConfig } from "@/conf/config.store"
import { cn } from "@/shared/lib/utils"

const heroIcons: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  gaming: Gamepad2,
  audio: Headphones,
}

const AUTOPLAY_MS = 6000

const Hero = () => {
  const slides = storeConfig.heroSlides
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length)
  }, [slides.length])

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
  }, [slides.length])

  useEffect(() => {
    if (!isPlaying) return
    // Never auto-advance for shoppers who prefer reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setInterval(nextSlide, AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [isPlaying, nextSlide])

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured promotions"
      className="border-b border-border bg-background"
    >
      <div className="container-page pb-6 pt-5 lg:pb-8 lg:pt-7">
        <div className="relative overflow-hidden rounded-2xl bg-foreground text-background">
          <div className="relative min-h-[440px] sm:min-h-[460px] lg:min-h-[520px]">
            {slides.map((slide, index) => {
              const Icon = heroIcons[slide.icon] ?? Smartphone
              const active = index === currentSlide
              return (
                <div
                  key={slide.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${slides.length}`}
                  aria-hidden={!active}
                  className={cn(
                    "absolute inset-0 transition-all duration-700 ease-out",
                    active
                      ? "translate-x-0 opacity-100"
                      : index < currentSlide
                        ? "pointer-events-none -translate-x-6 opacity-0"
                        : "pointer-events-none translate-x-6 opacity-0"
                  )}
                >
                  <div className="relative flex h-full flex-col justify-center px-6 pb-24 pt-10 sm:px-10 lg:px-14 lg:pb-20 lg:pt-12">
                    <div className="max-w-xl">
                      <span className="inline-flex items-center rounded-full border border-background/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-background/75">
                        {slide.tag}
                      </span>

                      <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                        {slide.title}
                      </h1>

                      <p className="mt-4 max-w-md text-sm leading-relaxed text-background/70 sm:text-base">
                        {slide.subtitle}
                      </p>

                      <p className="mt-6 text-lg font-semibold tabular-nums">
                        {slide.price}
                      </p>

                      <div className="mt-8 flex flex-wrap items-center gap-3">
                        <Link
                          href={slide.ctaLink}
                          tabIndex={active ? 0 : -1}
                          className="inline-flex h-12 items-center gap-2 rounded-lg bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:bg-background/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-background focus-visible:ring-offset-2 focus-visible:ring-offset-foreground"
                        >
                          {slide.cta}
                          <ArrowRight aria-hidden="true" className="size-4" />
                        </Link>
                        <Link
                          href="/shop"
                          tabIndex={active ? 0 : -1}
                          className="inline-flex h-12 items-center rounded-lg border border-background/25 px-6 text-sm font-semibold text-background transition-colors hover:bg-background/10"
                        >
                          Browse all products
                        </Link>
                      </div>
                    </div>

                    <Icon
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-6 bottom-[-4rem] hidden size-[280px] text-background/[0.07] sm:block lg:bottom-[-2rem] lg:right-8 lg:size-[340px]"
                    />
                  </div>
                </div>
              )
            })}
          </div>

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-6 pb-5 sm:px-10 lg:px-14">
            <div className="flex items-center gap-2">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Show slide ${index + 1}: ${slide.title}`}
                  aria-current={index === currentSlide}
                  className={cn(
                    "h-1.5 cursor-pointer rounded-full transition-all duration-300",
                    index === currentSlide
                      ? "w-7 bg-background"
                      : "w-3 bg-background/35 hover:bg-background/60"
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="mr-2 hidden text-xs font-medium tabular-nums text-background/60 sm:inline">
                {String(currentSlide + 1).padStart(2, "0")} /{" "}
                {String(slides.length).padStart(2, "0")}
              </span>
              <button
                type="button"
                onClick={() => setIsPlaying((playing) => !playing)}
                aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-background/20 text-background transition-colors hover:bg-background/10"
              >
                {isPlaying ? (
                  <Pause aria-hidden="true" className="size-4" />
                ) : (
                  <Play aria-hidden="true" className="size-4" />
                )}
              </button>
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-background/20 text-background transition-colors hover:bg-background/10"
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg bg-background text-foreground transition-colors hover:bg-background/90"
              >
                <ChevronRight aria-hidden="true" className="size-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
