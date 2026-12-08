import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { defineConfig, FormBuilder } from '@antash00/form-builder-mui'

afterEach(cleanup)

function fileInput(label: string | RegExp) {
    const input = screen.getByLabelText(label)
    if (!(input instanceof HTMLInputElement)) throw new Error(`Missing file input: ${label}`)
    return input
}

test('submits the original File objects, preserves selection on cancel and resets form values', async () => {
    const user = userEvent.setup()
    const cover = new File(['cover'], 'cover.png', { type: 'image/png' })
    const first = new File(['first'], 'first.pdf', { type: 'application/pdf' })
    const second = new File(['second'], 'second.pdf', { type: 'application/pdf' })
    const config = defineConfig([
        { accessor: 'cover', type: 'file', properties: { label: 'Cover', accept: 'image/*' } },
        {
            accessor: 'attachments',
            type: 'file',
            properties: {
                label: 'Attachments',
                multiple: true,
                accept: '.pdf',
                slotProps: {
                    htmlInput: (state) => ({ 'data-variant': state.variant }),
                    inputLabel: () => ({ className: 'attachments-label' }),
                },
            },
        },
    ])
    const onSubmit = vi.fn()
    render(
        <FormBuilder
            config={config}
            defaultValues={{ cover, attachments: [first] }}
            onSubmit={onSubmit}
        />,
    )
    const single = fileInput('Cover')
    const multiple = fileInput('Attachments')
    const submit = screen.getByRole('button', { name: 'Submit' })
    expect(single).toHaveAttribute('type', 'file')
    expect(single).not.toHaveAttribute('multiple')
    expect(single).toHaveAttribute('accept', 'image/*')
    expect(multiple).toHaveAttribute('multiple')
    expect(multiple).toHaveAttribute('accept', '.pdf')
    expect(multiple).toHaveAttribute('data-variant', 'outlined')
    expect(multiple.labels?.item(0)).toHaveClass('attachments-label')
    expect(multiple.labels?.item(0)).toHaveAttribute('data-shrink', 'true')
    expect(single.files).toHaveLength(0)
    expect(multiple.files).toHaveLength(0)

    await user.click(submit)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.lastCall?.[0]).toEqual({ cover: null, attachments: [] })

    await user.upload(single, cover)
    await user.upload(multiple, [first, second])
    fireEvent(multiple, new Event('cancel', { bubbles: true }))
    expect(screen.getByText('cover.png')).toBeVisible()
    expect(screen.getByText('first.pdf')).toBeVisible()
    expect(screen.getByText('second.pdf')).toBeVisible()
    await user.click(submit)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2))
    const [values, result] = onSubmit.mock.lastCall ?? []
    expect(values.cover).toBe(cover)
    expect(values.attachments).toHaveLength(2)
    expect(values.attachments[0]).toBe(first)
    expect(values.attachments[1]).toBe(second)
    expect(result.attachments.value).toBe(values.attachments)

    await user.click(screen.getByRole('button', { name: 'Remove cover.png' }))
    expect(single.files).toHaveLength(0)
    expect(screen.queryByText('cover.png')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Choose file' })).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(screen.queryByText('cover.png')).not.toBeInTheDocument()
    expect(screen.queryByText('first.pdf')).not.toBeInTheDocument()
    expect(screen.queryByText('second.pdf')).not.toBeInTheDocument()
    await user.click(submit)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(3))
    expect(onSubmit.mock.lastCall?.[0]).toEqual({ cover: null, attachments: [] })
})

test('renders required and custom errors, restores helper text and skips disabled validation', async () => {
    const user = userEvent.setup()
    const disabledValidation = vi.fn(() => 'Unexpected validation')
    const config = defineConfig([
        {
            accessor: 'cover',
            type: 'file',
            properties: { label: 'Cover', variant: 'standard' },
            rules: { required: 'Choose a cover' },
        },
        {
            accessor: 'attachments',
            type: 'file',
            properties: {
                label: 'Attachments',
                variant: 'filled',
                multiple: true,
                helperText: 'PDF files',
            },
            rules: {
                required: 'Attach documents',
                validate: (files: File[]) => files.length <= 1 || 'Choose one document',
            },
        },
        {
            accessor: 'disabled',
            type: 'file',
            properties: { label: 'Disabled', buttonLabel: 'Choose disabled file', disabled: true },
            rules: { required: true, validate: disabledValidation },
        },
    ])
    const onSubmit = vi.fn()
    render(<FormBuilder config={config} onSubmit={onSubmit} />)
    const cover = fileInput(/^Cover/)
    const attachments = fileInput(/^Attachments/)
    const submit = screen.getByRole('button', { name: 'Submit' })
    expect(fileInput(/^Disabled/)).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Choose disabled file' })).toBeDisabled()

    await user.click(submit)
    expect(await screen.findByText('Choose a cover')).toBeVisible()
    expect(screen.getByText('Attach documents')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Choose file' })).toHaveFocus()
    expect(attachments).toHaveAttribute('aria-invalid', 'true')

    const file = new File(['data'], 'first.pdf')
    await user.upload(cover, file)
    await user.upload(attachments, [file, new File(['data'], 'second.pdf')])
    await user.click(submit)
    expect(await screen.findByText('Choose one document')).toBeVisible()
    expect(onSubmit).not.toHaveBeenCalled()

    await user.upload(attachments, file)
    await user.click(submit)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(attachments).toHaveAccessibleDescription('PDF files')
    expect(onSubmit.mock.lastCall?.[0]).toEqual({
        cover: file,
        attachments: [file],
        disabled: null,
    })
    expect(disabledValidation).not.toHaveBeenCalled()
})
