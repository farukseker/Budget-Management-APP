<template>
  <section class="mt-6 border-t border-base-300/70 pt-5">
    <div class="flex items-center justify-between">
      <h2 class="text-sm font-semibold">{{ t('Categories') }}</h2>
      <button class="btn btn-ghost btn-xs" type="button" @click="emit('create')">{{ t('Add a category') }}</button>
    </div>
    <div class="mt-3 flex gap-2 overflow-x-auto pb-1">
      <div v-for="category in categories" :key="category.id" class="flex shrink-0 items-center gap-2 rounded-field border border-base-300/80 bg-base-100 px-3 py-2 text-sm">
        <span class="h-2 w-2 rounded-full bg-base-content/30"></span>
        {{ categoryName(category.id) }}
        <button type="button" class="text-base-content/45 hover:text-base-content" :aria-label="t('Edit {name}', { name: categoryName(category.id) })" @click="emit('edit', category)">
          <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 20h4l11-11-4-4L4 16z" /></svg>
        </button>
        <button v-if="!category.isDefault" type="button" class="text-base-content/45 hover:text-error" :aria-label="t('Delete {name}', { name: categoryName(category.id) })" @click="emit('delete', category)">
          <svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13" /></svg>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useI18n } from '../../i18n';
import type { CategoryDocument } from '../../data/types';

const { t } = useI18n();

defineProps<{
  categories: CategoryDocument[];
  categoryName: (id: string) => string;
}>();

const emit = defineEmits<{
  create: [];
  edit: [category: CategoryDocument];
  delete: [category: CategoryDocument];
}>();
</script>
