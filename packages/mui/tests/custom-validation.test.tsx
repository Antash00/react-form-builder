import { afterEach, expect, test, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { defineConfig, FormBuilder } from '@antash00/form-builder-mui'

afterEach(cleanup)

test('validates the normalized values of every field type and skips disabled fields', async () => {
    const reviewer = { id: 1, name: 'Reviewer' }
    const items = [reviewer]
    const choices = {
        items,
        getItemLabel: (item: typeof reviewer) => item.name,
        getItemKey: (item: typeof reviewer) => item.id,
    }
    const options = { options: items, getOptionLabel: choices.getItemLabel }
    const validate = vi.fn(() => true)
    const disabledValidation = vi.fn(() => 'Disabled fields should skip validation')
    const rules = { validate }
    const config = defineConfig([
        { accessor: 'title', type: 'text', rules },
        { accessor: 'quantity', type: 'number', rules },
        { accessor: 'confirmed', type: 'checkbox', rules },
        {
            accessor: 'group',
            type: 'checkboxGroup',
            properties: { ...choices, label: 'Group' },
            rules,
        },
        {
            accessor: 'radio',
            type: 'radioGroup',
            properties: { ...choices, label: 'Radio' },
            rules,
        },
        { accessor: 'select', type: 'select', properties: { ...choices, label: 'Select' }, rules },
        {
            accessor: 'multiSelect',
            type: 'select',
            properties: { ...choices, label: 'Multi select', multiple: true },
            rules,
        },
        {
            accessor: 'auto',
            type: 'autocomplete',
            properties: { ...options, label: 'Autocomplete' },
            rules,
        },
        {
            accessor: 'multiAuto',
            type: 'autocomplete',
            properties: { ...options, label: 'Multi autocomplete', multiple: true },
            rules,
        },
        {
            accessor: 'disabled',
            type: 'text',
            properties: { disabled: true },
            rules: { validate: disabledValidation },
        },
    ])
    const defaultValues = {
        group: [reviewer],
        select: reviewer,
        multiAuto: [reviewer],
        disabled: 'Saved',
    }
    const onSubmit = vi.fn()
    const onInvalid = vi.fn()
    render(
        <FormBuilder
            config={config}
            defaultValues={defaultValues}
            onSubmit={onSubmit}
            onInvalid={onInvalid}
        />,
    )
    await userEvent.click(screen.getByRole('button', { name: 'Submit' }))

    const expected = {
        title: '',
        quantity: null,
        confirmed: false,
        group: [reviewer],
        radio: null,
        select: reviewer,
        multiSelect: [],
        auto: null,
        multiAuto: [reviewer],
        disabled: 'Saved',
    }
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toEqual(expected)
    expect(validate.mock.calls).toEqual(
        [
            expected.title,
            expected.quantity,
            expected.confirmed,
            expected.group,
            expected.radio,
            expected.select,
            expected.multiSelect,
            expected.auto,
            expected.multiAuto,
        ].map((value) => [value, expected]),
    )
    expect(disabledValidation).not.toHaveBeenCalled()
    expect(onInvalid).not.toHaveBeenCalled()
})

test('runs standard rules first and waits for named asynchronous validation before submitting', async () => {
    const user = userEvent.setup()
    let resolveValidation: (message: string) => void = () => {}
    const pending = new Promise<string>((resolve) => {
        resolveValidation = resolve
    })
    const available = vi.fn((value: string) => (value === 'reserved' ? pending : true))
    const config = defineConfig([
        {
            accessor: 'name',
            type: 'text',
            properties: { label: 'Name' },
            rules: { required: 'Enter a name', validate: { available } },
        },
    ])
    const onSubmit = vi.fn()
    const onInvalid = vi.fn()
    render(
        <FormBuilder
            config={config}
            defaultValues={{ name: '' }}
            onSubmit={onSubmit}
            onInvalid={onInvalid}
        />,
    )
    const submit = screen.getByRole('button', { name: 'Submit' })
    const input = screen.getByRole('textbox', { name: /Name/ })
    const form = submit.closest('form')
    if (!form) throw new Error('Missing form')

    await user.click(submit)
    expect(await screen.findByText('Enter a name')).toBeVisible()
    expect(available).not.toHaveBeenCalled()
    expect(onSubmit).not.toHaveBeenCalled()

    await user.type(input, 'reserved')
    await user.click(submit)
    await waitFor(() => expect(submit).toBeDisabled())
    const attempts = available.mock.calls.length
    fireEvent.submit(form)
    expect(available).toHaveBeenCalledTimes(attempts)
    resolveValidation('Name is reserved')
    expect(await screen.findByText('Name is reserved')).toBeVisible()
    expect(onInvalid.mock.lastCall?.[0]).toMatchObject({
        name: { type: 'available', message: 'Name is reserved' },
    })
    expect(onSubmit).not.toHaveBeenCalled()

    await user.clear(input)
    await user.type(input, 'available')
    await user.click(submit)
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0]).toEqual({ name: 'available' })
    await user.click(screen.getByRole('button', { name: 'Reset' }))
    expect(input).toHaveValue('')
})
