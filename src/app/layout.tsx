import { Outlet } from 'react-router'
import { UpdatePrompt } from '../components/update-prompt'
import { AuthGate } from '../features/auth'

export function Layout() {
  return (
    <>
      <AuthGate>
        <Outlet />
      </AuthGate>
      <UpdatePrompt />
    </>
  )
}
