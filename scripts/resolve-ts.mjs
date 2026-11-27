import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { fileURLToPath } from 'node:url'

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      (specifier.startsWith('./') || specifier.startsWith('../')) &&
      specifier.endsWith('.js') &&
      context.parentURL
    ) {
      const tsSpecifier = `${specifier.slice(0, -3)}.ts`
      const candidateUrl = new URL(tsSpecifier, context.parentURL)
      if (candidateUrl.protocol === 'file:' && existsSync(fileURLToPath(candidateUrl))) {
        return nextResolve(tsSpecifier, context)
      }
    }
    return nextResolve(specifier, context)
  },
})
