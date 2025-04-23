import { SortableContext, useSortable } from '@dnd-kit/sortable'
import { useDndContext } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { useMemo } from 'react'
import { cva } from 'class-variance-authority'

import type {
  Column,
  ColumnDragData,
  RenderColumn,
  RenderRow,
  Row
} from './types'
import { RowCard } from './RowCard'
import { ClassValue } from 'class-variance-authority/types'

interface BoardColumnProps<T extends Column, Y extends Row> {
  column: T
  rows: Y[]
  isOverlay?: boolean
  renderRow: RenderRow<Y>
  renderColumn: RenderColumn<T>
  className?: ClassValue
}

export function BoardColumn<T extends Column, Y extends Row>({
  column,
  rows,
  isOverlay,
  renderColumn,
  renderRow,
  className = ''
}: BoardColumnProps<T, Y>) {
  const rowIds = useMemo(() => {
    return rows.map((row) => row.id)
  }, [rows])

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: column.id,
    data: {
      type: 'Column',
      column
    } satisfies ColumnDragData,
    attributes: {
      roleDescription: `Column: ${column.title}`
    }
  })

  const style = {
    transition,
    transform: CSS.Translate.toString(transform)
  }

  const variants = cva(className, {
    variants: {
      dragging: {
        default: 'border-2 border-transparent',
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
      <div>{renderColumn(column, attributes, listeners)}</div>
      <div>
        <div className="flex grow flex-col">
          <SortableContext items={rowIds}>
            {rows.map((row) => (
              <RowCard renderRow={renderRow} row={row} key={row.id} />
            ))}
          </SortableContext>
        </div>
      </div>
    </div>
  )
}

export function BoardContainer({ children }: { children: React.ReactNode }) {
  const dndContext = useDndContext()

  const variations = cva('', {
    variants: {
      dragging: {
        default: 'snap-x snap-mandatory',
        active: 'snap-none'
      }
    }
  })

  return (
    <div
      className={variations({
        dragging: dndContext.active ? 'active' : 'default'
      })}
    >
      {children}
    </div>
  )
}
