import type { Register } from 'claude-code'

const STYLES = ['round', 'single', 'dashed', 'quote'] as const
type Style = (typeof STYLES)[number] | 'off'

const THEME_COLORS = [
  'suggestion', 'permission', 'claude', 'success', 'warning', 'error',
  'planMode', 'ide', 'professionalBlue', 'bashBorder', 'subtle', 'inactive',
] as const
const RAW_COLOR = /^(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3}|rgb\(\s?\d{1,3},\s?\d{1,3},\s?\d{1,3}\s?\)|ansi256\(\d{1,3}\)|ansi:[a-zA-Z]+)$/

const OWN_ORIGINS = new Set(['composer', 'bridge'])

const USAGE =
  'usage: /prompt-frame [round|single|dashed|quote|off] | /prompt-frame color <theme key | #rrggbb | rgb(r,g,b) | ansi256(n) | ansi:name>\n' +
  `theme keys: ${THEME_COLORS.join(', ')}`

export const register: Register = on => {
  let style: Style = 'single'
  let color = 'professionalBlue'

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'prompt-frame',
      description: 'Frame around your past prompts: style (round, single, dashed, quote, off) or color',
      argumentHint: '[round|single|dashed|quote|off] | color <value>',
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
      const isThemeKey = (THEME_COLORS as readonly string[]).includes(value)
      if (!isThemeKey && !RAW_COLOR.test(value)) {
        return { text: `prompt-frame: unknown color "${value}"\n${USAGE}` }
      }
      color = value
      $.ui.invalidate('ui.render')

      return { text: `prompt-frame: color ${color}` }
    }
    if (head !== 'off' && !(STYLES as readonly string[]).includes(head)) {
      return { text: `prompt-frame: unknown style "${head}"\n${USAGE}` }
    }
    style = head as Style
    $.ui.invalidate('ui.render')

    return { text: `prompt-frame: ${style}` }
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
