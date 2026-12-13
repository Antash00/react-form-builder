import { defineConfig, FormBuilder } from '@antash00/form-builder-mui'
import type { FormCallbacks } from '../useFormOutput'

const config = defineConfig([
    {
        accessor: 'arrivalDate',
        type: 'date',
        properties: {
            label: 'Arrival date',
        },
        rules: { required: 'Arrival date is required' },
    },
    {
        accessor: 'startTime',
        type: 'time',
        properties: {
            label: 'Start time',
            helperText: 'Choose 09:00 or later.',
        },
        rules: {
            validate: (time: string) => time === '' || time >= '09:00' || 'Choose 09:00 or later',
        },
    },
    {
        accessor: 'appointment',
        type: 'dateTime',
        properties: {
            label: 'Appointment',
        },
    },
])

const defaultValues = {
    arrivalDate: '2030-05-14',
    startTime: '09:30',
    appointment: '2030-05-14T14:00',
}

export function DateTimeForm({ onSubmit, onInvalid }: FormCallbacks) {
    return (
        <FormBuilder
            config={config}
            defaultValues={defaultValues}
            onSubmit={onSubmit}
            onInvalid={onInvalid}
        />
    )
}
