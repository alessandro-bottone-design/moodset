import type { ReactNode } from "react"
import { motion } from "motion/react"
import { useMovimento } from "@/stato/useSchermata"

/** Entrata sobria di un blocco: dissolvenza e un piccolo spostamento. Spenta senza movimento. */
export function Entra({
  children,
  className,
  ritardo = 0,
}: {
  children: ReactNode
  className?: string
  ritardo?: number
}) {
  const mov = useMovimento()
  return (
    <motion.div
      className={className}
      initial={mov ? { opacity: 0, y: 16 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut", delay: mov ? ritardo : 0 }}
    >
      {children}
    </motion.div>
  )
}
