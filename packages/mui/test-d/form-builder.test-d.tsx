import type { JSX } from 'react'
import type { DefaultValues, FieldErrors, RegisterOptions } from 'react-hook-form'
import { expectAssignable, expectNotAssignable, expectType } from 'tsd'
import {
    defineConfig,
    FormBuilder,
    type DateFieldConfig,
    type TimeFieldConfig,
    type DateTimeFieldConfig,
    type CheckboxFieldConfig,
    type CheckboxGroupFieldConfig,
    type RadioGroupFieldConfig,
    type InferFieldValue,
    type InferFormValues,
    type NumberFieldConfig,
    type FileFieldConfig,
    type SelectFieldConfig,
    type AutocompleteFieldConfig,
    type TextFieldConfig,
    type FieldGroup,
} from '../'

const config = defineConfig([
    {
        accessor: 'name',
        type: 'text',
        properties: {
            label: 'Name',
            variant: 'filled',
            slotProps: { input: { disableUnderline: true }, htmlInput: { maxLength: 60 } },
        },
    },
    { accessor: 'amount', type: 'text', properties: { label: 'Amount as text' } },
])

declare const values: InferFormValues<typeof config>
expectType<{ name: string; amount: string }>(values)
expectType<string>(values.name)
expectNotAssignable<keyof typeof values>('missing')

expectType<JSX.Element>(
    <FormBuilder
        config={config}
        defaultValues={{ name: 'Ada', amount: '' }}
        onSubmit={(submitted, result) => {
            expectType<string>(submitted.name)
            expectType<string>(submitted.amount)
            expectType<'text'>(result.name.type)
            expectType<string>(result.name.value)
            expectNotAssignable<keyof typeof submitted>('missing')
        }}
        onInvalid={(errors) => {
            expectType<FieldErrors<InferFormValues<typeof config>>>(errors)
            expectNotAssignable<keyof typeof errors>('missing')
        }}
    />,
)

expectNotAssignable<DefaultValues<InferFormValues<typeof config>>>({ name: 42 })

const dateTimeConfig = defineConfig([
    { accessor: 'date', type: 'date' },
    { accessor: 'time', type: 'time', properties: { slotProps: { htmlInput: { step: 60 } } } },
    { accessor: 'appointment', type: 'dateTime' },
])
expectAssignable<DateFieldConfig<'date'>>(dateTimeConfig[0])
expectAssignable<TimeFieldConfig<'time'>>(dateTimeConfig[1])
expectAssignable<DateTimeFieldConfig<'appointment'>>(dateTimeConfig[2])
declare const nativeDateTimeValue: InferFieldValue<(typeof dateTimeConfig)[number]>
expectType<string>(nativeDateTimeValue)
type DateTimeValues = InferFormValues<typeof dateTimeConfig>
declare const dateTimeValues: DateTimeValues
expectType<{ date: string; time: string; appointment: string }>(dateTimeValues)
expectNotAssignable<Partial<DateTimeValues>>({ date: new Date() })
expectNotAssignable<Partial<DateTimeValues>>({ time: null })
expectType<JSX.Element>(
    <FormBuilder
        config={dateTimeConfig}
        defaultValues={{ date: '2030-05-14', time: '09:30', appointment: '2030-05-14T14:00' }}
        onSubmit={(submitted, result) => {
            expectType<DateTimeValues>(submitted)
            expectType<{
                date: { type: 'date'; value: string }
                time: { type: 'time'; value: string }
                appointment: { type: 'dateTime'; value: string }
            }>(result)
        }}
    />,
)

