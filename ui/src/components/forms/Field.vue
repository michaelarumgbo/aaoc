<script setup>
import { useId } from 'vue'
defineProps({
  label: String,
  error: String,
  modelValue: [String, Number],
  type: { default: 'text' },
  textarea: Boolean,
  select: Boolean,
  options: Array,
  placeholder: String,
  autocomplete: String,
  min: String,
})
const emit = defineEmits(['update:modelValue'])
const id = useId()
</script>
<template>
  <div>
    <label :for="id" class="mb-1 block text-sm font-medium">{{ label }}</label>
    <textarea
      v-if="textarea"
      :id="id"
      rows="5"
      class="input"
      :value="modelValue"
      :placeholder="placeholder"
      :aria-invalid="!!error"
      @input="emit('update:modelValue', $event.target.value)"
    />
    <select
      v-else-if="select"
      :id="id"
      class="input"
      :value="modelValue"
      :aria-invalid="!!error"
      @change="emit('update:modelValue', $event.target.value)"
    >
      <option value="" disabled>Select…</option>
      <option v-for="o in options" :key="o.value ?? o" :value="o.value ?? o">
        {{ o.label ?? o }}
      </option>
    </select>
    <div v-else class="relative">
      <input
        :id="id"
        class="input"
        :type="type"
        :min="min"
        :value="modelValue"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :aria-invalid="!!error"
        @input="emit('update:modelValue', $event.target.value)"
      /><slot name="suffix" />
    </div>
    <p v-if="error" class="mt-1 text-xs text-gray-800" role="alert">{{ error }}</p>
  </div>
</template>
