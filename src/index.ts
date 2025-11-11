import React from 'react'
import { createRoot } from 'react-dom/client'
import { USMap } from './USMap'
import type { RenderUSMapOptions, USMapProps } from './types'
export type { USMapProps, StateDatum, MapData, StateCodeUS, CountryCode } from './types'
export { EVENT_NAME } from './utils'
export { USMap } from './USMap'

export function renderUSMap(options: RenderUSMapOptions): () => void {
	// Guarded single-country support
	if (options.country && 'US' !== options.country) {
		throw new Error('Only country "US" is supported in this version.')
	}
	const { container, ...props } = options
	const root = createRoot(container)
	root.render(React.createElement(USMap, props as USMapProps))
	return () => root.unmount()
}


