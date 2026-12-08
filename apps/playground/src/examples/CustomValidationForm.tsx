import { defineConfig, FormBuilder } from '@antash00/form-builder-mui'
import type { FormCallbacks } from '../useFormOutput'

const reviewers = [
    { id: 1, name: 'Alex Morgan', internal: true },
    { id: 2, name: 'Sam Rivera', internal: false },
]
type Reviewer = (typeof reviewers)[number]

const config = defineConfig([
    {
        accessor: 'project',
        type: 'text',
        properties: { label: 'Project name' },
        rules: {
            required: 'Enter a project name',
            validate: (value: unknown) =>
                (typeof value === 'string' && value.trim().length > 0) ||
                'Enter a name with visible characters',
        },
    },
    {
        accessor: 'seats',
        type: 'number',
        properties: { label: 'Seats', slotProps: { htmlInput: { step: 'any' } } },
        rules: {
            required: 'Enter the number of seats',
            min: { value: 1, message: 'Request at least one seat' },
            validate: {
                whole: (value: number | null) => Number.isInteger(value) || 'Use a whole number',
            },
        },
    },
    {
        accessor: 'reviewer',
        type: 'autocomplete',
        properties: {
            label: 'Reviewer',
            options: reviewers,
            getOptionLabel: (reviewer: Reviewer) => reviewer.name,
        },
        rules: {
            required: 'Choose a reviewer',
            validate: (value: Reviewer | null) =>
                value?.internal === true || 'Choose an internal reviewer',
        },
    },
])

export function CustomValidationForm({ onSubmit, onInvalid }: FormCallbacks) {
    return <FormBuilder config={config} onSubmit={onSubmit} onInvalid={onInvalid} />
}