type DateProperties = NonNullable<DateFieldConfig['properties']>
expectNotAssignable<DateProperties>({ type: 'date' })
expectNotAssignable<DateProperties>({ multiline: true })
expectNotAssignable<DateProperties>({ rows: 2 })
expectNotAssignable<DateProperties>({ minRows: 2 })
expectNotAssignable<DateProperties>({ maxRows: 2 })
expectNotAssignable<DateProperties>({ slotProps: { htmlInput: { type: 'text' } } })
expectNotAssignable<DateProperties>({ slotProps: { htmlInput: () => ({ rows: 2 }) } })
expectNotAssignable<DateProperties>({ slotProps: { input: { multiline: true } } })
expectNotAssignable<NonNullable<TextFieldConfig['properties']>>({ type: 'date' })
expectNotAssignable<NonNullable<TextFieldConfig['properties']>>({ type: 'time' })
expectNotAssignable<NonNullable<TextFieldConfig['properties']>>({ type: 'datetime-local' })
// @ts-expect-error The dateTime field always renders a native datetime-local input.
defineConfig([{ accessor: 'when', type: 'dateTime', properties: { type: 'text' } }])

expectType<JSX.Element>(
    <FormBuilder
        config={config}
        groups={[{ fields: ['name', 'amount'], columns: { xs: 1, md: 2 }, gap: 2 }]}
        onSubmit={(submitted) => expectType<string>(submitted.name)}
    />,
)
expectNotAssignable<FieldGroup<'name' | 'amount'>>({ fields: ['missing'], columns: 2 })
expectNotAssignable<FieldGroup<'name' | 'amount'>>({ fields: ['name'], columns: 'two' })
expectType<JSX.Element>(
    <FormBuilder
        config={config}
        // @ts-expect-error group fields must exist in config
        groups={[{ fields: ['missing'], columns: 2 }]}
        onSubmit={() => {}}
    />,
)

const numberConfig = defineConfig([
    {
        accessor: 'budget',
        type: 'number',
        properties: {
            label: 'Budget',
            variant: 'filled',
            slotProps: { htmlInput: { step: '0.01' } },
        },
        rules: { required: 'Enter a budget', min: 0, max: 100 },
    },
])
declare const numberValues: InferFormValues<typeof numberConfig>
expectType<number | null>(numberValues.budget)
expectNotAssignable<DefaultValues<InferFormValues<typeof numberConfig>>>({ budget: '42' })
expectType<JSX.Element>(
    <FormBuilder
        config={numberConfig}
        defaultValues={{ budget: 0 }}
        onSubmit={(submitted, result) => {
            expectType<number | null>(submitted.budget)
            expectType<'number'>(result.budget.type)
            expectType<number | null>(result.budget.value)
        }}
    />,
)
type NumberProperties = NonNullable<NumberFieldConfig['properties']>
expectNotAssignable<NumberProperties>({ type: 'text' })
expectNotAssignable<NumberProperties>({ multiline: true })
expectNotAssignable<NumberProperties>({ value: 5 })
expectNotAssignable<NumberProperties>({ onChange: () => {} })
expectNotAssignable<NumberFieldConfig>({
    accessor: 'budget',
    type: 'number',
    rules: { pattern: /[0-9]/ },
})

const checkboxConfig = defineConfig([
    { accessor: 'name', type: 'text' },
    { accessor: 'active', type: 'checkbox' },
])
declare const checkboxValues: InferFormValues<typeof checkboxConfig>
expectType<string>(checkboxValues.name)
expectType<boolean>(checkboxValues.active)
expectNotAssignable<DefaultValues<InferFormValues<typeof checkboxConfig>>>({ active: 'yes' })
expectType<JSX.Element>(
    <FormBuilder
        config={checkboxConfig}
        defaultValues={{ name: '', active: true }}
        onSubmit={(submitted) => {
            expectType<string>(submitted.name)
            expectType<boolean>(submitted.active)
        }}
    />,
)

