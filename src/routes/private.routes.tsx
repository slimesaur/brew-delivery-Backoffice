import { Route, Routes, Navigate } from 'react-router-dom'
import { Root, Error, Loading } from 'components/Layout'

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
  StoreView,
  Settings,
  Profile,
  Integrations,
  Storefront
} from 'pages/private'
import { useAuth } from 'context/auth'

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
        need_admin: true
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
        name: 'LOJA',
        path: '/lojas/:id',
        element: StoreView,
        need_admin: true,
        hidden: true
      },
      {
        name: 'INTEGRAÇÕES',
        path: '/lojas/:id/integracoes',
        element: Integrations,
        need_admin: true,
        hidden: true
      },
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
      },
      {
        name: 'CONFIGURAÇÕES DO APP',
        path: '/storefronts/default',
        element: Storefront,
        need_admin: true,
        hidden: true
      }
    ]
  }
]

const links = groupLinks
  .map((g) => g.links)
  .reduce((acc, cur) => [...acc, ...cur], [])

export function PrivateRoutes() {
  const { loading } = useAuth()

  if (loading) return <Loading />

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
