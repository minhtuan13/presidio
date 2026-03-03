/**
 * ResultViewer Component - Display analysis and anonymization results
 */

import React, { useState } from 'react'
import type { Entity } from '@types/index'
import { highlightEntities, copyToClipboard, exportAsJSON } from '@utils/helpers'

interface ResultViewerProps {
  title: string
  text: string
  entities?: Entity[]
  processingTime?: number
  showEntityHighlight?: boolean
}

export const ResultViewer: React.FC<ResultViewerProps> = ({
  title,
  text,
  entities = [],
  processingTime,
  showEntityHighlight = true
}) => {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const success = await copyToClipboard(text)
    if (success) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleExport = () => {
    exportAsJSON(
      {
        text,
        entities,
        timestamp: new Date().toISOString()
      },
      `result-${Date.now()}.json`
    )
  }

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="text-sm px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors flex items-center gap-1"
            title="Copy to clipboard"
          >
            {copied ? (
              <>
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
                Copied
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                Copy
              </>
            )}
          </button>
          {entities.length > 0 && (
            <button
              onClick={handleExport}
              className="text-sm px-3 py-1 rounded bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors flex items-center gap-1"
              title="Export as JSON"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Export
            </button>
          )}
        </div>
      </div>

      {/* Content Box */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        {showEntityHighlight && entities.length > 0 ? (
          <div className="text-base leading-relaxed text-gray-800 break-words">
            {highlightEntities(text, entities).map((element, idx) => (
              <React.Fragment key={idx}>{element}</React.Fragment>
            ))}
          </div>
        ) : (
          <div className="text-base leading-relaxed text-gray-800 break-words whitespace-pre-wrap">
            {text}
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="flex justify-between items-center text-sm text-gray-600">
        <div>
          <span>{text.length}</span> characters
          {entities.length > 0 && <span> • {entities.length} entities</span>}
        </div>
        {processingTime !== undefined && (
          <div className="text-xs text-gray-500">
            {processingTime < 1000 ? `${Math.round(processingTime)}ms` : `${(processingTime / 1000).toFixed(2)}s`}
          </div>
        )}
      </div>
    </div>
  )
}