type CheckboxProperties = NonNullable<CheckboxFieldConfig['properties']>
const supportedCheckboxProperties = {
    color: 'secondary' as const,
    disabled: true,
    label: 'Active',
    helperText: 'Turn on when available',
    slotProps: { input: { 'aria-label': 'Active', 'data-test-field': 'active' } },
}
expectAssignable<CheckboxProperties>(supportedCheckboxProperties)
expectAssignable<CheckboxProperties>({
    slotProps: { input: (state) => ({ 'aria-label': state.disabled ? 'Disabled' : 'Active' }) },
})
expectNotAssignable<CheckboxProperties>({ checked: true })
expectNotAssignable<CheckboxProperties>({ defaultChecked: true })
expectNotAssignable<CheckboxProperties>({ value: 'yes' })
expectNotAssignable<CheckboxProperties>({ defaultValue: 'yes' })
expectNotAssignable<CheckboxProperties>({ onChange: () => {} })
expectNotAssignable<CheckboxProperties>({ required: true })
expectNotAssignable<CheckboxProperties>({ id: 'owned-by-config' })
expectNotAssignable<CheckboxProperties>({ className: 'owned-by-config' })
expectNotAssignable<CheckboxProperties>({ slotProps: { input: { checked: true } } })
expectNotAssignable<CheckboxProperties>({ slotProps: { input: { defaultValue: 'yes' } } })
expectNotAssignable<CheckboxProperties>({ slotProps: { input: { onChange: () => {} } } })
expectNotAssignable<CheckboxProperties>({ slotProps: { input: { 'aria-invalid': true } } })
expectNotAssignable<CheckboxProperties>({ slotProps: { input: { ref: () => {} } } })
expectNotAssignable<CheckboxProperties>({ slotProps: { root: {} } })
expectNotAssignable<CheckboxFieldConfig>({
    accessor: 'active',
    type: 'checkbox',
    rules: { pattern: { value: /yes/, message: 'Invalid' } },
})

type Role = { id: number; name: string }
type Permission = { code: string }
const roles: Role[] = [
    { id: 1, name: 'Editor' },
    { id: 2, name: 'Reviewer' },
]
const permissions: Permission[] = [{ code: 'read' }]
const groupConfig = defineConfig([
    { accessor: 'name', type: 'text' },
    {
        accessor: 'roles',
        type: 'checkboxGroup',
        properties: {
            label: 'Roles',
            items: roles,
            row: true,
            getItemLabel: (item: Role) => {
                expectType<Role>(item)
                return item.name
            },
            getItemKey: (item: Role) => item.id,
        },
        rules: { required: 'Choose a role' },
    },
    {
        accessor: 'permissions',
        type: 'checkboxGroup',
        properties: {
            label: 'Permissions',
            items: permissions,
            getItemLabel: (item: Permission) => item.code,
            getItemKey: (item: Permission) => item.code,
        },
    },
])
declare const groupValues: InferFormValues<typeof groupConfig>
expectType<Role[]>(groupValues.roles)
expectType<Permission[]>(groupValues.permissions)
expectNotAssignable<keyof typeof groupValues>('missing')
expectNotAssignable<DefaultValues<InferFormValues<typeof groupConfig>>>({ roles: [false] })
expectType<JSX.Element>(
    <FormBuilder
        config={groupConfig}
        defaultValues={{ name: '', roles: [{ id: 1, name: 'Editor' }], permissions: [] }}
        onSubmit={(submitted, result) => {
            expectType<Role[]>(submitted.roles)
            expectType<Permission[]>(submitted.permissions)
            expectType<string>(submitted.name)
            expectType<Role[]>(result.roles.value)
        }}
    />,
)
expectNotAssignable<CheckboxGroupFieldConfig<Role>>({
    accessor: 'roles',
    type: 'checkboxGroup',
    properties: {
        label: 'Roles',
        items: roles,
        getItemLabel: (item: Role) => item.name,
        getItemKey: (item: Role) => item.id,
    },
    rules: { pattern: /yes/ },
})
expectNotAssignable<CheckboxGroupFieldConfig<Role>>({
    accessor: 'roles',
    type: 'checkboxGroup',
    properties: {
        label: 'Roles',
        items: roles,
        getItemLabel: (item: Role & { extra: string }) => item.extra,
        getItemKey: (item: Role) => item.id,
    },
})
const invalidGroupProperties = {
    label: 'Roles',
    items: roles,
    getItemLabel: (item: Role) => item.name,
    getItemKey: (item: Role) => item.id,
    children: 'Outside FormBuilder',
}
expectNotAssignable<CheckboxGroupFieldConfig<Role>['properties']>(invalidGroupProperties)
defineConfig([
    {
        accessor: 'roles',
        type: 'checkboxGroup',
        properties: {
            label: 'Roles',
            items: roles,
            // @ts-expect-error callback item cannot require properties absent from items
            getItemLabel: (item: Role & { extra: string }) => item.extra,
            getItemKey: (item: Role) => item.id,
        },
    },
])

