import { useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import type { Column, ID, RenderColumn, RenderRow, Row } from './types'
import {
  DndContext,
  type DragEndEvent,
  type DragOverEvent,
  DragOverlay,
  type DragStartEvent,
  useSensor,
  useSensors,
  KeyboardSensor,
  Announcements,
  UniqueIdentifier,
  TouchSensor,
  MouseSensor
} from '@dnd-kit/core'
import { SortableContext, arrayMove } from '@dnd-kit/sortable'

import { BoardColumn, BoardContainer } from './BoardColumn'

import { hasDraggableData } from './utils'
import { coordinateGetter } from './multipleContainersKeyboardPreset'
import { RowCard } from './RowCard'
import { ClassValue } from 'class-variance-authority/types'

interface KanbanBoardProps<T extends Column, Y extends Row> {
  columns: T[]
  rows: Y[]
  setColumns: (columns: T[] | ((state: T[]) => T[])) => void
  setRows: (rows: Y[] | ((state: Y[]) => Y[])) => void
  renderColumn: RenderColumn<T>
  renderRow: RenderRow<Y>
  classNameColumn?: ClassValue
  onHandle?: (id: ID) => void
}

export function KanbanBoard<T extends Column, Y extends Row>({
  columns,
  setColumns,
  rows,
  setRows,
  renderColumn,
  renderRow,
  classNameColumn,
  onHandle
}: KanbanBoardProps<T, Y>) {
  const pickedUpRowColumn = useRef<Column['id'] | null>(null)
  const columnsId = useMemo(() => columns.map((col) => col.id), [columns])

  const [activeColumn, setActiveColumn] = useState<T | null>(null)

  const [activeRow, setActiveRow] = useState<Y | null>(null)

  const sensors = useSensors(
    useSensor(MouseSensor),
    useSensor(TouchSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: coordinateGetter
    })
  )

  function getDraggingRowData(rowId: UniqueIdentifier, columnId: ID) {
    const rowsInColumn = rows.filter((row) => row.columnId === columnId)
    const rowPosition = rowsInColumn.findIndex((row) => row.id === rowId)
    const column = columns.find((col) => col.id === columnId)

    return {
      rowsInColumn,
      rowPosition,
      column
    }
  }

  const announcements: Announcements = {
    onDragStart({ active }) {
      if (!hasDraggableData(active)) return

      if (active.data.current?.type === 'Column') {
        const startColumnIdx = columnsId.findIndex((id) => id === active.id)
        const startColumn = columns[startColumnIdx]

        return `Picked up Column ${startColumn?.title} at position: ${
          startColumnIdx + 1
        } of ${columnsId.length}`
      } else if (active.data.current?.type === 'Row') {
        pickedUpRowColumn.current = active.data.current.row.columnId

        const { rowsInColumn, rowPosition, column } = getDraggingRowData(
          active.id,
          pickedUpRowColumn.current!
        )

        return `Picked up Row ${active.data.current.row.name} at position: ${
          rowPosition + 1
        } of ${rowsInColumn.length} in column ${column?.title}`
      }
    },
    onDragOver({ active, over }) {
      if (!hasDraggableData(active) || !hasDraggableData(over)) return

      if (
        active.data.current?.type === 'Column' &&
        over.data.current?.type === 'Column'
      ) {
        const overColumnIdx = columnsId.findIndex((id) => id === over.id)

        return `Column ${active.data.current.column.title} was moved over ${
          over.data.current.column.title
        } at position ${overColumnIdx + 1} of ${columnsId.length}`
      } else if (
        active.data.current?.type === 'Row' &&
        over.data.current?.type === 'Row'
      ) {
        const { rowsInColumn, rowPosition, column } = getDraggingRowData(
          over.id,
          over.data.current.row.columnId
        )

        if (over.data.current.row.columnId !== pickedUpRowColumn.current) {
          return `Row ${
            active.data.current.row.name
          } was moved over column ${column?.title} in position ${
            rowPosition + 1
          } of ${rowsInColumn.length}`
        }

        return `Row was moved over position ${rowPosition + 1} of ${
          rowsInColumn.length
        } in column ${column?.title}`
      }
    },
    onDragEnd({ active, over }) {
      if (!hasDraggableData(active) || !hasDraggableData(over)) {
        pickedUpRowColumn.current = null

        return
      }

      if (
        active.data.current?.type === 'Column' &&
        over.data.current?.type === 'Column'
      ) {
        const overColumnPosition = columnsId.findIndex((id) => id === over.id)

        return `Column ${
          active.data.current.column.title
        } was dropped into position ${overColumnPosition + 1} of ${
          columnsId.length
        }`
      } else if (
        active.data.current?.type === 'Row' &&
        over.data.current?.type === 'Row'
      ) {
        const { rowsInColumn, rowPosition, column } = getDraggingRowData(
          over.id,
          over.data.current.row.columnId
        )

        if (over.data.current.row.columnId !== pickedUpRowColumn.current) {
          return `Row was dropped into column ${column?.title} in position ${
            rowPosition + 1
          } of ${rowsInColumn.length}`
        }

        return `Row was dropped into position ${rowPosition + 1} of ${
          rowsInColumn.length
        } in column ${column?.title}`
      }
      pickedUpRowColumn.current = null
    },
    onDragCancel({ active }) {
      pickedUpRowColumn.current = null

      if (!hasDraggableData(active)) return

      return `Dragging ${active.data.current?.type} cancelled.`
    }
  }

  return (
    <DndContext
      accessibility={{
        announcements
      }}
      sensors={sensors}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
      onDragOver={onDragOver}
    >
      <BoardContainer>
        <SortableContext items={columnsId}>
          {columns.map((col) => (
            <BoardColumn
              className={classNameColumn}
              renderColumn={renderColumn}
              renderRow={renderRow}
              key={col.id}
              column={col}
              rows={rows.filter((row) => row.columnId === col.id)}
            />
          ))}
        </SortableContext>
      </BoardContainer>

      {'document' in window &&
        createPortal(
          <DragOverlay>
            {activeColumn && (
              <BoardColumn
                className={classNameColumn}
                renderColumn={renderColumn}
                renderRow={renderRow}
                isOverlay
                column={activeColumn}
                rows={rows.filter((row) => row.columnId === activeColumn.id)}
              />
            )}
            {activeRow && (
              <RowCard renderRow={renderRow} row={activeRow} isOverlay />
            )}
          </DragOverlay>,
          document.body
        )}
    </DndContext>
  )

  function onDragStart(event: DragStartEvent) {
    if (!hasDraggableData(event.active)) return

    const data = event.active.data.current

    if (data?.type === 'Column') {
      setActiveColumn(data.column as T)

      return
    }

    if (data?.type === 'Row') {
      setActiveRow(data.row as Y)

      return
    }
  }

  function onDragEnd(event: DragEndEvent) {
    setActiveColumn(null)
    setActiveRow(null)

    const { active, over } = event

    if (!over || over?.id === active?.id) {
      if (onHandle) onHandle(active.id)

      return
    }

    const activeId = active.id
    const overId = over.id

    if (!hasDraggableData(active)) return

    const activeData = active.data.current

    if (activeId === overId) return

    const isActiveAColumn = activeData?.type === 'Column'

    if (!isActiveAColumn) return

    setColumns((columns) => {
      const activeColumnIndex = columns.findIndex((col) => col.id === activeId)

      const overColumnIndex = columns.findIndex((col) => col.id === overId)

      return arrayMove(columns, activeColumnIndex, overColumnIndex)
    })
  }

  function onDragOver(event: DragOverEvent) {
    const { active, over } = event

    if (!over) return

    const activeId = active.id
    const overId = over.id

    if (activeId === overId) return

    if (!hasDraggableData(active) || !hasDraggableData(over)) return

    const activeData = active.data.current
    const overData = over.data.current

    const isActiveARow = activeData?.type === 'Row'
    const isOverARow = overData?.type === 'Row'

    if (!isActiveARow) return

    // Im dropping a Row over another Row
    if (isActiveARow && isOverARow) {
      setRows((rows) => {
        const activeIndex = rows.findIndex((t) => t.id === activeId)
        const overIndex = rows.findIndex((t) => t.id === overId)
        const activeRow = rows[activeIndex]
        const overRow = rows[overIndex]

        if (activeRow && overRow && activeRow.columnId !== overRow.columnId) {
          activeRow.columnId = overRow.columnId

          return arrayMove(rows, activeIndex, overIndex - 1)
        }

        return arrayMove(rows, activeIndex, overIndex)
      })
    }

    const isOverAColumn = overData?.type === 'Column'

    // Im dropping a Row over a column
    if (isActiveARow && isOverAColumn) {
      setRows((rows) => {
        const activeIndex = rows.findIndex((t) => t.id === activeId)
        const activeRow = rows[activeIndex]

        if (activeRow) {
          activeRow.columnId = overId as ID

          return arrayMove(rows, activeIndex, activeIndex)
        }

        return rows
      })
    }
  }
}
