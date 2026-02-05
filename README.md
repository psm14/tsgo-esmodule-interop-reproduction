# tsgo Bug: esModuleInterop not respected for CommonJS JS files

## Issue

When importing named exports from a CommonJS JavaScript file (with `allowJs: true`), tsgo reports TS2497 even though `esModuleInterop: true` is set in tsconfig.json.

tsc allows this import without error.

## Reproduction

```bash
npm install
npm run build:tsc   # Passes - no errors
npm run build:tsgo  # Fails with TS2497
```

## Behavior

**tsc output:**
```
(no errors, exit code 0)
```

**tsgo output:**
```
src/index.ts(3,32): error TS2497: This module can only be referenced with ECMAScript
imports/exports by turning on the 'esModuleInterop' flag and referencing its default export.
```

Note: The error message says to turn on `esModuleInterop`, but it's already enabled!

## Files

### src/utils.js (CommonJS module)
```javascript
const helper = function (value) {
  return value * 2;
};

module.exports = {
  helper,
  format,
};
```

### src/index.ts (TypeScript importing from CommonJS)
```typescript
import { helper, format } from './utils';

const result = helper(21);
console.log(format(result));
```

### tsconfig.json
```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "strict": true,
    "esModuleInterop": true,
    "allowJs": true,
    "skipLibCheck": true,
    "outDir": "./dist"
  },
  "include": ["src/**/*"]
}
```

## Analysis

The bug appears to be that tsgo doesn't properly apply `esModuleInterop` semantics when:
1. `allowJs: true` is enabled
2. A TypeScript file imports from a CommonJS JavaScript file
3. The import uses named imports (`import { x }`) rather than default import

With `esModuleInterop: true`, TypeScript should synthesize named exports from CommonJS modules, allowing this pattern to work.

## Downstream Effects

This bug causes cascading TS2339 errors ("Property does not exist") when:

1. A TypeScript class extends a class defined in a JavaScript file
2. The JS file uses CommonJS (`module.exports`)
3. The base class has methods inherited from other classes

Because tsgo can't properly type the import, it doesn't recognize inherited methods on subclasses.
