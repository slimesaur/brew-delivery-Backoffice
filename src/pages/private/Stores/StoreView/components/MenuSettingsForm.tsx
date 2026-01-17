import { useCallback, useMemo, useState } from 'react'
import { Card, CardBody, CardHeader, Switch } from '@heroui/react'
import { toast } from 'react-toastify'

import { Menu, MenuTheme } from 'dtos'
import { Button, Input, TextArea } from 'components'
import { UpdateMenuSettings } from 'services/api'
import { formatPhone } from 'utils'

interface MenuSettingsFormProps {
  menu: Menu | null
  onUpdate: (menu: Menu) => void
}

const defaultTheme: MenuTheme = {
  name: '',
  primaryColor: '#FF5722',
  secondaryColor: '#FFC107',
  backgroundColor: '#FFFFFF',
  textColor: '#212121',
  contactPhone: '',
  contactEmail: '',
  contactWhatsapp: '',
  description: ''
}

export function MenuSettingsForm({ menu, onUpdate }: MenuSettingsFormProps) {
  const initialTheme = useMemo<MenuTheme>(() => {
    return menu?.theme || defaultTheme
  }, [menu?.theme])

  const [theme, setTheme] = useState<MenuTheme>(initialTheme)

  const [multiStoreEnabled, setMultiStoreEnabled] = useState(
    menu?.multiStoreEnabled || false
  )
  const [saving, setSaving] = useState(false)

  const handleThemeChange = useCallback(
    (field: keyof MenuTheme) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setTheme((prev) => ({
        ...prev,
        [field]: e.target.value
      }))
    },
    []
  )

  const handlePhoneChange = useCallback(
    (field: 'contactPhone' | 'contactWhatsapp') =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        setTheme((prev) => ({
          ...prev,
          [field]: formatPhone(e.target.value)
        }))
      },
    []
  )

  const handleDescriptionChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setTheme((prev) => ({
        ...prev,
        description: e.target.value
      }))
    },
    []
  )

  const handleSave = useCallback(async () => {
    if (!menu) {
      toast.error('Menu não encontrado')

      return
    }

    setSaving(true)
    const id = toast.loading('Salvando configurações do cardápio...')

    const service = new UpdateMenuSettings({
      menu_id: menu.id,
      multiStoreEnabled,
      theme
    })

    const result = await service.execute()

    toast.dismiss(id)
    setSaving(false)

    if (result.isRight()) {
      toast.success('Configurações do cardápio atualizadas com sucesso!')
      onUpdate(result.value)
    } else if (result.isLeft()) {
      const [message, ...infos] = result.value.toFormattedToast()

      toast.error(message, {
        data: result.value,
        onClick: () => {
          navigator.clipboard.writeText(result.value.toFormattedJSON())
          toast.info('Erro copiado para a área de transferência')
        }
      })

      infos.forEach((info) => {
        toast.error(info)
      })
    }
  }, [menu, multiStoreEnabled, theme, onUpdate])

  if (!menu) {
    return (
      <Card>
        <CardHeader>
          <h3 className="text-base font-medium">Configurações do Cardápio</h3>
        </CardHeader>
        <CardBody>
          <p className="text-sm text-default-400">
            Nenhum cardápio configurado para esta empresa.
          </p>
        </CardBody>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex justify-between">
        <h3 className="text-base font-medium">Configurações do Cardápio</h3>
        <Button size="sm" onPress={handleSave} isLoading={saving}>
          Salvar
        </Button>
      </CardHeader>
      <CardBody className="space-y-6">
        <div className="flex items-center gap-4">
          <Switch
            isSelected={multiStoreEnabled}
            onValueChange={setMultiStoreEnabled}
            size="sm"
          />
          <div>
            <p className="text-sm font-medium">Multi-loja</p>
            <p className="text-xs text-default-400">
              Habilitar suporte para múltiplas lojas no cardápio
            </p>
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-default-600">
            Informações do Cardápio
          </p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Input
              label="Nome do Cardápio"
              value={theme.name || ''}
              onChange={handleThemeChange('name')}
              description="Nome exibido no cardápio"
            />

            <TextArea
              label="Descrição"
              value={theme.description || ''}
              onChange={handleDescriptionChange}
              description="Descrição do estabelecimento"
            />
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-default-600">Contato</p>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input
              label="Telefone"
              value={theme.contactPhone || ''}
              onChange={handlePhoneChange('contactPhone')}
              description="Telefone de contato"
            />

            <Input
              label="Email"
              type="email"
              value={theme.contactEmail || ''}
              onChange={handleThemeChange('contactEmail')}
              description="Email de contato"
            />

            <Input
              label="WhatsApp"
              value={theme.contactWhatsapp || ''}
              onChange={handlePhoneChange('contactWhatsapp')}
              description="Número do WhatsApp"
            />
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-default-600">
            Cores do Tema
          </p>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs text-default-500">Cor Primária</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme.primaryColor || '#FF5722'}
                  onChange={(e) =>
                    setTheme((prev) => ({
                      ...prev,
                      primaryColor: e.target.value
                    }))
                  }
                  className="size-10 cursor-pointer rounded border border-default-200"
                />
                <Input
                  value={theme.primaryColor || ''}
                  onChange={handleThemeChange('primaryColor')}
                  size="sm"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-default-500">Cor Secundária</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme.secondaryColor || '#FFC107'}
                  onChange={(e) =>
                    setTheme((prev) => ({
                      ...prev,
                      secondaryColor: e.target.value
                    }))
                  }
                  className="size-10 cursor-pointer rounded border border-default-200"
                />
                <Input
                  value={theme.secondaryColor || ''}
                  onChange={handleThemeChange('secondaryColor')}
                  size="sm"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-default-500">Cor de Fundo</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme.backgroundColor || '#FFFFFF'}
                  onChange={(e) =>
                    setTheme((prev) => ({
                      ...prev,
                      backgroundColor: e.target.value
                    }))
                  }
                  className="size-10 cursor-pointer rounded border border-default-200"
                />
                <Input
                  value={theme.backgroundColor || ''}
                  onChange={handleThemeChange('backgroundColor')}
                  size="sm"
                  className="flex-1"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs text-default-500">Cor do Texto</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme.textColor || '#212121'}
                  onChange={(e) =>
                    setTheme((prev) => ({
                      ...prev,
                      textColor: e.target.value
                    }))
                  }
                  className="size-10 cursor-pointer rounded border border-default-200"
                />
                <Input
                  value={theme.textColor || ''}
                  onChange={handleThemeChange('textColor')}
                  size="sm"
                  className="flex-1"
                />
              </div>
            </div>
          </div>
        </div>
      </CardBody>
    </Card>
  )
}
