# React Form Builder MUI

FormBuilder builds standalone React forms from typed field configuration. It
reduces repetitive code for wiring Material UI (MUI) inputs to React Hook Form.

**[Live Playground](https://antash00.github.io/react-form-builder/)** · [GitHub repository](https://github.com/antash00/react-form-builder)

![FormBuilder Playground showing a date and time form, its source code, and submitted values](https://raw.githubusercontent.com/antash00/react-form-builder/main/docs/images/playground.png)

- Render text, number, native date and time, and file inputs, plus checkboxes,
  checkbox groups, radio groups, Select, and Autocomplete.
- Infer submitted value types from the config, including object values from Select.
- Load Select and Autocomplete options asynchronously while the form is mounted.
- Prefill fields with `defaultValues` and restore the initial values with Reset.
- Configure fields with MUI props and display errors from React Hook Form validation.
- Arrange fields in responsive groups and customize the Submit and Reset buttons.

The API may change before 1.0.

## Installation

```bash
pnpm add @antash00/form-builder-mui @mui/material @emotion/react @emotion/styled react-hook-form
```

The consuming app must also have React and React DOM installed. The package supports
React and React DOM `^18.2.0 || ^19.0.0`, MUI `^9.2.0`, React Hook Form
`^7.84.0`, Emotion React `^11.14.0`, and Emotion Styled `^11.14.1`.

With React 18, install `react-is` at the exact version of `react` and use your
package manager's overrides or resolutions to pin transitive `react-is`
dependencies to that version. For example, React 18.3.1 uses `react-is@18.3.1`,
and React 18.2.0 uses `react-is@18.2.0`.
[MUI's React 18 installation guidance](https://mui.com/material-ui/getting-started/installation/#react-18-and-below)

## Quick Start

```tsx
import { defineConfig, FormBuilder } from '@antash00/form-builder-mui'

const config = defineConfig([
    {
        accessor: 'name',
        type: 'text',
        properties: { label: 'Name', fullWidth: true },
        rules: { required: 'Enter a name' },
    },
    {
        accessor: 'subscribed',
        type: 'checkbox',
        properties: { label: 'Subscribe to updates' },
    },
])

export function ContactForm() {
    return (
        <FormBuilder
            config={config}
            onSubmit={(values) => {
                console.log(values.name.trim(), values.subscribed)
            }}
        />
    )
}
```

TypeScript infers `values` as `{ name: string; subscribed: boolean }` from
`config`. You can use the inferred type without declaring a form interface.

## Field configuration

Pass an ordered array of fields to `FormBuilder`.

| Key          | Purpose                                                    |
| ------------ | ---------------------------------------------------------- |
| `accessor`   | Field name in form values, results, and validation errors. |
| `type`       | Field kind. It determines the component and value type.    |
| `properties` | MUI component props and field-specific settings.           |
| `rules`      | React Hook Form validation rules supported by the field.   |

Accessors must be unique, non-empty names without dots or brackets.
`prototype` and the own keys of `Object.prototype` are reserved.

`defineConfig` is optional. Use it to preserve literal accessors and field kinds
when declaring a config separately and to check selection props against their
item types. Selection callbacks may need parameter annotations. If you need to
name the inferred types elsewhere, import `InferFormValues` (applied to
`typeof config`) or `InferFieldValue` (applied to a single field config) from the
package root.

FormBuilder owns props such as `value`, `defaultValue`, `onChange`, and `onBlur`.
Set initial values through `defaultValues` on `FormBuilder` and required state
through `rules.required`.

`FormBuilder` renders a standalone form. Use React Hook Form and JSX directly
for custom forms. Rendering configured fields inside an existing React Hook
Form context is planned for a later API.

## Supported fields

| Field type      | MUI component or control                     | Submitted value                                     | Empty value            |
| --------------- | -------------------------------------------- | --------------------------------------------------- | ---------------------- |
| `text`          | TextField                                    | `string`                                            | `''`                   |
| `number`        | TextField                                    | `number \| null`                                    | `null`                 |
| `date`          | TextField with native `date` input           | `string`                                            | `''`                   |
| `time`          | TextField with native `time` input           | `string`                                            | `''`                   |
| `dateTime`      | TextField with native `datetime-local` input | `string`                                            | `''`                   |
| `file`          | TextField with Button and native file input  | `File \| null`, or `File[]` with `multiple: true`   | `null` or `[]`         |
| `checkbox`      | Checkbox                                     | `boolean`                                           | `false` when unchecked |
| `checkboxGroup` | FormGroup with checkboxes                    | `TItem[]`                                           | `[]`                   |
| `radioGroup`    | RadioGroup                                   | `TItem \| null`                                     | `null`                 |
| `select`        | Select                                       | `TItem \| null`, or `TItem[]` with `multiple: true` | `null` or `[]`         |
| `autocomplete`  | Autocomplete                                 | `TItem \| null`, or `TItem[]` with `multiple: true` | `null` or `[]`         |

### Selection fields

For `select`, `radioGroup`, and `checkboxGroup`, pass `items`, `getItemLabel`,
and `getItemKey` in `properties`. Return a unique, stable string or number from
`getItemKey`. FormBuilder matches saved selections by key and submits the
objects from the current item list. For a single select, `emptyLabel` adds an
option that clears the selection.

For `autocomplete`, use MUI's `options` and `getOptionLabel`. Provide
`isOptionEqualToValue` when a saved value can be a different object instance
from its matching option. FormBuilder keeps selected values even when those
options are temporarily absent.

```tsx
import { defineConfig, FormBuilder } from '@antash00/form-builder-mui'

type Role = { id: number; name: string }

const roles: Role[] = [
    { id: 1, name: 'Editor' },
    { id: 2, name: 'Reviewer' },
]

const config = defineConfig([
    {
        accessor: 'roles',
        type: 'select',
        properties: {
            label: 'Roles',
            multiple: true,
            items: roles,
            getItemLabel: (role: Role) => role.name,
            getItemKey: (role: Role) => role.id,
        },
    },
])

export function RoleForm() {
    return (
        <FormBuilder
            config={config}
            onSubmit={(values) => console.log(values.roles.map((role) => role.name))}
        />
    )
}
```

The literal `multiple: true` makes `values.roles` a `Role[]`.

### Native date and time inputs

The browser provides the picker and determines the display format. Use these
formats for minute-precision values and defaults.

| Field type | Value format       | Example            |
| ---------- | ------------------ | ------------------ |
| `date`     | `YYYY-MM-DD`       | `2030-05-14`       |
| `time`     | `HH:mm` (24-hour)  | `09:30`            |
| `dateTime` | `YYYY-MM-DDTHH:mm` | `2030-05-14T14:00` |

Supply `dateTime` as local date and time without a time zone or UTC offset.
Omit a default or pass `''` to start empty. In the browser, defaults the native
input rejects are treated as empty. The field kind sets the HTML input type
and uses a single line.

```tsx
import { defineConfig, FormBuilder } from '@antash00/form-builder-mui'

const config = defineConfig([
    {
        accessor: 'arrivalDate',
        type: 'date',
        properties: { label: 'Arrival date' },
        rules: { required: 'Enter an arrival date' },
    },
    { accessor: 'startTime', type: 'time', properties: { label: 'Start time' } },
    { accessor: 'appointment', type: 'dateTime', properties: { label: 'Appointment' } },
])

export function ScheduleForm() {
    return (
        <FormBuilder
            config={config}
            defaultValues={{
                arrivalDate: '2030-05-14',
                startTime: '09:30',
                appointment: '2030-05-14T14:00',
            }}
            onSubmit={(values) => console.log(values)}
        />
    )
}
```

### File input

Use `type: 'file'` with TextField props such as `label`, `variant`, `helperText`,
and `fullWidth`. Set `accept`, `multiple`, and `buttonLabel` directly in
`properties`. The picker button defaults to **Choose file** or **Choose files**,
depending on `multiple`. Selected files appear below it with a remove button
for each file.

```tsx
import { defineConfig } from '@antash00/form-builder-mui'

export const attachmentConfig = defineConfig([
    {
        accessor: 'attachments',
        type: 'file',
        properties: { label: 'Attachments', multiple: true, accept: '.pdf,.docx' },
        rules: {
            required: 'Attach documents',
            validate: (files: File[]) => files.length <= 5 || 'Select up to five files',
        },
    },
])
```

Submit receives the original browser `File` objects. File fields always start
empty because browsers prevent prefilling the picker. Reset clears both the
picker and the form value. `accept` guides the picker. Use `rules.validate` for
client-side file checks. The application handles uploads, server-side
validation, and previously uploaded files.

## Validation

Every field supports `rules.required` and `rules.validate`. The `text`, `date`,
`time`, and `dateTime` fields also support `minLength`, `maxLength`, and
`pattern`. The `number` field supports `min` and `max`. FormBuilder displays
field errors through MUI and calls `onInvalid(errors)` when form validation
fails. The callback receives React Hook Form errors with field names inferred
from the config.

Use a function or an object of named functions for `rules.validate`. A
validator can return `true` to pass or a string to display an error. It can
also return a promise that resolves to either value.

```tsx
import { defineConfig } from '@antash00/form-builder-mui'

export const quantityConfig = defineConfig([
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

Validators use React Hook Form's `RegisterOptions['validate']` contract, which
types the field value as `any` by default and passes the current form values as
the second argument. Match any explicit parameter annotations to the values the
validator receives.

## Default values and async options

Provide `defaultValues` to prefill a form. You can omit fields, but each
supplied value must match the field's full value type. Reset restores the
initial values. FormBuilder reads defaults at mount, so change the form's React
`key` to load a different record or field schema.

For a create form, start with empty Select `items` or Autocomplete `options`
and update the list in `config` once it loads. Keep the form mounted with the
same key and field accessors to preserve the rest of the input. For an edit
form, load the record and its options before mounting. Saved Select, RadioGroup,
and checkbox group choices without matching items are discarded before
validation.

See the [async options example](https://github.com/antash00/react-form-builder/blob/main/apps/playground/src/examples/AsyncOptionsForm.tsx).

## Layout

Pass `groups` to arrange fields in MUI Grid containers. Each group lists
accessors from `config` in display order. An accessor can appear in only one
group. Fields outside the groups render afterward in config order.
`columns` maps to MUI Grid's `columns` prop and `gap` maps to `spacing`.

This example groups both fields from [Quick Start](#quick-start).

```tsx
export function GroupedContactForm() {
    return (
        <FormBuilder
            config={config}
            groups={[{ fields: ['name', 'subscribed'], columns: { xs: 1, md: 2 }, gap: 2 }]}
            onSubmit={(values) => console.log(values)}
        />
    )
}
```

## Submission and action buttons

`onSubmit(values, result)` runs after validation succeeds. The first argument
contains the values by accessor. The second argument contains a
`{ type, value }` entry for each accessor. For example, a filled `arrivalDate`
field has an entry such as `{ type: 'date', value: '2030-05-14' }`. You can
declare your handler with just the first parameter.

Submit is disabled while the form is submitting, including during asynchronous
validation and while an asynchronous `onSubmit` is pending. Handle submission
failures inside your callback. A rejection ends the pending state and propagates
as an error.

The buttons default to **Submit** and **Reset**. Pass MUI Button props through
`submitButtonProps` and `resetButtonProps`, and set `children` to change the
labels. FormBuilder controls `type`, `href`, `component`, and `form`. Set
`resetButtonProps={false}` to hide Reset.

```tsx
export function SaveContactForm() {
    return (
        <FormBuilder
            config={config}
            onSubmit={(values, result) => console.log(values, result.name.type)}
            submitButtonProps={{ children: 'Save', color: 'success' }}
            resetButtonProps={false}
        />
    )
}
```

The example uses `config` from [Quick Start](#quick-start).

## License

[MIT](https://github.com/antash00/react-form-builder/blob/main/LICENSE)
