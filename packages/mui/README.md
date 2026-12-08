# React Form Builder MUI

Most projects have many ordinary forms with the same field, validation, and
submission wiring. React Form Builder MUI speeds up building those forms: describe
the fields in a typed config, and the library connects React Hook Form to Material
UI, renders the inputs, shows validation errors, and infers submitted value types.

The current package version is `0.2.0`. The API may change before `1.0`.

[Live Playground](https://antash00.github.io/react-form-builder/) shows the working examples.

## Installation

Install the package with its peer dependencies:

```bash
pnpm add @antash00/form-builder-mui @mui/material @emotion/react @emotion/styled react-hook-form
```

React and React DOM must also be present in the consuming application.

With React 18, install `react-is` at the **exact same version** as `react` and
override transitive `react-is` dependencies to that version, as required by
[MUI's React 18 installation guidance](https://mui.com/material-ui/getting-started/installation/#react-18-and-below).
For example, with React 18.3.1, install `react-is@18.3.1` and set your package
manager's override or resolution for `react-is` to `18.3.1` in the consuming
application. The same applies to React 18.2.0 with `react-is@18.2.0`.

## Current capabilities

- `FormBuilder` creates a standalone React Hook Form form from a field config.
  `defineConfig(...)` is optional and improves inference and config checking.
- Field `properties` stay close to MUI props; the library controls form-owned
  props such as value, change and blur handlers.
- `rules` connect supported React Hook Form validation to MUI error and required
  states.
- `onInvalid` receives typed React Hook Form errors when submission fails validation.
- `defaultValues` initialize forms for editing existing data. You may omit fields,
  but each supplied value must match its complete field type. Unavailable select
  and group choices are discarded before validation.
- Replace Select and Autocomplete option lists in `config` while the form is
  mounted. `defaultValues` are read at mount. Remount `FormBuilder` for a
  different record or field schema (for example, by changing its React `key`).
- Field accessors must be flat names without dots or brackets. The reserved key
  `prototype` and all own keys of `Object.prototype` are rejected.
- Submit is disabled while an asynchronous `onSubmit` is pending.
- Handle rejected promises inside an asynchronous `onSubmit`. FormBuilder
  releases its pending state but does not display or consume submission errors.
- `submitButtonProps` and `resetButtonProps` customize the MUI action buttons.
- Optional `groups` arrange selected fields with MUI Grid. Other fields follow in config order.
- Select, radio group, and checkbox group fields submit current item objects.
  `getItemKey` matches saved objects to current items. Autocomplete preserves
  its selected option objects, even when they are absent from `options` while
  options load asynchronously.
- The playground is a consumer of the package and contains working examples of
  every supported field type.

| Field type      | Component        | Submitted value                                     |
| --------------- | ---------------- | --------------------------------------------------- |
| `text`          | MUI TextField    | `string`                                            |
| `number`        | MUI TextField    | `number \| null` (`null` when empty)                |
| `file`          | MUI TextField    | `File \| null` or `File[]` with `multiple: true`    |
| `checkbox`      | MUI Checkbox     | `boolean`                                           |
| `checkboxGroup` | MUI checkboxes   | `TItem[]`                                           |
| `radioGroup`    | MUI RadioGroup   | `TItem \| null`                                     |
| `select`        | MUI Select       | `TItem \| null`, or `TItem[]` with `multiple: true` |
| `autocomplete`  | MUI Autocomplete | `TItem \| null`, or `TItem[]` with `multiple: true` |

## Example

```tsx
import { defineConfig, FormBuilder } from '@antash00/form-builder-mui'

type Role = { id: number; name: string }

const roles: Role[] = [
    { id: 1, name: 'Editor' },
    { id: 2, name: 'Reviewer' },
]

const config = defineConfig([
    {
        accessor: 'name',
        type: 'text',
        properties: { label: 'Name', fullWidth: true },
        rules: { required: 'Enter a name' },
    },
    {
        accessor: 'confirmed',
        type: 'checkbox',
        properties: { label: 'I confirm the details' },
    },
    {
        accessor: 'roles',
        type: 'checkboxGroup',
        properties: {
            label: 'Roles',
            items: roles,
            getItemLabel: (role: Role) => role.name,
            getItemKey: (role: Role) => role.id,
        },
    },
    {
        accessor: 'primaryRole',
        type: 'select',
        properties: {
            label: 'Primary role',
            emptyLabel: 'No primary role',
            items: roles,
            getItemLabel: (role: Role) => role.name,
            getItemKey: (role: Role) => role.id,
        },
    },
    {
        accessor: 'additionalRoles',
        type: 'select',
        properties: {
            label: 'Additional roles',
            multiple: true,
            items: roles,
            getItemLabel: (role: Role) => role.name,
            getItemKey: (role: Role) => role.id,
        },
    },
    {
        accessor: 'approvalRole',
        type: 'radioGroup',
        properties: {
            label: 'Approval role',
            row: true,
            items: roles,
            getItemLabel: (role: Role) => role.name,
            getItemKey: (role: Role) => role.id,
        },
    },
    {
        accessor: 'searchRole',
        type: 'autocomplete',
        properties: {
            label: 'Search for a role',
            options: roles,
            getOptionLabel: (role: Role) => role.name,
            isOptionEqualToValue: (option: Role, value: Role) => option.id === value.id,
        },
    },
])

export function UserForm() {
    return (
        <FormBuilder
            config={config}
            defaultValues={{ primaryRole: roles[0], additionalRoles: [roles[1]] }}
            onSubmit={(values) => {
                console.log(values.name, values.confirmed)
                console.log(values.roles.map((role) => role.name))
                console.log(values.primaryRole?.name)
                console.log(values.additionalRoles.map((role) => role.name))
                console.log(values.approvalRole?.name, values.searchRole?.name)
            }}
        />
    )
}
```

The submit callback infers `name` as `string`, `confirmed` as `boolean`, `roles`
and `additionalRoles` as `Role[]`, and `primaryRole`, `approvalRole`, and
`searchRole` as `Role | null`. Select and radio defaults may be different object
instances from `items` when their keys match. For autocomplete, pass
`isOptionEqualToValue` when saved values may be different instances from
`options`. A selected autocomplete value may temporarily be absent from `options`
while choices load asynchronously; FormBuilder keeps that value. `emptyLabel`
adds a clear option to a single select. The optional
second submit argument contains each field's type and value.
Pass `onInvalid={(errors) => { ... }}` to handle validation errors; its field
names are inferred from `config`.

The action buttons default to **Submit** and **Reset**. Pass MUI button props to
change their labels through `children` or customize their appearance. The builder
controls each button's `type`, HTML element, and form membership; `type`, `href`,
`component`, and `form` cannot be overridden. Submit stays disabled during an
asynchronous submit.
Set `resetButtonProps={false}` to hide Reset:

```tsx
<FormBuilder
    config={config}
    onSubmit={handleSubmit}
    submitButtonProps={{ children: 'Save', color: 'success' }}
    resetButtonProps={false}
/>
```

For a responsive layout, pass groups of field accessors to `FormBuilder`:

```tsx
groups={[
    { fields: ['firstName', 'lastName'], columns: { xs: 1, md: 2 }, gap: 2 },
    { fields: ['email', 'phone'], columns: { xs: 1, md: 2 }, gap: 3 },
]}
```

Each group is a MUI Grid container; `columns` and `gap` use the Grid's column and
spacing props. A field can occur in only one group. Fields omitted from groups are
rendered after the groups in their config order.

The current package provides the standalone `FormBuilder`. Complex forms can use
React Hook Form and JSX directly. Rendering configured fields inside an existing
form context is planned for a later API.

## Custom validation

Use `rules.validate` for checks beyond the field's standard rules. React Hook
Form accepts a function or an object of named functions. Return `true` to pass
or a string to show an error. An async validator can resolve to either value.

```tsx
const config = defineConfig([
    {
        accessor: 'quantity',
        type: 'number',
        properties: { label: 'Quantity' },
        rules: {
            required: 'Enter a quantity',
            min: { value: 1, message: 'Enter at least one' },
            validate: {
                whole: (value: number | null) => Number.isInteger(value) || 'Use a whole number',
            },
        },
    },
])
```

`rules.validate` uses React Hook Form's standard
`RegisterOptions['validate']` contract, including its default `any` field value.
React Hook Form passes the current form values as the second argument. You can
annotate either argument and are responsible for matching the values supplied
at runtime.

A failed submission displays the field error and calls `onInvalid`. Submit
stays disabled while submission is in progress, including any asynchronous
validation run as part of that submission.

## File input

Use `type: 'file'` with MUI TextField properties such as `label`, `variant`, `helperText` and `fullWidth`. Set `multiple` and `accept` directly in `properties`.
The picker appears as a MUI button. Set `properties.buttonLabel` to customize its text. It defaults to “Choose file” or “Choose files” based on `multiple`.
Selected files appear below the button. Use the trash icon next to a file to remove it from the selection.

```tsx
{
    accessor: 'attachments',
    type: 'file',
    properties: { label: 'Attachments', multiple: true, accept: '.pdf,.docx' },
    rules: {
        required: 'Attach documents',
        validate: (files: File[]) => files.length <= 5 || 'Select up to five files',
    },
}
```

Single selection yields `File | null`. With `multiple: true`, the value is `File[]`, initially empty. The submit callback receives the original browser `File` objects. Reset clears the picker and the form value. Non-empty file entries in `defaultValues` are ignored because the browser cannot prefill the native picker.

`accept` is a picker hint. Use `rules.validate` for client-side file checks. The application handles uploads, server-side validation and any previously uploaded files.

## Async options

- **Create.** Mount with empty lists, then pass the response as Select
  `properties.items` or Autocomplete `properties.options`. Keep the same
  form key and field accessors so existing input stays in the form.
- **Edit.** Load the record and its options before mounting `FormBuilder`.
  Pass the saved values as `defaultValues` and the initial lists in `config`.
  Use `getItemKey` for Select and compare object options by ID with
  Autocomplete's `isOptionEqualToValue`.

The application supplies the option lists. The
[Playground example](https://github.com/Antash00/react-form-builder/blob/main/apps/playground/src/examples/AsyncOptionsForm.tsx)
simulates loading a team list. You can enter a project name while teams load
or open a saved project with its team selections once the list is ready.

## License

[MIT](LICENSE)
