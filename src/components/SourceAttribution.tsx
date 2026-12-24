import { BookOpen, ExternalLink } from 'lucide-react'
import { getExamPostLinks, type AttributionItemKind } from '../lib/references'
import type { SourceReference } from '../types'

interface SourceAttributionProps {
  source?: SourceReference
  examYears?: string[]
  itemKind?: AttributionItemKind
}

export function SourceAttribution({ source, examYears, itemKind }: SourceAttributionProps) {
  const postLinks = getExamPostLinks(examYears, itemKind)
  if (!source && postLinks.length === 0) {
    return null
  }

  return (
    <div className="source-meta" onClick={(e) => e.stopPropagation()}>
      <div className="source-meta-row">
        <BookOpen aria-hidden="true" className="source-meta-icon" size={12} />
        <span className="source-meta-label">出处定位：</span>
        {source?.textbook ? (
          <span className="source-meta-item">{source.textbook}</span>
        ) : null}
        {source?.textbook && source?.topic ? (
          <span aria-hidden="true" className="source-meta-sep">
            ·
          </span>
        ) : null}
        {source?.topic ? (
          <span className="source-meta-item">专题：{source.topic}</span>
        ) : null}
        {source?.notes ? (
          <>
            {(source?.textbook || source?.topic) ? (
              <span aria-hidden="true" className="source-meta-sep">
                ·
              </span>
            ) : null}
            <span className="source-meta-item">核校：{source.notes}</span>
          </>
        ) : null}
      </div>

      {postLinks.length > 0 ? (
        <div className="source-post-links">
          <span className="source-meta-label">真题原帖：</span>
          {postLinks.map((post) => (
            <a
              className="source-post-link mono"
              href={post.url}
              key={`${post.yearTag}-${post.url}`}
              onClick={(e) => e.stopPropagation()}
              rel="noreferrer"
              target="_blank"
              title={`${post.term}（${post.author}）CC98 回忆原帖`}
            >
              <span>{post.yearTag}</span>
              <ExternalLink aria-hidden="true" size={10} />
            </a>
          ))}
        </div>
      ) : null}
    </div>
  )
}