type Properties = NonNullable<TextFieldConfig['properties']>

const radioConfig = defineConfig([
    {
        accessor: 'primaryRole',
        type: 'radioGroup',
        properties: {
            label: 'Primary role',
            row: true,
            items: roles,
            getItemLabel: (item: Role) => item.name,
            getItemKey: (item: Role) => item.id,
        },
        rules: { required: 'Choose a role' },
    },
])
declare const radioValues: InferFormValues<typeof radioConfig>
expectType<Role | null>(radioValues.primaryRole)
expectNotAssignable<DefaultValues<InferFormValues<typeof radioConfig>>>({
    primaryRole: { code: 'read' },
})
expectType<JSX.Element>(
    <FormBuilder
        config={radioConfig}
        defaultValues={{ primaryRole: roles[0] }}
        onSubmit={(submitted, result) => {
            expectType<Role | null>(submitted.primaryRole)
            expectType<'radioGroup'>(result.primaryRole.type)
            expectType<Role | null>(result.primaryRole.value)
        }}
    />,
)
expectNotAssignable<RadioGroupFieldConfig<Role>>({
    accessor: 'primaryRole',
    type: 'radioGroup',
    properties: {
        label: 'Primary role',
        items: roles,
        getItemLabel: (item: Role & { extra: string }) => item.extra,
        getItemKey: (item: Role) => item.id,
    },
})
expectNotAssignable<RadioGroupFieldConfig<Role>['properties']>({
    label: 'Primary role',
    items: roles,
    getItemLabel: (item: Role) => item.name,
    getItemKey: (item: Role) => item.id,
    value: '1',
})
const invalidRadioProperties = {
    label: 'Primary role',
    items: roles,
    getItemLabel: (item: Role) => item.name,
    getItemKey: (item: Role) => item.id,
    value: '1',
}
expectNotAssignable<RadioGroupFieldConfig<Role>['properties']>(invalidRadioProperties)
defineConfig([
    {
        accessor: 'primaryRole',
        type: 'radioGroup',
        properties: {
            label: 'Primary role',
            items: roles,
            // @ts-expect-error callback item cannot require properties absent from items
            getItemLabel: (item: Role & { extra: string }) => item.extra,
            getItemKey: (item: Role) => item.id,
        },
    },
])

expectNotAssignable<Properties>({ value: 'outside RHF' })
expectNotAssignable<Properties>({ required: true })
expectNotAssignable<Properties>({ inputRef: () => {} })
expectNotAssignable<Properties>({ id: 'owned-by-config' })
expectNotAssignable<Properties>({ className: 'owned-by-config' })
expectNotAssignable<Properties>({ select: true })
expectNotAssignable<TextFieldConfig>({
    accessor: 'role',
    type: 'text',
    properties: { select: true },
})
expectNotAssignable<Properties>({ type: 'file' })
expectNotAssignable<Properties>({ type: 'checkbox' })
expectNotAssignable<Properties>({ type: 'number' })
expectNotAssignable<TextFieldConfig>({
    accessor: 'amount',
    type: 'text',
    properties: { type: 'number' },
})
defineConfig([
    {
        accessor: 'amount',
        type: 'text',
        // @ts-expect-error numeric input belongs to the number field
        properties: { type: 'number' },
    },
])
const invalidOutlined = {
    variant: 'outlined' as const,
    slotProps: { input: { disableUnderline: true } },
}
expectNotAssignable<Properties>(invalidOutlined)
expectNotAssignable<Properties>({ slotProps: { htmlInput: { onChange: () => {} } } })
expectNotAssignable<Properties>({ slotProps: { htmlInput: { value: 'outside RHF' } } })
expectNotAssignable<Properties>({ slotProps: { htmlInput: { maxLength: 'ten' } } })
expectNotAssignable<Properties>({ slotProps: { htmlInput: { inventedProperty: true } } })
expectNotAssignable<Properties>({ slotProps: { input: { value: 'outside RHF' } } })
expectNotAssignable<Properties>({ slotProps: { input: { inputProps: { value: 'outside RHF' } } } })
expectNotAssignable<Properties>({ slotProps: { inputLabel: { htmlFor: 'another-input' } } })
expectNotAssignable<Properties>({ slotProps: { root: { required: false } } })
expectNotAssignable<Properties>({ slotProps: { select: {} } })

