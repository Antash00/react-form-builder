import { expect, test } from '@playwright/test'

test('selects files, displays metadata and allows the same files after Reset', async ({ page }) => {
    await page.goto('/file-input')
    const form = page.locator('form')
    const cover = form.getByLabel('Cover image')
    const attachments = form.getByLabel('Attachments')
    const selectImage = page.getByRole('button', { name: 'Select image' })
    const browseDocuments = page.getByRole('button', { name: 'Browse documents' })
    const submit = form.getByRole('button', { name: 'Submit' })
    const output = page.getByLabel('Submitted values')
    const image = { name: 'cover.png', mimeType: 'image/png', buffer: Buffer.from('cover') }
    const document = { name: 'report.pdf', mimeType: 'application/pdf', buffer: Buffer.from('pdf') }

    await expect(cover).toBeHidden()
    await expect(attachments).toBeHidden()
    const attachmentField = form.locator('.MuiTextField-root').filter({ has: browseDocuments })
    const attachmentNames = attachmentField.getByRole('status')
    const imageNames = form
        .locator('.MuiTextField-root')
        .filter({ has: selectImage })
        .getByRole('status')
    await expect(imageNames).toBeEmpty()
    await expect(attachmentNames).toBeEmpty()
    await expect(attachmentField.locator('.MuiInputLabel-root')).toHaveCSS('display', 'none')
    await expect(attachmentField.locator('.MuiOutlinedInput-notchedOutline')).toHaveCSS(
        'display',
        'none',
    )
    await submit.click()
    await expect(form.getByText('Attach documents')).toBeVisible()
    await expect(browseDocuments).toBeFocused()
    await expect(browseDocuments).toHaveAccessibleDescription('Attach documents')
    const [documentsPicker] = await Promise.all([
        page.waitForEvent('filechooser'),
        browseDocuments.click(),
    ])
    expect(documentsPicker.isMultiple()).toBe(true)
    const reports = Array.from({ length: 6 }, (_, index) => ({
        ...document,
        name: `report-${index}.pdf`,
    }))
    await documentsPicker.setFiles(reports)
    const rows = attachmentNames.locator(':scope > span > span')
    await expect(rows).toHaveText(reports.map(({ name }) => name))
    const buttonBottom = await browseDocuments.evaluate(
        (button) => button.getBoundingClientRect().bottom,
    )
    const rowTops = await rows.evaluateAll((elements) =>
        elements.map((element) => element.getBoundingClientRect().top),
    )
    expect(rowTops[0]).toBeGreaterThanOrEqual(buttonBottom)
    expect(rowTops[1]).toBeGreaterThan(rowTops[0])
    await submit.click()
    await expect(form.getByText('Select up to five files')).toBeVisible()
    await expect(output).toHaveCount(0)

    const [imagePicker] = await Promise.all([
        page.waitForEvent('filechooser'),
        selectImage.press('Enter'),
    ])
    expect(imagePicker.isMultiple()).toBe(false)
    await imagePicker.setFiles(image)
    await attachments.setInputFiles(document)
    await expect(imageNames.getByText('cover.png', { exact: true })).toBeVisible()
    await expect(attachmentNames.getByText('report.pdf', { exact: true })).toBeVisible()
    await submit.click()
    await expect(output).toContainText('report.pdf')
    expect(JSON.parse(await output.innerText())).toEqual({
        cover: { name: 'cover.png', size: 5, type: 'image/png', lastModified: expect.any(Number) },
        attachments: [
            {
                name: 'report.pdf',
                size: 3,
                type: 'application/pdf',
                lastModified: expect.any(Number),
            },
        ],
    })

    await form.getByRole('button', { name: 'Reset' }).click()
    await expect(cover).toHaveValue('')
    await expect(attachments).toHaveValue('')
    await expect(imageNames).toBeEmpty()
    await expect(attachmentNames).toBeEmpty()
    await submit.click()
    await expect(form.getByText('Attach documents')).toBeVisible()

    await attachments.setInputFiles(document)
    await expect(attachmentNames.getByText('report.pdf', { exact: true })).toBeVisible()
    await submit.click()
    await expect(output).toContainText('"cover": null')
    await expect(output).toContainText('report.pdf')
})

test('removes individual selections from the picker and submitted values', async ({ page }) => {
    await page.goto('/file-input')
    const form = page.locator('form')
    const cover = form.getByLabel('Cover image')
    const attachments = form.getByLabel('Attachments')
    const submit = form.getByRole('button', { name: 'Submit' })
    const output = page.getByLabel('Submitted values')
    const image = { name: 'cover.png', mimeType: 'image/png', buffer: Buffer.from('cover') }
    const report = { name: 'report.pdf', mimeType: 'application/pdf', buffer: Buffer.from('pdf') }
    const draft = { ...report, name: 'draft.pdf' }

    await cover.setInputFiles(image)
    await attachments.setInputFiles([report, draft])
    const removeDraft = form.getByRole('button', { name: 'Remove draft.pdf' })
    await expect(removeDraft.locator('svg')).toBeVisible()
    const removeRight = await removeDraft.evaluate((button) => button.getBoundingClientRect().right)
    const rowRight = await form
        .getByRole('status')
        .filter({ hasText: 'draft.pdf' })
        .evaluate((selection) => selection.getBoundingClientRect().right)
    expect(removeRight).toBeCloseTo(rowRight, 0)
    await form.getByRole('button', { name: 'Remove cover.png' }).click()
    await expect(form.getByRole('button', { name: 'Select image' })).toBeFocused()
    await expect(cover).toHaveValue('')
    await removeDraft.click()
    expect(
        await attachments.evaluate((input: HTMLInputElement) =>
            Array.from(input.files ?? [], ({ name }) => name),
        ),
    ).toEqual(['report.pdf'])
    await expect(form.getByRole('button', { name: 'Remove draft.pdf' })).toHaveCount(0)

    await submit.click()
    await expect(output).toContainText('report.pdf')
    expect(JSON.parse(await output.innerText())).toEqual({
        cover: null,
        attachments: [expect.objectContaining({ name: 'report.pdf' })],
    })

    await form.getByRole('button', { name: 'Remove report.pdf' }).click()
    await expect(attachments).toHaveValue('')
    await submit.click()
    await expect(form.getByText('Attach documents')).toBeVisible()
    await attachments.setInputFiles(report)
    await expect(form.getByRole('button', { name: 'Remove report.pdf' })).toBeVisible()
})

test('can remove a file when the native input lost its selection', async ({ page }) => {
    await page.goto('/file-input')
    const form = page.locator('form')
    const attachments = form.getByLabel('Attachments')
    const file = { name: 'report.pdf', mimeType: 'application/pdf', buffer: Buffer.from('pdf') }

    await attachments.setInputFiles([file, { ...file, name: 'draft.pdf' }])
    // Replacing the input can empty its FileList while RHF retains the selected files.
    await attachments.evaluate((input: HTMLInputElement) => {
        input.value = ''
    })
    await form.getByRole('button', { name: 'Remove draft.pdf' }).click()
    await expect(form.getByRole('button', { name: 'Remove draft.pdf' })).toHaveCount(0)
    expect(
        await attachments.evaluate((input: HTMLInputElement) =>
            Array.from(input.files ?? [], ({ name }) => name),
        ),
    ).toEqual(['report.pdf'])
})
