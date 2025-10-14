import { Logo } from './Logo'
import { StatusIndicator } from './Status'
import { LocationSelector } from './LocationSelector'
import { NewOrderButton } from './NewOrderButton'
import { UserProfile } from './UserProfile'
import { Theme } from './Theme'
import { Song } from './Song'

export function Header() {
  return (
    <header className="bg-background text-foreground dark">
      <div className="mx-auto max-w-full px-4">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center space-x-6">
            <Logo />
            <LocationSelector />
            <NewOrderButton />
          </div>

          <div className="flex items-center space-x-6">
            <Song />
            <StatusIndicator />
            <Theme />

            <UserProfile />
          </div>
        </div>
      </div>
    </header>
  )
}
