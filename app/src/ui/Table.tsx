import type { ReactNode } from 'react'

export interface ColunaDeTabela {
  key: string
  label: string
  align?: 'right'
}

export interface TableProps<L extends Record<string, ReactNode>> {
  columns: ColunaDeTabela[]
  rows: L[]
  onRowClick?: (linha: L) => void
}

export function Table<L extends Record<string, ReactNode>>({
  columns,
  rows,
  onRowClick,
}: TableProps<L>) {
  return (
    <table className="kn-table">
      <thead>
        <tr>
          {columns.map((c) => (
            <th
              key={c.key}
              className={c.align === 'right' ? 'kn-r' : undefined}
            >
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((linha, i) => (
          <tr
            key={i}
            className={onRowClick ? 'kn-click' : undefined}
            onClick={onRowClick ? () => onRowClick(linha) : undefined}
          >
            {columns.map((c) => (
              <td
                key={c.key}
                className={c.align === 'right' ? 'kn-r' : undefined}
              >
                {linha[c.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
