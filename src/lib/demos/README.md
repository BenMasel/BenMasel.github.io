# Demos

Interactive Svelte components you can drop into an article or project note.

In the note (Obsidian just shows this as a code block):

````md
```demo uart-timing
```
````

The site mounts `src/lib/demos/UartTiming.svelte` there. The name is
converted to PascalCase, so `uart-timing`, `uart timing` and `UartTiming`
all point to the same file.

If the component doesn't exist, the build fails and tells you which file it
expected. Demos are mounted in the browser only (they aren't prerendered), so
they should render a sensible size on their own.
