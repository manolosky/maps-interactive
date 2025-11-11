import type { MapData, StateCodeUS } from './types'

export const EVENT_NAME = 'usmap:stateClick'

export function toDataMap(data?: MapData): Map<StateCodeUS, { count: number; label?: string; inactive?: boolean }> {
	const map = new Map<StateCodeUS, { count: number; label?: string; inactive?: boolean }>()
	if (data) {
		for (const item of data) {
			map.set(item.code, { count: item.count, label: item.label, inactive: item.inactive })
		}
	}
	return map
}

export function getStateClass({
	code,
	activeCode,
	dataMap,
	statesOff
}: {
	code: StateCodeUS
	activeCode?: StateCodeUS | null
	dataMap: Map<StateCodeUS, { count: number; label?: string; inactive?: boolean }>
	statesOff: StateCodeUS[]
}): 'state-inactive' | 'state-default' | 'state-active' {
	if (statesOff.includes(code)) {
		return 'state-inactive'
	}
	const datum = dataMap.get(code)
	if (undefined !== datum?.inactive && true === datum?.inactive) {
		return 'state-inactive'
	}
	if (0 === (datum?.count ?? 0)) {
		return 'state-inactive'
	}
	if (activeCode && code === activeCode) {
		return 'state-active'
	}
	return 'state-default'
}

export function isTwoLetterCode(id: string | null): id is StateCodeUS {
	return Boolean(id && /^[A-Z]{2}$/.test(id))
}

