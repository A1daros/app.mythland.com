import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Select } from './Select'

const renderSelect = (onChange = vi.fn()) =>
  render(
    <Select label="Сортування" defaultValue="new" onChange={(e) => onChange(e.target.value)}>
      <option value="new">Спочатку нові</option>
      <option value="price-asc">Спочатку дешевші</option>
    </Select>,
  )

describe('Select', () => {
  it('is labelled by its visible label', () => {
    renderSelect()

    expect(screen.getByRole('combobox', { name: 'Сортування' })).toHaveValue('new')
  })

  it('reports the chosen option', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    renderSelect(onChange)

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Сортування' }),
      'Спочатку дешевші',
    )
    expect(onChange).toHaveBeenCalledWith('price-asc')
  })
})
