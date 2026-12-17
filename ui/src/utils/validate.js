import { reactive } from 'vue'
export const emailOk = (v) => /^\S+@\S+\.\S+$/.test(v || '')
export function useErrors() {
  const errors = reactive({})
  const clear = () => Object.keys(errors).forEach((k) => delete errors[k])
  const check = (form, rules) => {
    clear()
    for (const [k, [label, fn]] of Object.entries(rules)) {
      const v = (form[k] ?? '').toString().trim()
      if (!v) errors[k] = `${label} is required.`
      else if (fn && !fn(v)) errors[k] = `Enter a valid ${label.toLowerCase()}.`
    }
    return !Object.keys(errors).length
  }
  return { errors, check }
}
