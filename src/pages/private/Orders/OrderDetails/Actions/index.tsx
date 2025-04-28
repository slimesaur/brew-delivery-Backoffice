import { Order } from 'dtos'

import { AcceptButton } from './AcceptButton'
import { DispatchOrderButton } from './DispatchOrderButton'
import { MarkOrderReadyButton } from './MarkOrderReadyButton'
import { RejectButton } from './RejectButton'
import { RequestOrderCancellationButton } from './RequestOrderCancellationButton'
import { StartOrderPreparationButton } from './StartOrderPreparationButton'

// Events

import { Dispute } from './Dispute'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function Actions({ order, onUpdate }: Props) {
  return (
    <>
      <AcceptButton order={order} onUpdate={onUpdate} />
      <RejectButton order={order} onUpdate={onUpdate} />
      <StartOrderPreparationButton order={order} onUpdate={onUpdate} />
      <MarkOrderReadyButton order={order} onUpdate={onUpdate} />
      <DispatchOrderButton order={order} onUpdate={onUpdate} />
      <RequestOrderCancellationButton order={order} onUpdate={onUpdate} />
      <Dispute order={order} onUpdate={onUpdate} />
    </>
  )
}
