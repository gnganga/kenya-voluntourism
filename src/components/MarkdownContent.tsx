import ReactMarkdown from 'react-markdown'

type Props = {
  markdown: string | null | undefined
  className?: string
}

export function MarkdownContent({ markdown, className = '' }: Props) {
  if (!markdown?.trim()) return null
  return (
    <div className={`md-prose ${className}`.trim()}>
      <ReactMarkdown>{markdown}</ReactMarkdown>
    </div>
  )
}
