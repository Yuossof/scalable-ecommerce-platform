"use client"

import React, { useCallback, useEffect, useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react"
import { cn } from "@/shared/lib/utils"
import { getBannersService } from "@/shared/services/banners.service"
import type { Banner } from "@/shared/types/api"

const AUTOPLAY_MS = 6000

const Hero = () => {
  const [banners, setBanners] = useState<Banner[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)

  const handleRetry = useCallback(async () => {
    setLoading(true)
    setError(false)
    try {
      const data = await getBannersService()
      setBanners(data)
      setCurrentSlide(0)
    } catch {
      setError(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getBannersService()
      .then((data) => {
        if (!active) return
        setBanners(data)
        setCurrentSlide(0)
        setError(false)
      })
      .catch(() => {
        if (!active) return
        setError(true)
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const totalSlides = banners.length
  const activeSlide = totalSlides > 0 ? currentSlide % totalSlides : 0

  const nextSlide = useCallback(() => {
    if (totalSlides === 0) return
    setCurrentSlide((prev) => (prev + 1) % totalSlides)
  }, [totalSlides])

  const prevSlide = useCallback(() => {
    if (totalSlides === 0) return
    setCurrentSlide((prev) => (prev - 1 + totalSlides) % totalSlides)
  }, [totalSlides])

  useEffect(() => {
    if (!isPlaying || totalSlides <= 1) return
    // Never auto-advance for shoppers who prefer reduced motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const timer = setInterval(nextSlide, AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [isPlaying, nextSlide, totalSlides])

  if (loading) {
    return (
      <section aria-label="Featured promotions" className="border-b border-border bg-background">
        <div className="container-page pb-6 pt-5 lg:pb-8 lg:pt-7">
          <div className="min-h-[440px] animate-pulse rounded-2xl bg-secondary sm:min-h-[460px] lg:min-h-[520px]" />
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section aria-label="Featured promotions" className="border-b border-border bg-background">
        <div className="container-page pb-6 pt-5 lg:pb-8 lg:pt-7">
          <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border px-6 py-8 text-center text-sm">
            <p className="text-muted-foreground">Banners could not be loaded.</p>
            <button
              type="button"
              onClick={() => void handleRetry()}
              className="cursor-pointer font-medium text-foreground underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (totalSlides === 0) {
    return null
  }

  return (

    <section
      aria-roledescription="carousel"
      aria-label="Featured promotions"
      className="border-b border-border bg-background"
    >
      <div className="container-page pb-6 pt-5 lg:pb-8 lg:pt-7">
        <div className="relative overflow-hidden rounded-2xl bg-foreground text-background">
          <div className="relative aspect-[4/3] sm:aspect-[16/7] lg:aspect-[3/1]">
            {banners.map((banner, index) => {
              const active = index === activeSlide

              const image = (
                <Image
                  src={banner.image}
                  alt={`Promotional banner ${index + 1}`}
                  fill
                  unoptimized
                  priority={index === 0}
                  sizes="100vw"
                  className="object-cover"
                />
              )

              return (
                <div
                  key={banner.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${totalSlides}`}
                  aria-hidden={!active}
                  className={cn(
                    "absolute inset-0 transition-all duration-700 ease-out",
                    active
                      ? "translate-x-0 opacity-100"
                      : index < activeSlide
                        ? "pointer-events-none -translate-x-6 opacity-0"
                        : "pointer-events-none translate-x-6 opacity-0"
                  )}
                >
                  {banner.link ? (
                    <a
                      href={banner.link}
                      aria-label={`Open promotion ${index + 1}`}
                      className="absolute inset-0"
                    >
                      {image}
                    </a>
                  ) : (
                    image
                  )}
                </div>
              )
            })}
          </div>

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 px-4 pb-4 sm:px-10 sm:pb-5 lg:px-14">
            <div className="flex items-center gap-2">
              {banners.map((banner, index) => (
                <button
                  key={banner.id}
                  type="button"
                  onClick={() => setCurrentSlide(index)}
                  aria-label={`Show slide ${index + 1}`}
                  aria-current={index === activeSlide}
                  className={cn(
                    "h-1.5 cursor-pointer rounded-full transition-all duration-300",
                    index === activeSlide
                      ? "w-7 bg-background"
                      : "w-3 bg-background/35 hover:bg-background/60"
                  )}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="mr-2 hidden text-xs font-medium tabular-nums text-background/80 sm:inline">
                {String(activeSlide + 1).padStart(2, "0")} /{" "}
                {String(totalSlides).padStart(2, "0")}
              </span>

              <button
                type="button"
                onClick={() => setIsPlaying((playing) => !playing)}
                aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-background/20 bg-black/25 text-background backdrop-blur-xs transition-colors hover:bg-black/40 sm:size-10"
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
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border border-background/20 bg-black/25 text-background backdrop-blur-xs transition-colors hover:bg-black/40 sm:size-10"
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </button>

              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="inline-flex size-9 cursor-pointer items-center justify-center rounded-lg bg-background text-foreground transition-colors hover:bg-background/90 sm:size-10"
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
