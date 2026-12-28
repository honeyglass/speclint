# plugin

The door behind `@honeyglass/speclint`: it puts the rules and the config `recommended` together
into the one plugin object ESLint takes.

```ts
import speclint from '#plugin';

speclint.configs.recommended; // the blocks a consumer passes to defineConfig
```
