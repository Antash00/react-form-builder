import { useState } from 'react'

function fileMetadata(_key: string, value: unknown) {
    if (!(value instanceof File)) return value
    const { name, size, type, lastModified } = value
    return { name, size, type, lastModified }
}

export function useFormOutput() {
    const [output, setOutput] = useState<{
        values?: string
        result?: string
        errors?: string
    } | null>(null)
    return {
        output,
        clearOutput: () => setOutput(null),
        onSubmit(values: unknown, result: unknown) {
            setOutput({
                values: JSON.stringify(values, fileMetadata, 2),
                result: JSON.stringify(result, fileMetadata, 2),
            })
        },
        onInvalid(errors: unknown) {
            setOutput((previous) => ({
                ...previous,
                errors: JSON.stringify(
                    errors,
                    (key, value: unknown) => (key === 'ref' ? undefined : value),
                    2,
                ),
            }))
        },
    }
}

export type FormCallbacks = Pick<ReturnType<typeof useFormOutput>, 'onSubmit' | 'onInvalid'>
