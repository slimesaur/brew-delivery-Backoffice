import { useState } from 'react'
import { ArrowUpIcon, PlusIcon } from '@heroicons/react/24/outline'

import { Button } from 'components'

const categories = [
  { name: 'Produtos em destaque', count: 3 },
  { name: 'Black Sheep', count: 8, sortable: true },
  { name: 'Ignite v15', count: 19 },
  { name: 'Ignite v25', count: 9 }
]

export function CategoryList() {
  const [activeCategory, setActiveCategory] = useState('Black Sheep')

  return (
    <div className="mr-10 w-72 rounded-md bg-content1 p-4 shadow-md">
      <div className="mb-2 flex items-center justify-between border-b-1 pb-2">
        <h2 className="font-semibold text-foreground-500">CATEGORIAS</h2>
        <Button isIconOnly variant="light">
          <PlusIcon className="size-4" />
        </Button>
      </div>

      <ul>
        {categories.map((category) => (
          <li
            key={category.name}
            className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2"
            onClick={() => setActiveCategory(category.name)}
          >
            <span>
              {category.name} ({category.count})
            </span>
            {category.sortable && (
              <ArrowUpIcon className="size-5 text-orange-600" />
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
