import { defineConfig, FormBuilder } from '@antash00/form-builder-mui'
import type { FormCallbacks } from '../useFormOutput'

const config = defineConfig([
    {
        accessor: 'cover',
        type: 'file',
        properties: {
            label: 'Cover image',
            buttonLabel: 'Select image',
            accept: 'image/*',
            fullWidth: true,
        },
    },
    {
        accessor: 'attachments',
        type: 'file',
        properties: {
            label: 'Attachments',
            buttonLabel: 'Browse documents',
            multiple: true,
            accept: '.pdf,.docx',
            fullWidth: true,
        },
        rules: {
            required: 'Attach documents',
            validate: (files: File[]) => files.length <= 5 || 'Select up to five files',
        },
    },
])

export function FileInputForm({ onSubmit, onInvalid }: FormCallbacks) {
    return <FormBuilder config={config} onSubmit={onSubmit} onInvalid={onInvalid} />
}
