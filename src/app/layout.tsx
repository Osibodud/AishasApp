import { Outlet } from 'react-router'
import { DevUpdatePrompt } from '../components/dev-update-prompt'
import { UpdatePrompt } from '../components/update-prompt'
import { AuthGate } from '../features/auth'
import { A2hsBanner } from '../features/auth/a2hs-banner'

export function Layout() {
  return (
    <>
      <AuthGate>
        <Outlet />
      </AuthGate>
      <A2hsBanner />
      <UpdatePrompt />
      {import.meta.env.DEV && <DevUpdatePrompt />}
    </>
  )
}
