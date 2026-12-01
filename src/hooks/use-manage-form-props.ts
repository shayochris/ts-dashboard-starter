export type UseManageFormProps<T extends Record<string, any>> = {
  onSubmit: (values: T) => void
}
