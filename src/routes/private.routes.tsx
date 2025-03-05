import { Route, Routes, Navigate } from 'react-router-dom'
import { Root, Error } from 'components/Layout'

import {
  Admin,
  Banners,
  Coupons,
  Customers,
  Orders,
  Products,
  Templates,
  Accounts,
  Freights,
  Stores,
  Settings,
  Profile
} from 'pages/private'

export interface ILink {
  need_admin?: boolean
  hidden?: boolean
  name: string
  path: string
  index?: boolean
  element: () => JSX.Element
}

export interface GroupLink {
  group_id: string
  need_admin?: boolean
  links: ILink[]
}

export const groupLinks: GroupLink[] = [
  {
    group_id: 'pos',
    links: [
      { name: 'PEDIDOS', path: '/', index: true, element: Orders },
      { name: 'CARDÁPIO', path: '/cardapio', element: Products }
    ]
  },
  {
    group_id: 'dashboard',
    links: [
      {
        name: 'ADMINISTRAR',
        path: '/administrar',
        element: Admin,
        hidden: true
      },
      {
        name: 'CLIENTES',
        path: '/clientes',
        element: Customers,
        need_admin: true
      },
      {
        name: 'PRODUTOS',
        path: '/produtos',
        element: Templates,
        need_admin: true
      },
      {
        name: 'DIVULGAÇÃO',
        path: '/divulgacao',
        element: Banners,
        need_admin: true,
        hidden: true
      },
      {
        name: 'CUPONS',
        path: '/cupons',
        element: Coupons,
        need_admin: true,
        hidden: true
      }
    ]
  },
  {
    group_id: 'setting',
    links: [
      {
        name: 'USUÁRIOS',
        path: '/usuarios',
        element: Accounts,
        need_admin: true
      },
      { name: 'FRETES', path: '/fretes', element: Freights, need_admin: true },
      { name: 'LOJAS', path: '/lojas', element: Stores, need_admin: true },
      {
        name: 'CONFIGURAÇÕES',
        path: '/configuracoes',
        element: Settings,
        hidden: true
      },
      {
        name: 'PERFIL',
        path: '/perfil',
        element: Profile,
        hidden: true
      }
    ]
  }
]

const links = groupLinks
  .map((g) => g.links)
  .reduce((acc, cur) => [...acc, ...cur], [])

export function PrivateRoutes() {
  return (
    <Routes>
      <Route errorElement={<Error />} element={<Root />}>
        {links.map(({ element: Element, ...link }) => (
          <Route
            key={link.path}
            element={<Element />}
            index={link.index}
            path={link.path}
          />
        ))}
      </Route>
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  )
}
