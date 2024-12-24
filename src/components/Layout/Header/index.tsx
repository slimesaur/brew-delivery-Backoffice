import { Logo } from './Logo'
import { StatusIndicator } from './Status'
import { LocationSelector } from './LocationSelector'
import { UserProfile } from './UserProfile'
import { Theme } from './Theme'

export function Header() {
  return (
    <header className="border-b border-gray-800 bg-black">
      <div className="mx-auto max-w-full px-4">
        <div className="flex h-14 items-center justify-between">
          <div className="flex items-center space-x-6">
            <Logo />
            <LocationSelector
              address="R. Augusto Stresser, 1476"
              name="fumi.co"
              id="14626"
            />
          </div>

          <div className="flex items-center space-x-6">
            <StatusIndicator isOnline={false} />

            <Theme />

            <UserProfile />
          </div>
        </div>
      </div>
    </header>
  )
}
