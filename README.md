# React Form Builder MUI

FormBuilder builds standalone React forms from typed field configuration. It
reduces repetitive code for wiring Material UI (MUI) inputs to React Hook Form.

**[Live Playground](https://antash00.github.io/react-form-builder/)** · [Package guide](packages/mui/README.md) · [npm](https://www.npmjs.com/package/@antash00/form-builder-mui)

![FormBuilder Playground showing a date and time form, its source code, and submitted values](docs/images/playground.png)

- Render text, number, native date and time, and file inputs, plus checkboxes,
  checkbox groups, radio groups, Select, and Autocomplete.
- Infer submitted value types from the config, including object values from Select.
- Load Select and Autocomplete options asynchronously while the form is mounted.
- Prefill fields with `defaultValues` and restore the initial values with Reset.
- Configure fields with MUI props and display errors from React Hook Form validation.
- Arrange fields in responsive groups with MUI Grid.

The API may change before 1.0.

## Installation

```bash
pnpm add @antash00/form-builder-mui @mui/material @emotion/react @emotion/styled react-hook-form
```

The consuming app must also have React and React DOM installed. For React 18, follow the
[package installation notes](packages/mui/README.md#installation).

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

## Documentation

The [package guide](packages/mui/README.md#field-configuration) covers field
configuration, validation, default values, layout, and submission. Its
[supported fields table](packages/mui/README.md#supported-fields) includes native
date and time inputs, file inputs, and single and multiple selections.

See the [changelog](CHANGELOG.md) for release history and the
[release guide](docs/releasing.md) for npm publication.

## Development

```bash
pnpm install
pnpm --filter playground dev
```

The playground uses the public package entry point. See the
[playground README](apps/playground/README.md) for local setup and example routes.

### Code style

```bash
pnpm lint          # ESLint across the workspace
pnpm lint:fix
pnpm format        # Prettier across the workspace
pnpm format:check
```

### Tests

```bash
pnpm typecheck
pnpm --filter @antash00/form-builder-mui test:unit
pnpm build && pnpm test:types
pnpm --filter playground exec playwright install chromium
pnpm test:e2e
pnpm check
```

Vitest and Testing Library exercise form behavior. `tsd` checks the built
package's public types, and Playwright tests the playground in Chromium.
`pnpm check` also verifies the CommonJS entry point and NodeNext consumer imports.

## License

[MIT](LICENSE)
