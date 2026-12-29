import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Checkbox } from './Checkbox'

describe('Checkbox', () => {
  it('toggles when the label text is clicked', async () => {
    const user = userEvent.setup()
    const Controlled = () => {
      const [checked, setChecked] = useState(false)
      return <Checkbox label="Грецький" checked={checked} onChange={() => setChecked(!checked)} />
    }
    render(<Controlled />)

    const checkbox = screen.getByRole('checkbox', { name: 'Грецький' })
    await user.click(screen.getByText('Грецький'))
    expect(checkbox).toBeChecked()

    await user.click(checkbox)
    expect(checkbox).not.toBeChecked()
  })

  it('describes the box with its count without adding it to the name', () => {
    render(<Checkbox label="Грецький" count={5} />)

    const checkbox = screen.getByRole('checkbox', { name: 'Грецький' })
    expect(checkbox).toHaveAccessibleDescription('5')
  })

  it('has no description without a count', () => {
    render(<Checkbox label="Лише в наявності" />)

    expect(screen.getByRole('checkbox')).not.toHaveAttribute('aria-describedby')
  })

  it('ignores clicks when disabled', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Checkbox label="Єгипетський" count={0} disabled onChange={onChange} />)

    await user.click(screen.getByRole('checkbox', { name: 'Єгипетський' }))
    expect(onChange).not.toHaveBeenCalled()
  })
})
