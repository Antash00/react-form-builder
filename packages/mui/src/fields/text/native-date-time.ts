export const nativeDateTimeInputTypes = {
    date: 'date',
    time: 'time',
    dateTime: 'datetime-local',
}

export function normalizeNativeDateTimeDefault(
    type: keyof typeof nativeDateTimeInputTypes,
    value: unknown,
): string {
    if (typeof value !== 'string' || value === '') return ''
    if (typeof document === 'undefined') return value

    // Use the browser's value sanitization to keep defaults in sync with the visible input.
    const input = document.createElement('input')
    input.type = nativeDateTimeInputTypes[type]
    input.value = value
    return input.value === '' ? '' : value
}
