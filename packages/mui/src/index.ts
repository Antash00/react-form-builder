export const VERSION = '0.3.0'
export { FormBuilder } from './form-builder/index.js'

export type {
    TextFieldConfig,
    NumberFieldConfig,
    FileFieldConfig,
    CheckboxFieldConfig,
    CheckboxGroupFieldConfig,
    RadioGroupFieldConfig,
    SelectFieldConfig,
    AutocompleteFieldConfig,
    FieldGroup,
} from './types/index.js'
export type { InferFieldValue, InferFormValues } from './types/index.js'
export { defineConfig } from './helpers/index.js'