const invalidSelect = { select: true }
expectNotAssignable<Properties>(invalidSelect)

const selectConfig = defineConfig([
    {
        accessor: 'primaryRole',
        type: 'select',
        properties: {
            label: 'Primary role',
            items: roles,
            getItemLabel: (item: Role) => item.name,
            getItemKey: (item: Role) => item.id,
        },
    },
])
declare const selectValues: InferFormValues<typeof selectConfig>
expectType<Role | null>(selectValues.primaryRole)
expectNotAssignable<DefaultValues<InferFormValues<typeof selectConfig>>>({
    primaryRole: { code: 'read' },
})
expectType<JSX.Element>(
    <FormBuilder
        config={selectConfig}
        defaultValues={{ primaryRole: roles[0] }}
        onSubmit={(submitted, result) => {
            expectType<Role | null>(submitted.primaryRole)
            expectType<'select'>(result.primaryRole.type)
            expectType<Role | null>(result.primaryRole.value)
        }}
    />,
)
expectNotAssignable<SelectFieldConfig<Role>>({
    accessor: 'primaryRole',
    type: 'select',
    properties: {
        label: 'Primary role',
        items: roles,
        getItemLabel: (item: Role & { extra: string }) => item.extra,
        getItemKey: (item: Role) => item.id,
    },
})
type SelectProperties = SelectFieldConfig<Role>['properties']
expectAssignable<SelectProperties>({
    variant: 'filled',
    disableUnderline: true,
    label: 'Primary role',
    items: roles,
    getItemLabel: (item: Role) => item.name,
    getItemKey: (item: Role) => item.id,
})
expectNotAssignable<SelectProperties>({
    variant: 'outlined',
    disableUnderline: true,
    label: 'Primary role',
    items: roles,
    getItemLabel: (item: Role) => item.name,
    getItemKey: (item: Role) => item.id,
})
expectNotAssignable<SelectProperties>({
    label: 'Primary role',
    items: roles,
    getItemLabel: (item: Role) => item.name,
    getItemKey: (item: Role) => item.id,
    value: 'outside RHF',
})
expectNotAssignable<SelectProperties>({
    label: 'Primary role',
    items: roles,
    getItemLabel: (item: Role) => item.name,
    getItemKey: (item: Role) => item.id,
    native: true,
})
expectNotAssignable<SelectProperties>({
    label: 'Primary role',
    items: roles,
    getItemLabel: (item: Role) => item.name,
    getItemKey: (item: Role) => item.id,
    slotProps: { input: { value: 'outside RHF' } },
})
defineConfig([
    {
        accessor: 'primaryRole',
        type: 'select',
        properties: {
            label: 'Primary role',
            items: roles,
            // @ts-expect-error callback item must match the items
            getItemLabel: (item: Role & { extra: string }) => item.extra,
            getItemKey: (item: Role) => item.id,
        },
    },
])

const multiSelectConfig = defineConfig([
    {
        accessor: 'additionalRoles',
        type: 'select',
        properties: {
            label: 'Additional roles',
            multiple: true,
            items: roles,
            getItemLabel: (item: Role) => item.name,
            getItemKey: (item: Role) => item.id,
        },
    },
])

