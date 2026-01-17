import { useCallback, useMemo, useState } from 'react'
import { Card, CardBody, CardHeader, Switch, TimeInput } from '@heroui/react'
import { Time } from '@internationalized/date'
import { toast } from 'react-toastify'
import { PlusIcon, TrashIcon } from '@heroicons/react/16/solid'

import {
  Company,
  OperatingHours,
  DAYS_OF_WEEK,
  DAY_LABELS,
  DayOfWeek,
  TimeSlot,
  DaySchedule
} from 'dtos'
import { Button } from 'components'
import { UpdateOperatingHours } from 'services/api'

interface OperatingHoursFormProps {
  company: Company
  onUpdate: (company: Company) => void
}

const DEFAULT_SLOT: TimeSlot = {
  startHour: 8,
  startMin: 0,
  endHour: 22,
  endMin: 0
}

function normalizeSchedule(
  schedule: DaySchedule | TimeSlot | undefined
): DaySchedule {
  if (!schedule) return null

  if (Array.isArray(schedule)) return schedule

  // Backwards compatibility: convert single TimeSlot to array
  return [schedule]
}

function normalizeOperatingHours(
  hours: OperatingHours | null | undefined
): OperatingHours {
  if (!hours) {
    return {
      daysOfWeek: {
        sun: null,
        mon: null,
        tue: null,
        wed: null,
        thu: null,
        fri: null,
        sat: null
      }
    }
  }

  return {
    daysOfWeek: {
      sun: normalizeSchedule(hours.daysOfWeek.sun),
      mon: normalizeSchedule(hours.daysOfWeek.mon),
      tue: normalizeSchedule(hours.daysOfWeek.tue),
      wed: normalizeSchedule(hours.daysOfWeek.wed),
      thu: normalizeSchedule(hours.daysOfWeek.thu),
      fri: normalizeSchedule(hours.daysOfWeek.fri),
      sat: normalizeSchedule(hours.daysOfWeek.sat)
    },
    custom: hours.custom
  }
}

function timeSlotToTime(slot: TimeSlot): { start: Time; end: Time } {
  return {
    start: new Time(slot.startHour, slot.startMin),
    end: new Time(slot.endHour, slot.endMin)
  }
}

