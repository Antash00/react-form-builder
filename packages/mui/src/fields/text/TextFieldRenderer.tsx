import {
    Button,
    type ButtonProps,
    formHelperTextClasses,
    IconButton,
    inputBaseClasses,
    inputLabelClasses,
    mergeSlotProps,
    outlinedInputClasses,
    SvgIcon,
    TextField,
    type TextFieldOwnerState,
    type TextFieldProps,
    Typography,
} from '@mui/material'
import { useId, useRef } from 'react'
import { type Control, Controller, type FieldPath, type FieldValues } from 'react-hook-form'
import type {
    DateFieldConfig,
    DateTimeFieldConfig,
    FileFieldConfig,
    TextFieldConfig,
    TimeFieldConfig,
} from '../../types/index.js'
import { isRequired } from '../../helpers/index.js'
import { nativeDateTimeInputTypes } from './native-date-time.js'

type TextFieldRendererProps<TFieldValues extends FieldValues> = {
    config:
        TextFieldConfig | DateFieldConfig | TimeFieldConfig | DateTimeFieldConfig | FileFieldConfig
    control: Control<TFieldValues>
}

function readFileValue(input: HTMLInputElement): File | File[] | null {
    return input.multiple ? Array.from(input.files ?? []) : (input.files?.item(0) ?? null)
}

function writeNativeFiles(input: HTMLInputElement, files: readonly File[]) {
    if (files.length === 0) {
        input.value = ''
    } else {
        const selection = new DataTransfer()
        for (const file of files) selection.items.add(file)
        input.files = selection.files
    }
}

function nativeFileProps(
    properties: FileFieldConfig['properties'],
    value: unknown,
    onChange: (value: File | File[] | null) => void,
    pickerButton: Pick<ButtonProps, 'ref' | 'onClick' | 'onBlur'>,
    updateSelection: (files: readonly File[]) => void,
): TextFieldProps {
    const {
        multiple = false,
        accept,
        buttonLabel,
        slotProps,
        sx,
        ...textFieldProps
    } = properties ?? {}
    const files: readonly unknown[] = Array.isArray(value) ? value : [value]
    const selectedFiles =
        typeof File === 'undefined'
            ? []
            : files.filter((file): file is File => file instanceof File)
    return {
        ...textFieldProps,
        type: 'file',
        sx: [
            {
                [`& input[type="file"], & .${inputLabelClasses.root}, & .${outlinedInputClasses.notchedOutline}`]:
                    { display: 'none' },
                [`& .${inputBaseClasses.root}`]: {
                    flexWrap: 'wrap',
                    padding: 0,
                    '&, &:hover, &.Mui-focused, &.Mui-disabled': { backgroundColor: 'transparent' },
                    '&::before, &::after': { display: 'none' },
                },
                [`& .${formHelperTextClasses.root}`]: { mx: 0 },
            },
            ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
        ],
        onChange: (event) => {
            if (event.target instanceof HTMLInputElement) onChange(readFileValue(event.target))
        },
        slotProps: {
            ...slotProps,
            htmlInput: (ownerState) => {
                const htmlInput = slotProps?.htmlInput
                return {
                    tabIndex: -1,
                    ...(typeof htmlInput === 'function' ? htmlInput(ownerState) : htmlInput),
                    multiple,
                    accept,
                }
            },
            inputLabel: mergeSlotProps({ shrink: true }, slotProps?.inputLabel ?? {}),
            input: (ownerState) => {
                const input = slotProps?.input
                const inputProps = typeof input === 'function' ? input(ownerState) : input
                return {
                    ...inputProps,
                    endAdornment: (
                        <>
                            {inputProps?.endAdornment}
                            <Button
                                {...pickerButton}
                                type="button"
                                variant="outlined"
                                size="small"
                                sx={{ flexShrink: 0 }}
                                autoFocus={ownerState.autoFocus}
                                disabled={ownerState.disabled}
                                color={ownerState.error ? 'error' : undefined}
                                aria-invalid={ownerState.error || undefined}
                                aria-describedby={
                                    ownerState.helperText
                                        ? `${ownerState.id}-helper-text`
                                        : undefined
                                }
                            >
                                {buttonLabel ?? (multiple ? 'Choose files' : 'Choose file')}
                            </Button>
                            <Typography
                                component="span"
                                variant="body2"
                                role="status"
                                sx={{
                                    flexBasis: '100%',
                                    minWidth: 0,
                                    mt: selectedFiles.length ? 0.5 : 0,
                                    overflowWrap: 'anywhere',
                                    '& > span': { display: 'flex', alignItems: 'center', gap: 1 },
                                }}
                            >
                                {selectedFiles.map((file, index) => (
                                    <span key={index}>
                                        <span>{file.name}</span>
                                        <IconButton
                                            type="button"
                                            size="small"
                                            sx={{ ml: 'auto', flexShrink: 0 }}
                                            disabled={ownerState.disabled}
                                            aria-label={`Remove ${file.name}`}
                                            onClick={() =>
                                                updateSelection(
                                                    selectedFiles.filter(
                                                        (_, position) => position !== index,
                                                    ),
                                                )
                                            }
                                        >
                                            <SvgIcon fontSize="small">
                                                <path
                                                    d="M4 6h16M9 6V4h6v2M6 6l1 14h10l1-14M10 10v6m4-6v6"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth={1.75}
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </SvgIcon>
                                        </IconButton>
                                    </span>
                                ))}
                            </Typography>
                        </>
                    ),
                }
            },
        },
    }
}

