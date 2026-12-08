# React Form Builder MUI

Most projects have many ordinary forms with the same field, validation, and
submission wiring. React Form Builder MUI speeds up building those forms: describe
the fields in a typed config, and the library connects React Hook Form to Material
UI, renders the inputs, shows validation errors, and infers submitted value types.

The current package version is `0.3.0`. The API may change before `1.0`.

[Live Playground](https://antash00.github.io/react-form-builder/) shows the working examples.

## Installation

```bash
pnpm add @antash00/form-builder-mui @mui/material @emotion/react @emotion/styled react-hook-form
```

React and React DOM must also be present in the consuming application.

See the [package README](packages/mui/README.md) for a complete example and
the [release notes](CHANGELOG.md) for version history.

Licensed under [MIT](LICENSE).

Maintainer instructions for npm publication are in [docs/releasing.md](docs/releasing.md).

## Current capabilities

- `FormBuilder` creates a standalone React Hook Form form from a field config.
  `defineConfig(...)` is optional and improves inference and config checking.
- Field `properties` stay close to MUI props; the library controls form-owned
  props such as value, change and blur handlers.
- `rules` connect supported React Hook Form validation to MUI error and required
  states.
- `onInvalid` receives typed validation errors when submission fails validation.
- `defaultValues` initialize forms for editing existing data. You may omit fields,
  but each supplied value must match its complete field type. Unavailable select
  and group choices are discarded before validation.
- Replace Select and Autocomplete option lists in `config` while the form is
  mounted. `defaultValues` are read at mount. Remount `FormBuilder` for a
  different record or field schema.
- Optional `groups` arrange selected fields with MUI Grid. Other fields follow in config order.
- Select, radio group, and checkbox group fields submit current item objects.
  `getItemKey` matches saved objects to current items. Autocomplete preserves
  its selected option objects, even when they are absent from `options` while
  options load asynchronously.
- Handle rejected promises inside an asynchronous `onSubmit`; FormBuilder
  releases its pending state but does not display or consume submission errors.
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
`options`. `emptyLabel` adds a clear option to a single select. The optional
second submit argument contains each field's type and value.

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

Every field supports `rules.validate`. Pass a function or an object of named
functions. Return `true` to accept the value or an error message to reject it.
Validators can return a promise, and validation errors appear in the field and
reach `onInvalid` on a failed submission.

```tsx
const config = defineConfig([
    {
        accessor: 'quantity',
        type: 'number',
        properties: { label: 'Quantity' },
        rules: {
            required: 'Enter a quantity',
            validate: (value: number | null) => Number.isInteger(value) || 'Use a whole number',
        },
    },
])
```

The library uses React Hook Form's standard `RegisterOptions['validate']`
contract. You can annotate the validator arguments yourself. Match those
annotations to the field and form values the validator receives.
[Package guide](packages/mui/README.md#custom-validation) ·
[CustomValidationForm.tsx](apps/playground/src/examples/CustomValidationForm.tsx)

## File input

Use `type: 'file'` to add a native file picker. Set `properties.accept` to filter the picker and `properties.multiple: true` to select several files.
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

The submit callback receives browser `File` objects. An empty single field is `null`, and an empty multiple field is `[]`. Reset clears both the selection and the form value. Non-empty file entries in `defaultValues` are ignored because the browser cannot prefill the native picker.

`accept` is a picker hint. Use `rules.validate` for client-side file checks. The application handles uploads, server-side validation and any previously uploaded files.

## Async options

For a create form, start with empty option lists and pass the loaded
`items` or `options` in an updated `config`. Keep the same form mounted so
users can type while the request runs. For an edit form, load the saved
record and its options before mounting with `defaultValues`.

See the [package guide](packages/mui/README.md#async-options) and the
[Playground example](apps/playground/src/examples/AsyncOptionsForm.tsx).

## Development

```bash
pnpm install
pnpm --filter playground dev
```

## Code style

```bash
pnpm lint          # ESLint across the workspace
pnpm lint:fix
pnpm format        # Prettier across the workspace
pnpm format:check
```

## Tests

```bash
pnpm --filter @antash00/form-builder-mui test:unit
pnpm build && pnpm test:types
pnpm --filter playground exec playwright install chromium
pnpm test:e2e
pnpm check
```

Vitest and Testing Library exercise the form behavior, `tsd` checks the built
package's public types, and Playwright tests the playground in Chromium.
