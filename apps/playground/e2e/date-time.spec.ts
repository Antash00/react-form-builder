import { expect, test } from '@playwright/test'

test('validates native date and time strings and restores the saved schedule', async ({ page }) => {
    await page.goto('/date-time')
    const example = page.getByRole('region', { name: 'Date and time' })
    const form = example.locator('form')
    const submit = form.getByRole('button', { name: 'Submit' })
    const date = form.getByLabel('Arrival date')
    const time = form.getByLabel('Start time')
    const appointment = form.getByLabel('Appointment')

    await expect(page.locator('.code-panel pre code')).toContainText("type: 'dateTime'")
    await expect(date).toHaveAttribute('type', 'date')
    await expect(time).toHaveAttribute('type', 'time')
    await expect(appointment).toHaveAttribute('type', 'datetime-local')
    await expect(date).toHaveValue('2030-05-14')
    await expect(time).toHaveValue('09:30')
    await expect(appointment).toHaveValue('2030-05-14T14:00')

    await date.fill('')
    await time.fill('08:30')
    await appointment.fill('')
    await submit.click()
    await expect(form.getByText('Arrival date is required', { exact: true })).toBeVisible()
    await expect(form.getByText('Choose 09:00 or later', { exact: true })).toBeVisible()
    await expect(date).toBeFocused()
    for (const label of ['Arrival date', 'Start time', 'Appointment']) {
        await expect(form.locator('label').filter({ hasText: label })).toHaveAttribute(
            'data-shrink',
            'true',
        )
    }

    await date.fill('2030-05-15')
    await time.fill('10:30')
    await submit.click()
    const values = example.getByLabel('Submitted values')
    await expect(values).toBeVisible()
    expect(JSON.parse(await values.innerText())).toEqual({
        arrivalDate: '2030-05-15',
        startTime: '10:30',
        appointment: '',
    })

    await appointment.fill('2030-05-15T16:00')
    await submit.click()
    await expect(values).toContainText('2030-05-15T16:00')
    await form.getByRole('button', { name: 'Reset' }).click()
    await expect(date).toHaveValue('2030-05-14')
    await expect(time).toHaveValue('09:30')
    await expect(appointment).toHaveValue('2030-05-14T14:00')
    await submit.click()
    await expect(values).toContainText('2030-05-14T14:00')
    expect(JSON.parse(await values.innerText())).toEqual({
        arrivalDate: '2030-05-14',
        startTime: '09:30',
        appointment: '2030-05-14T14:00',
    })

    await example.getByRole('button', { name: 'result', exact: true }).click()
    expect(JSON.parse(await example.getByLabel('Field result').innerText())).toEqual({
        arrivalDate: { type: 'date', value: '2030-05-14' },
        startTime: { type: 'time', value: '09:30' },
        appointment: { type: 'dateTime', value: '2030-05-14T14:00' },
    })
})
