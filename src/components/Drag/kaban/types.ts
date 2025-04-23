import { DraggableAttributes, UniqueIdentifier } from '@dnd-kit/core'
import { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities'

export type ID = UniqueIdentifier

export interface Column {
  id: ID
  title: string
}

export type ColumnType = 'Column'

export interface ColumnDragData {
  type: ColumnType
  column: Column
}

export interface Row {
  id: ID
  columnId: ID
  name: string
}
export type RowType = 'Row'

export type RowDragData = {
  type: RowType
  row: Row
}

export type RenderRow<T extends Row> = (
  row: T,
  attributes: DraggableAttributes,
  listeners: SyntheticListenerMap | undefined
) => React.ReactNode
export type RenderColumn<Y extends Column> = (
  column: Y,
  attributes: DraggableAttributes,
  listeners: SyntheticListenerMap | undefined
) => React.ReactNode
