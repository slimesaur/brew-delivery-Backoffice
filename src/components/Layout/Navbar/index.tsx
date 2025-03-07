import { useAuth } from 'context/auth'
import { useEffect, useMemo } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

import { groupLinks } from 'routes/private.routes'

export function Navbar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) return

    let linkIndex = -1

    const router = groupLinks.find((group) => {
      linkIndex = group.links.findIndex((link) => link.path === pathname)

      return linkIndex !== -1
    })

    if (!router) return

    const link = router.links[linkIndex]

    if ((link.need_admin || router.need_admin) && !user.is_admin) {
      toast.warn('Ops, você não permissão para acessar essa página')
      navigate(-1)
    }
  }, [navigate, pathname, user])

  const routes = useMemo(() => {
    return groupLinks
      .map((g) => ({
        ...g,
        links: g.links.filter(
          (l) => !(l.hidden || (l.need_admin && !user?.is_admin))
        )
      }))
      .filter((g) => !(!g.links.length || (g.need_admin && !user?.is_admin)))
  }, [user])

  return (
    <nav className="flex max-w-full flex-row items-center justify-center bg-background p-1 text-foreground shadow-md">
      {routes.map((group) => (
        <ul
          key={group.group_id}
          className="m-0 flex flex-1 items-center justify-evenly"
        >
          {group.links.map((link) => (
            <NavLink
              key={`${group.group_id}_${link.path}`}
              to={link.path}
              className={({ isActive }) =>
                `m-0 rounded-md px-4 py-2 text-center align-middle text-sm hover:bg-gray-800 hover:text-white ${
                  isActive ? 'bg-gray-900 text-white' : ''
                }`
              }
            >
              {link.name}
            </NavLink>
          ))}
        </ul>
      ))}
    </nav>
  )
}
