'use client';

import Image from 'next/image';
import { useState } from 'react';
import { ImageOff } from 'lucide-react';

export default function ProductGallery({ images, productName }: { images: string[]; productName: string }) {
  const [selectedImage, setSelectedImage] = useState(0);

  if (!images.length) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl border border-border bg-secondary text-muted-foreground">
        <div className="flex flex-col items-center gap-2 text-xs">
          <ImageOff aria-hidden="true" className="size-5" />
          Product images coming soon
        </div>
      </div>
    );
  }

  const hasThumbnails = images.length > 1;

  return (
    <div
      className={
        hasThumbnails
          ? 'grid gap-3 sm:grid-cols-[72px_minmax(0,1fr)]'
          : ''
      }
    >
      {hasThumbnails && (
        <div
          className="no-scrollbar order-2 flex gap-2 overflow-x-auto sm:order-1 sm:flex-col sm:overflow-visible"
          aria-label="Product images"
        >
          {images.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setSelectedImage(index)}
              aria-label={`Show image ${index + 1} of ${images.length}`}
              aria-pressed={selectedImage === index}
              className={`relative size-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-secondary transition-colors sm:size-[72px] ${
                selectedImage === index
                  ? 'border-foreground ring-1 ring-foreground'
                  : 'border-border hover:border-foreground/30'
              }`}
            >
              <Image src={image} alt="" fill sizes="72px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}

      <div className="relative order-1 aspect-square overflow-hidden rounded-xl border border-border bg-secondary sm:order-2">
        <Image
          src={images[selectedImage]}
          alt={`${productName} product image ${selectedImage + 1}`}
          fill
          priority
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 50vw"
          className="object-contain p-6 sm:p-10"
        />
      </div>
    </div>
  );
}