const autocompleteConfig = defineConfig([
    {
        accessor: 'roleSearch',
        type: 'autocomplete',
        properties: {
            label: 'Role search',
            options: roles,
            getOptionLabel: (role: Role) => role.name,
            getOptionKey: (role: Role) => role.id,
            groupBy: (role: Role) => role.name[0],
        },
    },
    {
        accessor: 'roleSearches',
        type: 'autocomplete',
        properties: {
            label: 'Role searches',
            multiple: true,
            options: roles,
            getOptionLabel: (role: Role) => role.name,
        },
    },
])
declare const autocompleteValues: InferFormValues<typeof autocompleteConfig>
expectType<Role | null>(autocompleteValues.roleSearch)
expectType<Role[]>(autocompleteValues.roleSearches)
expectNotAssignable<DefaultValues<InferFormValues<typeof autocompleteConfig>>>({
    roleSearches: roles[0],
})
expectType<JSX.Element>(
    <FormBuilder
        config={autocompleteConfig}
        defaultValues={{ roleSearch: roles[0], roleSearches: [roles[1]] }}
        onSubmit={(submitted, result) => {
            expectType<Role | null>(submitted.roleSearch)
            expectType<Role[]>(submitted.roleSearches)
            expectType<'autocomplete'>(result.roleSearch.type)
        }}
    />,
)
expectNotAssignable<AutocompleteFieldConfig<Role>>({
    accessor: 'roleSearch',
    type: 'autocomplete',
    properties: {
        label: 'Role search',
        options: roles,
        getOptionLabel: (role: Role) => role.name,
        value: roles[0],
    },
})
defineConfig([
    {
        accessor: 'roleSearch',
        type: 'autocomplete',
        properties: {
            label: 'Role search',
            options: roles,
            // @ts-expect-error callback must accept the option item type
            getOptionLabel: (role: Role & { extra: string }) => role.extra,
        },
    },
])
declare const multiSelectValues: InferFormValues<typeof multiSelectConfig>
expectType<Role[]>(multiSelectValues.additionalRoles)

const annotatedMultiSelect: SelectFieldConfig<Role, 'roles'> = {
    accessor: 'roles',
    type: 'select',
    properties: {
        label: 'Roles',
        multiple: true,
        items: roles,
        getItemLabel: (item) => item.name,
        getItemKey: (item) => item.id,
    },
}
const annotatedSelectConfig = defineConfig([annotatedMultiSelect])
expectAssignable<readonly SelectFieldConfig<Role, 'roles'>[]>(annotatedSelectConfig)
declare const annotatedSelectValues: InferFormValues<typeof annotatedSelectConfig>
expectType<Role[]>(annotatedSelectValues.roles)

const annotatedAutocomplete: AutocompleteFieldConfig<Role, 'role'> = {
    accessor: 'role',
    type: 'autocomplete',
    properties: {
        label: 'Role',
        options: roles,
        getOptionLabel: (option) => option.name,
        groupBy: (option) => option.name[0],
    },
}
const annotatedAutocompleteConfig = defineConfig([annotatedAutocomplete])
expectAssignable<readonly AutocompleteFieldConfig<Role, 'role'>[]>(annotatedAutocompleteConfig)
declare const annotatedAutocompleteValues: InferFormValues<typeof annotatedAutocompleteConfig>
expectType<Role | null>(annotatedAutocompleteValues.role)
expectType<JSX.Element>(
    <FormBuilder
        config={[annotatedAutocomplete]}
        onSubmit={(submitted) => expectType<Role | null>(submitted.role)}
    />,
)
const directConfigWithUnknownAutocompleteProp = [
    {
        accessor: 'role',
        type: 'autocomplete',
        properties: {
            label: 'Role',
            options: roles,
            getOptionLabel: (role: Role) => role.name,
            // @ts-expect-error autocomplete properties must be supported by MUI
            inventedProperty: true,
        },
    },
] satisfies Parameters<typeof FormBuilder>[0]['config']
expectType<boolean>(directConfigWithUnknownAutocompleteProp[0].properties.inventedProperty)

