import { useCallback } from 'react'
import { Tooltip } from '@nextui-org/react'
import { toast } from 'react-toastify'

import { useData } from 'context/data'

import { ToggleStatusCompany } from 'services/api'

export function StatusIndicator() {
  const { company, setCompany } = useData()

  const handleToggle = useCallback(async () => {
    if (!company) return

    const id = toast.loading('Alterando status da loja...')

    const service = new ToggleStatusCompany({ company_id: company.id })

    const result = await service.execute()

    toast.dismiss(id)

    if (result.isRight()) {
      toast.success('Loja atualizada com sucesso!')
      setCompany((prev) => (prev ? { ...prev, is_open: !prev.is_open } : prev))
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
  }, [company, setCompany])

  if (!company) return <></>

  return (
    <Tooltip content="Status da loja">
      <button
        onClick={handleToggle}
        className="flex items-center space-x-2 border-none bg-none"
      >
        <div className="flex items-center space-x-2 rounded-md px-3 py-2 hover:bg-gray-800">
          <span className="text-sm">
            {company.is_open ? 'Aberta' : 'Fechada'}
          </span>
          <div
            className={`size-2.5 rounded-full ${
              company.is_open ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
        </div>
      </button>
    </Tooltip>
  )
}
