import type { Register, RenderChildren } from 'claude-code'

// Gold band behind the person's own prompts, dark text on it.
const PROMPT_BACKGROUND = '#8B6508'
const PROMPT_TEXT = '#FFFFFF'
// Inline `code` in replies.
const INLINE_CODE = '#40E0D0'

type Span = { text: string; code?: boolean; bold?: boolean; italic?: boolean }

// Splits one line of markdown into plain, bold, italic and `code` runs.
function spans(line: string): Span[] {
  const out: Span[] = []
  const pattern = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\([^)]+\)|(?<![*\w])\*([^*\s][^*]*)\*(?![*\w])/g
  let last = 0
  for (const m of line.matchAll(pattern)) {
    const at = m.index ?? 0
    if (at > last) out.push({ text: line.slice(last, at) })
    if (m[1] !== undefined) out.push({ text: m[1], code: true })
    else if (m[2] !== undefined) out.push(...spans(m[2]).map(s => ({ ...s, bold: true })))
    else if (m[3] !== undefined) out.push({ text: m[3] })
    else if (m[4] !== undefined) out.push({ text: m[4], italic: true })
    last = at + m[0].length
  }
  if (last < line.length) out.push({ text: line.slice(last) })
  return out
}

type Segment = { kind: 'prose' | 'markdown'; lines: string[] }

// Fences, tables and quotes go to the engine's own Markdown; the rest is drawn here.
function segments(text: string): Segment[] {
  const out: Segment[] = []
  const push = (kind: Segment['kind'], line: string) => {
    const tail = out[out.length - 1]
    if (tail !== undefined && tail.kind === kind) tail.lines.push(line)
    else out.push({ kind, lines: [line] })
  }
  let inFence = false
  for (const line of text.split('\n')) {
    const fence = /^\s*(```|~~~)/.test(line)
    if (fence || inFence) {
      push('markdown', line)
      if (fence) inFence = !inFence
    } else if (/^\s*(\||>)/.test(line)) {
      push('markdown', line)
    } else {
      push('prose', line)
    }
  }
  return out
}

export const register: Register = on => {
  on('ui.render', { component: 'UserMessage' }, ($, e, next) => {
    const p = e.props
    if (e.surface !== 'terminal' || p.origin.kind !== 'composer' || p.from !== undefined || p.task !== undefined) {
      return next(e)
    }
    const { Box, Text } = $.ui.resolve(e)
    return (
      <Box backgroundColor={PROMPT_BACKGROUND} flexGrow={1} paddingX={1}>
        <Text color={PROMPT_TEXT} backgroundColor={PROMPT_BACKGROUND} bold>
          {'› ' + p.text}
        </Text>
      </Box>
    )
  })

  on('ui.render', { component: 'AssistantMessage' }, ($, e, next) => {
    const p = e.props
    if (e.surface !== 'terminal' || p.isSummary === true || !p.text.includes('`')) {
      return next(e)
    }
    const { Box, Text, Markdown } = $.ui.resolve(e)
    const rows: RenderChildren[] = []
    segments(p.text.trim()).forEach((seg, i) => {
      if (seg.kind === 'markdown') {
        rows.push(<Markdown key={`m${i}`} text={seg.lines.join('\n')} />)
        return
      }
      seg.lines.forEach((raw, j) => {
        const key = `p${i}-${j}`
        if (raw.trim() === '') {
          rows.push(<Text key={key}> </Text>)
          return
        }
        const heading = /^(#{1,6})\s+(.*)$/.exec(raw)
        const item = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/.exec(raw)
        let indent = 0
        let marker = ''
        let body = raw
        let bold = false
        if (heading !== null) {
          body = heading[2] ?? ''
          bold = true
        } else if (item !== null) {
          indent = (item[1] ?? '').length
          marker = /^\d/.test(item[2] ?? '') ? `${item[2]} ` : '- '
          body = item[3] ?? ''
        }
        rows.push(
          <Box key={key} paddingLeft={indent}>
            <Text bold={bold}>
              {marker}
              {spans(body).map((s, k) => (
                <Text key={`${key}-${k}`} color={s.code ? INLINE_CODE : undefined} bold={bold || s.bold} italic={s.italic}>
                  {s.text}
                </Text>
              ))}
            </Text>
          </Box>,
        )
      })
    })
    return <Box flexDirection="column">{rows}</Box>
  })
}
