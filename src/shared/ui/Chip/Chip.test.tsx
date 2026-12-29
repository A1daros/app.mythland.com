import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Chip } from './Chip'

describe('Chip', () => {
  it('calls onRemove when clicked', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(<Chip label="Грецький" onRemove={onRemove} />)

    await user.click(screen.getByRole('button', { name: 'Прибрати «Грецький»' }))
    expect(onRemove).toHaveBeenCalledOnce()
  })

  it('uses a custom accessible name', () => {
    render(<Chip label="Грецький" removeLabel="Прибрати фільтр «Грецький»" onRemove={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Прибрати фільтр «Грецький»' })).toHaveTextContent(
      'Грецький',
    )
  })
})
