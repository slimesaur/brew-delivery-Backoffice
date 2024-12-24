import { Outlet } from 'react-router-dom'

export function Root() {
  return (
    <div className="flex h-screen flex-col">
      <main className="flex-1">{<Outlet />}</main>
    </div>
  )
}
