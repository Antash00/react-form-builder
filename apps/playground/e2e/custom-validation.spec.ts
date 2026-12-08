import { expect, test } from '@playwright/test'

test('shows custom rules, reports validation errors and submits after corrections', async ({
    page,
}) => {
    await page.goto('/custom-validation')
    const example = page.getByRole('region', { name: 'Custom validation' })
    const form = example.locator('form')
    await expect(example.getByLabel('CustomValidationForm.tsx')).toContainText('validate:')

    const project = form.getByRole('textbox', { name: 'Project name' })
    const seats = form.getByRole('spinbutton', { name: 'Seats' })
    const reviewer = form.getByRole('combobox', { name: 'Reviewer' })
    const submit = form.getByRole('button', { name: 'Submit' })
    await project.fill('   ')
    await seats.fill('2.5')
    await reviewer.click()
    await page.getByRole('option', { name: 'Sam Rivera' }).click()
    await submit.click()

    await expect(form.getByText('Enter a name with visible characters')).toBeVisible()
    await expect(form.getByText('Use a whole number')).toBeVisible()
    await expect(form.getByText('Choose an internal reviewer')).toBeVisible()
    expect(JSON.parse(await example.getByLabel('Validation errors').innerText())).toEqual({
        project: { type: 'validate', message: 'Enter a name with visible characters' },
        seats: { type: 'whole', message: 'Use a whole number' },
        reviewer: { type: 'validate', message: 'Choose an internal reviewer' },
    })
    await expect(example.getByLabel('Submitted values')).toHaveCount(0)

    await project.fill('Studio')
    await seats.fill('3')
    await reviewer.fill('Alex')
    await page.getByRole('option', { name: 'Alex Morgan' }).click()
    await submit.click()
    await expect(example.getByLabel('Submitted values')).toBeVisible()
    expect(JSON.parse(await example.getByLabel('Submitted values').innerText())).toEqual({
        project: 'Studio',
        seats: 3,
        reviewer: { id: 1, name: 'Alex Morgan', internal: true },
    })
})
