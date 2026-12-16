import Image from 'next/image';
import { Utensils } from 'lucide-react';

interface MenuItemPhotoProps {
  name: string;
  imageUrl?: string | null;
  className?: string;
  sizes?: string;
}

export function MenuItemPhoto({
  name,
  imageUrl,
  className = '',
  sizes = '64px',
}: MenuItemPhotoProps) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#E4ECE9] text-[#111827] dark:bg-slate-800 dark:text-[#F5B82E] ${className}`}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={`${name} photo`}
          fill
          sizes={sizes}
          unoptimized
          className="object-cover"
        />
      ) : (
        <Utensils className="h-1/2 w-1/2" aria-label="Photo not added" />
      )}
    </div>
  );
}
