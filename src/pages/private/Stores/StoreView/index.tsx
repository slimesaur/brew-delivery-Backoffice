import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Spinner } from '@heroui/react'
import { ArrowLeftIcon } from '@heroicons/react/24/solid'
import {
  BuildingStorefrontIcon,
  DevicePhoneMobileIcon,
  PuzzlePieceIcon
} from '@heroicons/react/24/outline'
import { toast } from 'react-toastify'

import { Company, Menu } from 'dtos'
import { GetCompanies, GetMenu } from 'services/api'

import { BasicDataSection } from './sections/BasicDataSection'
import { AppDataSection } from './sections/AppDataSection'
import { IntegrationsSection } from './sections/IntegrationsSection'

interface Section {
  id: string
  label: string
  icon: React.ElementType
}

const sections: Section[] = [
  { id: 'basic-data', label: 'Dados Básicos', icon: BuildingStorefrontIcon },
  { id: 'app-data', label: 'Dados do App', icon: DevicePhoneMobileIcon },
  { id: 'integrations', label: 'Integrações', icon: PuzzlePieceIcon }
]

function formatCNPJ(cnpj: string): string {
  const digits = cnpj.replace(/\D/g, '')

  return digits.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    '$1.$2.$3/$4-$5'
  )
}

export function StoreView() {
  const navigate = useNavigate()
  const params = useParams()
  const companyId = params.id as string

  const [company, setCompany] = useState<Company | null>(null)
  const [menu, setMenu] = useState<Menu | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeSection, setActiveSection] = useState('basic-data')

  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const fetchData = useCallback(async () => {
    setLoading(true)

    const companyService = new GetCompanies({
      filter: { id: companyId }
    })

    const companyResult = await companyService.execute()

    if (companyResult.isRight()) {
      const companyData = companyResult.value.data[0] || null
      setCompany(companyData)

      if (companyData) {
        const menuService = new GetMenu({ company_id: companyId })
        const menuResult = await menuService.execute()

        if (menuResult.isRight()) {
          setMenu(menuResult.value)
        }
      }
    } else if (companyResult.isLeft()) {
      const [message, ...infos] = companyResult.value.toFormattedToast()

      toast.error(message, {
        data: companyResult.value,
        onClick: () => {
          navigator.clipboard.writeText(companyResult.value.toFormattedJSON())
          toast.info('Erro copiado para a área de transferência')
        }
      })

      infos.forEach((info) => {
        toast.error(info)
      })
    }

    setLoading(false)
  }, [companyId])

  useEffect(() => {
    void fetchData()
  }, [fetchData])

  useEffect(() => {
    const observerOptions: IntersectionObserverInit = {
      root: null,
      rootMargin: '-20% 0px -60% 0px',
      threshold: 0
    }

    const observerCallback: IntersectionObserverCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id)
        }
      })
    }

    const observer = new IntersectionObserver(observerCallback, observerOptions)

    sections.forEach(({ id }) => {
      const element = sectionRefs.current[id]

      if (element) {
        observer.observe(element)
      }
    })

    return () => {
      observer.disconnect()
    }
  }, [loading])

  const handleSectionClick = useCallback((sectionId: string) => {
    const element = sectionRefs.current[sectionId]

    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [])

  const handleBack = useCallback(() => {
    navigate('/lojas')
  }, [navigate])

  const handleCompanyUpdate = useCallback((updatedCompany: Company) => {
    setCompany(updatedCompany)
  }, [])

  const handleMenuUpdate = useCallback((updatedMenu: Menu) => {
    setMenu(updatedMenu)
  }, [])

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <Spinner size="lg" />
        <p className="ml-4 text-default-500">Carregando dados da empresa...</p>
      </div>
    )
  }

  if (!company) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-6">
        <p className="text-default-500">Empresa não encontrada</p>
        <Button className="mt-4" onPress={handleBack}>
          Voltar
        </Button>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <header className="border-b border-default-200 bg-background px-6 py-4">
        <div className="flex items-center gap-4">
          <Button isIconOnly variant="light" onPress={handleBack}>
            <ArrowLeftIcon className="size-5" />
          </Button>
          <div className="flex items-center gap-2 text-lg">
            <span className="font-bold">{company.name}</span>
            {company.short_name && (
              <>
                <span className="text-default-400">·</span>
                <span className="text-default-500">{company.short_name}</span>
              </>
            )}
            {company.cnpj && (
              <>
                <span className="text-default-400">·</span>
                <span className="text-default-500">
                  {formatCNPJ(company.cnpj)}
                </span>
              </>
            )}
          </div>
        </div>

        <nav className="mt-3 flex gap-2">
          {sections.map(({ id, label, icon: Icon }) => (
            <Button
              key={id}
              variant={activeSection === id ? 'solid' : 'light'}
              color={activeSection === id ? 'primary' : 'default'}
              startContent={<Icon className="size-4" />}
              size="sm"
              onPress={() => handleSectionClick(id)}
            >
              {label}
            </Button>
          ))}
        </nav>
      </header>

      <main className="flex-1 space-y-6 overflow-y-auto p-6">
        <div
          id="basic-data"
          ref={(el) => (sectionRefs.current['basic-data'] = el)}
        >
          <BasicDataSection company={company} onUpdate={handleCompanyUpdate} />
        </div>

        <div id="app-data" ref={(el) => (sectionRefs.current['app-data'] = el)}>
          <AppDataSection
            company={company}
            menu={menu}
            onCompanyUpdate={handleCompanyUpdate}
            onMenuUpdate={handleMenuUpdate}
          />
        </div>

        <div
          id="integrations"
          ref={(el) => (sectionRefs.current['integrations'] = el)}
        >
          <IntegrationsSection companyId={companyId} />
        </div>
      </main>
    </div>
  )
}
