import { Link } from 'react-router-dom'

import logo from 'assets/logo.png'

export function Logo() {
  return (
    <Link to="/" className="flex items-center">
      <img alt="Brew" src={logo} className="h-8 w-auto" />
    </Link>
  )
}
