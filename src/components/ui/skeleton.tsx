import * as React from 'react';

export function Skeleton({
  className = '',
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`animate-pulse rounded-md bg-[#CFE4D8]/60 dark:bg-[#1E382D]/60 ${className}`}
      {...props}
    />
  );
}

