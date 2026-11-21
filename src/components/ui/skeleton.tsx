import * as React from 'react';

export function Skeleton({
  className = '',
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`animate-pulse rounded-md bg-[#CCD0CE]/60 dark:bg-[#253745]/50 ${className}`}
      {...props}
    />
  );
}

