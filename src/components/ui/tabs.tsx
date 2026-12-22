import { Tabs as TabsPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'
import { liquidGlass, liquidGlassInset } from '@/lib/liquidGlass'
import { cn } from '@/lib/utils'

export function Tabs({ className, ...props }: ComponentProps<typeof TabsPrimitive.Root>) {
  return <TabsPrimitive.Root className={cn('flex flex-col gap-4', className)} {...props} />
}

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn(
        liquidGlass,
        'inline-flex h-auto w-fit items-center justify-center p-1.5 text-foreground',
        className,
      )}
      {...props}
    />
  )
}

export function TabsTrigger({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'inline-flex h-8 items-center justify-center rounded-full px-3 text-sm whitespace-nowrap transition-colors hover:bg-white/35 data-[state=active]:bg-white/72 data-[state=active]:shadow-[inset_0_1px_0_rgb(255_255_255_/_0.9),0_6px_16px_rgb(17_17_17_/_0.08)]',
        className,
      )}
      {...props}
    />
  )
}

export function TabsContent({
  className,
  ...props
}: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn(liquidGlassInset, 'p-3 outline-none sm:p-4', className)}
      {...props}
    />
  )
}
