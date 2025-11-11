import { defineConfig } from 'tsup'

export default defineConfig({
	clean: true,
	dts: true,
	entry: ['src/index.ts'],
	format: ['esm', 'cjs'],
	minify: true,
	sourcemap: true,
	splitting: true,
	target: 'es2020',
	loader: {
		'.svg': 'text',
		'.css': 'copy'
	},
	external: ['react', 'react-dom']
})

