import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cva } from 'class-variance-authority'

import { RenderRow, Row, RowDragData } from './types'

interface RowCardProps<Y extends Row> {
  row: Y
  isOverlay?: boolean
  renderRow: RenderRow<Y>
}

export function RowCard<Y extends Row>({
  row,
  isOverlay,
  renderRow
}: RowCardProps<Y>) {
  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: row.id,
    data: {
      type: 'Row',
      row
    } satisfies RowDragData,
    attributes: {
      roleDescription: `Row: ${row.name}`
    }
  })

  const style = {
    transition,
    transform: CSS.Translate.toString(transform)
  }

  const variants = cva('', {
    variants: {
      dragging: {
        over: 'opacity-30 ring-2',
        overlay: 'ring-2 ring-primary'
      }
    }
  })

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={variants({
        dragging: isOverlay ? 'overlay' : isDragging ? 'over' : undefined
      })}
    >
      {renderRow(row, attributes, listeners)}
    </div>
  )
}