const annotatedMultiAutocomplete: AutocompleteFieldConfig<Role, 'roles'> = {
    accessor: 'roles',
    type: 'autocomplete',
    properties: {
        label: 'Roles',
        multiple: true,
        options: roles,
        getOptionLabel: (option) => option.name,
    },
}
const annotatedMultiAutocompleteConfig = defineConfig([annotatedMultiAutocomplete])
expectAssignable<readonly AutocompleteFieldConfig<Role, 'roles'>[]>(
    annotatedMultiAutocompleteConfig,
)
declare const annotatedMultiAutocompleteValues: InferFormValues<
    typeof annotatedMultiAutocompleteConfig
>
expectType<Role[]>(annotatedMultiAutocompleteValues.roles)

defineConfig([
    {
        accessor: 'invalidAutocomplete',
        type: 'autocomplete',
        properties: {
            label: 'Invalid',
            options: roles,
            getOptionLabel: (option: Role) => option.name,
            // @ts-expect-error properties must still be supported by MUI
            inventedProperty: true,
        },
    },
])
expectNotAssignable<DefaultValues<InferFormValues<typeof multiSelectConfig>>>({
    additionalRoles: roles[0],
})
expectType<JSX.Element>(
    <FormBuilder
        config={multiSelectConfig}
        defaultValues={{ additionalRoles: [roles[0]] }}
        submitButtonProps={{ children: 'Save', color: 'success', size: 'small' }}
        resetButtonProps={false}
        onSubmit={(submitted, result) => {
            expectType<Role[]>(submitted.additionalRoles)
            expectType<Role[]>(result.additionalRoles.value)
        }}
    />,
)

expectType<JSX.Element>(
    <FormBuilder
        config={multiSelectConfig}
        onSubmit={() => {}}
        resetButtonProps={{
            children: 'Clear',
            variant: 'text',
            onClick: (event) => event.preventDefault(),
        }}
    />,
)

expectType<JSX.Element>(
    <FormBuilder
        config={multiSelectConfig}
        onSubmit={() => {}}
        // @ts-expect-error FormBuilder owns the submit button type
        submitButtonProps={{ type: 'button' }}
    />,
)

expectType<JSX.Element>(
    <FormBuilder
        config={multiSelectConfig}
        onSubmit={() => {}}
        // @ts-expect-error FormBuilder owns the reset button type
        resetButtonProps={{ type: 'submit' }}
    />,
)

const incompleteDefaults = { roles: [roles[0]] }
expectAssignable<Partial<InferFormValues<typeof groupConfig>>>(incompleteDefaults)
expectType<JSX.Element>(
    <FormBuilder
        config={groupConfig}
        defaultValues={incompleteDefaults}
        onSubmit={(submitted) => {
            expectType<string>(submitted.name)
            expectType<Role[]>(submitted.roles)
            expectType<Permission[]>(submitted.permissions)
        }}
    />,
)

const incompleteRoleDefaults = { roles: [{ id: 1 }] }
expectNotAssignable<Partial<InferFormValues<typeof groupConfig>>>(incompleteRoleDefaults)
expectType<JSX.Element>(
    // @ts-expect-error domain objects in defaultValues must include required properties
    <FormBuilder config={groupConfig} defaultValues={incompleteRoleDefaults} onSubmit={() => {}} />,
)

for (const buttonProps of [{ href: '/next' }, { component: 'span' }, { form: 'external' }]) {
    expectType<JSX.Element>(
        <FormBuilder
            config={multiSelectConfig}
            onSubmit={() => {}}
            // @ts-expect-error action buttons must remain in the FormBuilder form
            submitButtonProps={buttonProps}
        />,
    )
    expectType<JSX.Element>(
        <FormBuilder
            config={multiSelectConfig}
            onSubmit={() => {}}
            // @ts-expect-error reset button must remain in the FormBuilder form
            resetButtonProps={buttonProps}
        />,
    )
}

