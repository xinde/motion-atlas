import { defineConfig } from 'vite'

// Keep the model API out of the app entry. Otherwise each mechanism imports
// the entry that lists all their hashed URLs, and one edit invalidates every model.
export default defineConfig({
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'model', test: /[/\\]lib[/\\]model\.js$/ }],
        },
      },
    },
  },
})
