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
        'glass-hover inline-flex h-8 items-center justify-center rounded-full px-3 text-sm whitespace-nowrap transition-colors data-[state=active]:bg-[var(--glass-active)] data-[state=active]:shadow-[inset_0_1px_0_var(--glass-highlight),0_6px_16px_rgb(0_0_0_/_0.12)]',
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
