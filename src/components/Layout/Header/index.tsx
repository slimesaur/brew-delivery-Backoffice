import { Logo } from './Logo'
import { StatusIndicator } from './Status'
import { LocationSelector } from './LocationSelector'
import { UserProfile } from './UserProfile'
import { Theme } from './Theme'

export function Header() {
  return (
    <header className="border-b border-gray-800 bg-background text-foreground dark">
      <div className="mx-auto max-w-full px-4">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center space-x-6">
            <Logo />
            <LocationSelector />
          </div>

          <div className="flex items-center space-x-6">
            <StatusIndicator />
            <Theme />

            <UserProfile />
          </div>
        </div>
      </div>
    </header>
  )
}