type RhfValidate = RegisterOptions['validate']
declare const validators: [
    NonNullable<TextFieldConfig['rules']>['validate'],
    NonNullable<NumberFieldConfig['rules']>['validate'],
    NonNullable<CheckboxFieldConfig['rules']>['validate'],
    NonNullable<CheckboxGroupFieldConfig<Role>['rules']>['validate'],
    NonNullable<RadioGroupFieldConfig<Role>['rules']>['validate'],
    NonNullable<SelectFieldConfig<Role>['rules']>['validate'],
    NonNullable<AutocompleteFieldConfig<Role>['rules']>['validate'],
]
expectType<
    [RhfValidate, RhfValidate, RhfValidate, RhfValidate, RhfValidate, RhfValidate, RhfValidate]
>(validators)

const fileConfig = defineConfig([
    { accessor: 'single', type: 'file' },
    {
        accessor: 'explicitSingle',
        type: 'file',
        properties: {
            multiple: false,
            variant: 'standard',
            slotProps: { input: { disableUnderline: true } },
        },
    },
    {
        accessor: 'multiple',
        type: 'file',
        properties: {
            label: 'Documents',
            buttonLabel: 'Browse documents',
            variant: 'filled',
            fullWidth: true,
            multiple: true,
            accept: '.pdf,.docx',
            slotProps: {
                input: { disableUnderline: true },
                htmlInput: (state) => ({ 'data-variant': state.variant }),
                inputLabel: { sx: { fontWeight: 600 } },
            },
        },
        rules: { required: true, validate: (files: File[]) => files.length <= 5 },
    },
])
expectType<JSX.Element>(
    <FormBuilder
        config={fileConfig}
        onSubmit={(values, result) => {
            expectType<File | null>(values.single)
            expectType<File | null>(values.explicitSingle)
            expectType<File[]>(values.multiple)
            expectType<File[]>(result.multiple.value)
        }}
    />,
)
expectNotAssignable<FileFieldConfig['properties']>({ multiline: true })
expectNotAssignable<FileFieldConfig['properties']>({ rows: 3 })
expectNotAssignable<FileFieldConfig['properties']>({ type: 'text' })
expectNotAssignable<FileFieldConfig['properties']>({ value: '' })
expectNotAssignable<FileFieldConfig['properties']>({ defaultValue: '' })
expectNotAssignable<FileFieldConfig['properties']>({
    variant: 'outlined',
    slotProps: { input: { disableUnderline: true } },
})
expectNotAssignable<FileFieldConfig['properties']>({
    slotProps: { htmlInput: { multiple: true } },
})
expectNotAssignable<FileFieldConfig['properties']>({
    multiple: true,
    slotProps: { htmlInput: () => ({ multiple: false, 'data-test': 'files' }) },
})
expectNotAssignable<FileFieldConfig['properties']>({
    slotProps: { input: { inputProps: { multiple: true } } },
})
expectNotAssignable<FileFieldConfig['properties']>({
    slotProps: { htmlInput: { accept: '.pdf' } },
})

const customValidation = defineConfig([
    {
        accessor: 'quantity',
        type: 'number',
        rules: { validate: (value: number | null) => value === null || Number.isInteger(value) },
    },
])
expectType<JSX.Element>(
    <FormBuilder
        config={customValidation}
        onSubmit={(values) => expectType<number | null>(values.quantity)}
    />,
)

expectType<JSX.Element>(
    <FormBuilder
        config={[
            {
                accessor: 'role',
                type: 'autocomplete',
                properties: {
                    label: 'Role',
                    options: roles,
                    getOptionLabel: (option: Role) => option.name,
                },
                rules: { validate: { available: async (value: Role | null) => value !== null } },
            },
        ]}
        onSubmit={(values) => expectType<Role | null>(values.role)}
    />,
)
