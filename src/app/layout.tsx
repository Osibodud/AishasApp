import { Outlet } from 'react-router'
import { DevUpdatePrompt } from '../components/dev-update-prompt'
import { UpdatePrompt } from '../components/update-prompt'
import { AuthGate } from '../features/auth'

export function Layout() {
  return (
    <>
      <AuthGate>
        <Outlet />
      </AuthGate>
      <UpdatePrompt />
      {import.meta.env.DEV && <DevUpdatePrompt />}
    </>
  )
}
