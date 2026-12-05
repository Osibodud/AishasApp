import { Outlet } from 'react-router'
import { UpdatePrompt } from '../components/update-prompt'

export function Layout() {
  return (
    <>
      <Outlet />
      <UpdatePrompt />
    </>
  )
}
