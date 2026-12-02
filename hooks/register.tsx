import type { Hook, Register } from 'claude-code'

type Api = Parameters<Hook<'command.run'>>[0]

const STYLES = ['round', 'single', 'bold', 'dashed', 'quote'] as const
type Style = (typeof STYLES)[number] | 'off'

const THEME_COLORS = [
  'suggestion', 'permission', 'claude', 'success', 'warning', 'error',
  'planMode', 'ide', 'professionalBlue', 'bashBorder', 'subtle', 'inactive',
] as const
const RAW_COLOR = /^(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}|rgb\(\s?\d{1,3},\s?\d{1,3},\s?\d{1,3}\s?\)|ansi256\(\d{1,3}\)|ansi:[a-zA-Z]+)$/

const OWN_ORIGINS = new Set(['composer', 'bridge'])

const USAGE =
  'usage: /prompt-frame [round|single|bold|dashed|quote|off] | /prompt-frame color <theme key | #rrggbb | rgb(r,g,b) | ansi256(n) | ansi:name>\n' +
  `theme keys: ${THEME_COLORS.join(', ')}`

const isStyle = (v: unknown): v is Style =>
  v === 'off' || (STYLES as readonly string[]).includes(v as string)
const isColor = (v: unknown): v is string =>
  typeof v === 'string' && ((THEME_COLORS as readonly string[]).includes(v) || RAW_COLOR.test(v))

export const register: Register = (on, options) => {
  // Values come from userConfig (settings.json pluginConfigs / the /config menu).
  // A change there reloads this module with the new options.
  let style: Style = isStyle(options.style) ? options.style : 'single'
  let color = isColor(options.color) ? options.color : 'professionalBlue'

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-frame',
      description: 'Frame around your past prompts: style (round, single, bold, dashed, quote, off) or color',
      argumentHint: '[round|single|bold|dashed|quote|off] | color <value>',
    })

    return next(e)
  })

  on('command.run', { command: 'prompt-frame' }, async ($, e) => {
    const [head = '', ...rest] = e.args.trim().split(/\s+/)
    if (head === '') {
      return { text: `prompt-frame: ${style}, color ${color}\n${USAGE}` }
    }
    if (head === 'color') {
      const value = rest.join(' ')
      if (!isColor(value)) {
        return { text: `prompt-frame: unknown color "${value}"\n${USAGE}` }
      }
      color = value
      $.ui.invalidate('ui.render')
      const saved = await save($, 'color', color)

      return { text: `prompt-frame: color ${color}${saved}` }
    }
    if (!isStyle(head)) {
      return { text: `prompt-frame: unknown style "${head}"\n${USAGE}` }
    }
    style = head
    $.ui.invalidate('ui.render')
    const saved = await save($, 'style', style)

    return { text: `prompt-frame: ${style}${saved}` }
  })

  on('ui.render', { component: 'UserMessage' }, async ($, e, next) => {
    if (style === 'off' || !OWN_ORIGINS.has(e.props.origin.kind)) {
      return next(e)
    }
    const { Box } = $.ui.resolve(e)
    const row = await next(e)

    return (
      <Box flexDirection="column" marginTop={1} borderStyle={style} borderColor={color}>
        <Box flexDirection="column" marginTop={-1}>
          {row}
        </Box>
      </Box>
    )
  })
}

// Writes the value to this plugin's userConfig row, as /config would.
// Returns a note to append to the command's reply when it was not saved.
async function save($: Api, field: 'style' | 'color', value: string): Promise<string> {
  const rows = await $.config.list()
  const row = rows.find(r => r.key === `prompt-frame.${field}` || r.key === `prompt-frame@inline.${field}`)
  if (row === undefined) {
    return ' (this session only: no /config row found)'
  }
  const { deny } = await $.config.set({ key: row.key, value })

  return deny === undefined ? '' : ` (this session only: ${deny})`
}