export function OperatingHoursForm({
  company,
  onUpdate
}: OperatingHoursFormProps) {
  const initialHours = useMemo<OperatingHours>(() => {
    return normalizeOperatingHours(company.operatingHours)
  }, [company.operatingHours])

  const [hours, setHours] = useState<OperatingHours>(initialHours)
  const [saving, setSaving] = useState(false)

  const handleToggleDay = useCallback((day: DayOfWeek) => {
    setHours((prev) => {
      const currentSchedule = prev.daysOfWeek[day]

      const newSchedule: DaySchedule = currentSchedule
        ? null
        : [{ ...DEFAULT_SLOT }]

      return {
        ...prev,
        daysOfWeek: {
          ...prev.daysOfWeek,
          [day]: newSchedule
        }
      }
    })
  }, [])

  const handleAddInterval = useCallback((day: DayOfWeek) => {
    setHours((prev) => {
      const currentSchedule = prev.daysOfWeek[day]

      if (!currentSchedule) return prev

      return {
        ...prev,
        daysOfWeek: {
          ...prev.daysOfWeek,
          [day]: [...currentSchedule, { ...DEFAULT_SLOT }]
        }
      }
    })
  }, [])

  const handleRemoveInterval = useCallback((day: DayOfWeek, index: number) => {
    setHours((prev) => {
      const currentSchedule = prev.daysOfWeek[day]

      if (!currentSchedule || currentSchedule.length <= 1) return prev

      return {
        ...prev,
        daysOfWeek: {
          ...prev.daysOfWeek,
          [day]: currentSchedule.filter((_, i) => i !== index)
        }
      }
    })
  }, [])

  const handleStartTimeChange = useCallback(
    (day: DayOfWeek, index: number, time: Time | null) => {
      setHours((prev) => {
        const currentSchedule = prev.daysOfWeek[day]

        if (!currentSchedule || !time) return prev

        const newSchedule = currentSchedule.map((slot, i) => {
          if (i !== index) return slot

          return {
            ...slot,
            startHour: time.hour,
            startMin: time.minute
          }
        })

        return {
          ...prev,
          daysOfWeek: {
            ...prev.daysOfWeek,
            [day]: newSchedule
          }
        }
      })
    },
    []
  )

  const handleEndTimeChange = useCallback(
    (day: DayOfWeek, index: number, time: Time | null) => {
      setHours((prev) => {
        const currentSchedule = prev.daysOfWeek[day]

        if (!currentSchedule || !time) return prev

        const newSchedule = currentSchedule.map((slot, i) => {
          if (i !== index) return slot

          return {
            ...slot,
            endHour: time.hour,
            endMin: time.minute
          }
        })

        return {
          ...prev,
          daysOfWeek: {
            ...prev.daysOfWeek,
            [day]: newSchedule
          }
        }
      })
    },
    []
  )

  const handleSave = useCallback(async () => {
    setSaving(true)
    const id = toast.loading('Salvando horários...')

    const service = new UpdateOperatingHours({
      company_id: company.id,
      operatingHours: hours
    })

    const result = await service.execute()

    toast.dismiss(id)
    setSaving(false)

    if (result.isRight()) {
      toast.success('Horários atualizados com sucesso!')
      onUpdate({
        ...company,
        operatingHours: result.value
      })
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
  }, [company, hours, onUpdate])

  return (
    <Card>
      <CardHeader className="flex justify-between">
        <h3 className="text-base font-medium">Horário de Funcionamento</h3>
        <Button size="sm" onPress={handleSave} isLoading={saving}>
          Salvar
        </Button>
      </CardHeader>
      <CardBody className="space-y-3">
        {DAYS_OF_WEEK.map((day) => {
          const schedule = hours.daysOfWeek[day]
          const isEnabled = !!schedule && schedule.length > 0

          return (
            <div key={day} className="rounded-lg border border-default-200 p-3">
              <div className="flex items-center gap-4">
                <Switch
                  isSelected={isEnabled}
                  onValueChange={() => handleToggleDay(day)}
                  size="sm"
                />
                <span className="w-24 text-sm font-medium">
                  {DAY_LABELS[day]}
                </span>
                {!isEnabled && (
                  <span className="text-sm text-default-400">Fechado</span>
                )}
              </div>

              {isEnabled && schedule && (
                <div className="mt-3 space-y-2 pl-12">
                  {schedule.map((slot, index) => {
                    const { start, end } = timeSlotToTime(slot)

                    return (
                      <div key={index} className="flex items-center gap-2">
                        <TimeInput
                          label="Abre"
                          value={start}
                          onChange={(time) =>
                            handleStartTimeChange(day, index, time)
                          }
                          hourCycle={24}
                          size="sm"
                          className="w-28"
                        />
                        <span className="text-default-400">às</span>
                        <TimeInput
                          label="Fecha"
                          value={end}
                          onChange={(time) =>
                            handleEndTimeChange(day, index, time)
                          }
                          hourCycle={24}
                          size="sm"
                          className="w-28"
                        />
                        <Button
                          isIconOnly
                          size="sm"
                          variant="light"
                          color="danger"
                          onPress={() => handleRemoveInterval(day, index)}
                          isDisabled={schedule.length <= 1}
                          className="ml-2"
                        >
                          <TrashIcon className="size-4" />
                        </Button>
                      </div>
                    )
                  })}

                  <Button
                    size="sm"
                    variant="flat"
                    startContent={<PlusIcon className="size-4" />}
                    onPress={() => handleAddInterval(day)}
                    className="mt-2"
                  >
                    Adicionar intervalo
                  </Button>
                </div>
              )}
            </div>
          )
        })}
      </CardBody>
    </Card>
  )
}
