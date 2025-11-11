export type CountryCode = 'US'

export type StateCodeUS =
	| 'AL' | 'AK' | 'AZ' | 'AR' | 'CA' | 'CO' | 'CT' | 'DE' | 'FL' | 'GA'
	| 'HI' | 'ID' | 'IL' | 'IN' | 'IA' | 'KS' | 'KY' | 'LA' | 'ME' | 'MD'
	| 'MA' | 'MI' | 'MN' | 'MS' | 'MO' | 'MT' | 'NE' | 'NV' | 'NH' | 'NJ'
	| 'NM' | 'NY' | 'NC' | 'ND' | 'OH' | 'OK' | 'OR' | 'PA' | 'RI' | 'SC'
	| 'SD' | 'TN' | 'TX' | 'UT' | 'VT' | 'VA' | 'WA' | 'WV' | 'WI' | 'WY' 

export type StateDatum = {
	code: StateCodeUS
	count: number
	label?: string
	inactive?: boolean
}

export type MapData = StateDatum[]

export type USMapProps = {
	country?: CountryCode
	statesOff?: StateCodeUS[]
	customData?: MapData
	onStateClick?: (state: StateCodeUS, payload: { name: string; count: number; label?: string }) => void
	className?: string
	tooltipClassName?: string
}

export type RenderUSMapOptions = USMapProps & {
	container: HTMLElement
}

