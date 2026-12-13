import { AnimatePresence, motion } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import { AssistantLauncher } from './AssistantLauncher'
import { TopNav } from './TopNav'

export function AppShell() {
  const { pathname } = useLocation()
  return (
    <>
      <TopNav />
      <AnimatePresence mode="wait">
        <motion.main key={pathname} className="mx-auto max-w-[1240px] px-6 pb-20 pt-10 lg:px-10"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.35, ease: [0.2, 0.7, 0.2, 1] }}>
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <AssistantLauncher />
    </>
  )
}
