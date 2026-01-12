import { Order } from 'dtos'

import { AcceptButton } from './AcceptButton'
import { CompleteOrderButton } from './CompleteOrderButton'
import { DispatchOrderButton } from './DispatchOrderButton'
import { MarkOrderReadyButton } from './MarkOrderReadyButton'
import { RejectButton } from './RejectButton'
import { RequestOrderCancellationButton } from './RequestOrderCancellationButton'
import { StartOrderPreparationButton } from './StartOrderPreparationButton'
import { IssueInvoiceButton } from './IssueInvoiceButton'
import { ReleaseStockButton } from './ReleaseStockButton'

// Events

import { Dispute } from './Dispute'
import { OrderCancellationRequest } from './OrderCancellationRequest'
import { UserRefundRequest } from './UserRefundRequest'

interface Props {
  order: Order
  onUpdate: (order: Order) => void
}

export function Actions({ order, onUpdate }: Props) {
  return (
    <div className="flex flex-1 justify-between">
      <div>
        <IssueInvoiceButton order={order} onUpdate={onUpdate} />
        <ReleaseStockButton order={order} onUpdate={onUpdate} />
      </div>
      <div>
        <AcceptButton order={order} onUpdate={onUpdate} />
        <RejectButton order={order} onUpdate={onUpdate} />
        <StartOrderPreparationButton order={order} onUpdate={onUpdate} />
        <MarkOrderReadyButton order={order} onUpdate={onUpdate} />
        <DispatchOrderButton order={order} onUpdate={onUpdate} />
        <CompleteOrderButton order={order} onUpdate={onUpdate} />
        <RequestOrderCancellationButton order={order} onUpdate={onUpdate} />
        <Dispute order={order} onUpdate={onUpdate} />
        <OrderCancellationRequest order={order} onUpdate={onUpdate} />
        <UserRefundRequest order={order} onUpdate={onUpdate} />
      </div>
    </div>
  )
}