export const TextFieldRenderer = <TFieldValues extends FieldValues>({
    config,
    control,
}: TextFieldRendererProps<TFieldValues>) => {
    const name = config.accessor as FieldPath<TFieldValues>
    const required = isRequired(config.rules?.required)
    const nativeInput = useRef<HTMLInputElement>(null)
    const picker = useRef<HTMLButtonElement>(null)
    const fileId = useId()
    const nativeDateTimeType =
        config.type === 'text' || config.type === 'file'
            ? undefined
            : nativeDateTimeInputTypes[config.type]
    const slotProps = config.type === 'file' ? undefined : config.properties?.slotProps
    const inputLabel = slotProps?.inputLabel
    const dateTimeSlotProps = nativeDateTimeType
        ? {
              ...slotProps,
              inputLabel: mergeSlotProps(inputLabel ?? {}, { shrink: true }),
              // TextField derives the outline notch from object label slots only.
              ...(typeof inputLabel === 'function' && {
                  input: mergeSlotProps(slotProps?.input ?? {}, (state: TextFieldOwnerState) => {
                      if (state.variant !== 'outlined') return {}
                      const labelProps = inputLabel(state)
                      return { notched: !('shrink' in labelProps && labelProps.shrink === false) }
                  }),
              }),
          }
        : undefined

    return (
        <Controller
            name={name}
            control={control}
            rules={config.properties?.disabled ? undefined : config.rules}
            render={({ field: { ref, value, onChange, ...field }, fieldState }) => (
                <TextField
                    {...(config.type === 'file'
                        ? nativeFileProps(
                              config.properties,
                              value,
                              onChange,
                              {
                                  ref: (button: HTMLButtonElement | null) => {
                                      picker.current = button
                                      ref(button)
                                  },
                                  onClick: () => nativeInput.current?.click(),
                                  onBlur: field.onBlur,
                              },
                              (files) => {
                                  const input = nativeInput.current
                                  if (!input || input.disabled) return
                                  writeNativeFiles(input, files)
                                  onChange(readFileValue(input))
                                  picker.current?.focus()
                              },
                          )
                        : { ...config.properties, value: value ?? '', onChange })}
                    {...(nativeDateTimeType && {
                        type: nativeDateTimeType,
                        multiline: false,
                        slotProps: dateTimeSlotProps,
                    })}
                    {...field}
                    id={config.type === 'file' ? (config.id ?? fileId) : config.id}
                    className={config.className}
                    inputRef={
                        config.type === 'file'
                            ? (element: HTMLInputElement | null) => {
                                  nativeInput.current = element
                              }
                            : ref
                    }
                    required={required}
                    error={fieldState.invalid}
                    helperText={fieldState.error?.message ?? config.properties?.helperText}
                />
            )}
        />
    )
}
