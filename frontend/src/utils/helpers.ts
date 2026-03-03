/**
 * Utility helper functions
 */

import type { Entity, EntityType } from '@types/index'

/**
 * Get color for entity type visualization
 */
export const getEntityColor = (entityType: EntityType): string => {
  const colorMap: Record<EntityType, string> = {
    PERSON: 'bg-blue-100 text-blue-900 border-blue-300',
    CCCD: 'bg-red-100 text-red-900 border-red-300',
    CMND: 'bg-orange-100 text-orange-900 border-orange-300',
    PHONE_NUMBER: 'bg-green-100 text-green-900 border-green-300',
    EMAIL_ADDRESS: 'bg-purple-100 text-purple-900 border-purple-300',
    LEGAL_CASE_ID: 'bg-pink-100 text-pink-900 border-pink-300'
  }
  return colorMap[entityType] || 'bg-gray-100 text-gray-900 border-gray-300'
}

/**
 * Get badge color for entity stats
 */
export const getEntityBadgeColor = (entityType: EntityType): string => {
  const colorMap: Record<EntityType, string> = {
    PERSON: 'bg-blue-500',
    CCCD: 'bg-red-500',
    CMND: 'bg-orange-500',
    PHONE_NUMBER: 'bg-green-500',
    EMAIL_ADDRESS: 'bg-purple-500',
    LEGAL_CASE_ID: 'bg-pink-500'
  }
  return colorMap[entityType] || 'bg-gray-500'
}

/**
 * Get Vietnamese label for entity type
 */
export const getEntityLabel = (entityType: EntityType): string => {
  const labelMap: Record<EntityType, string> = {
    PERSON: 'Người',
    CCCD: 'CCCD',
    CMND: 'CMND',
    PHONE_NUMBER: 'Điện thoại',
    EMAIL_ADDRESS: 'Email',
    LEGAL_CASE_ID: 'Vụ án'
  }
  return labelMap[entityType] || entityType
}

/**
 * Highlight entities in text
 */
export const highlightEntities = (text: string, entities: Entity[]): JSX.Element[] => {
  if (!entities.length) {
    return [<span key="0">{text}</span>]
  }

  const result: JSX.Element[] = []
  let lastIndex = 0

  // Sort entities by start position
  const sortedEntities = [...entities].sort((a, b) => a.start - b.start)

  sortedEntities.forEach((entity, index) => {
    const { start, end, entity: entityType } = entity

    // Add text before highlight
    if (start > lastIndex) {
      result.push(
        <span key={`text-${lastIndex}`}>
          {text.substring(lastIndex, start)}
        </span>
      )
    }

    // Add highlighted entity
    const colorClass = getEntityColor(entityType)
    result.push(
      <span
        key={`entity-${index}`}
        className={`px-2 py-1 rounded border ${colorClass} font-medium cursor-help`}
        title={`${getEntityLabel(entityType)} (${entityType})`}
      >
        {text.substring(start, end)}
      </span>
    )

    lastIndex = end
  })

  // Add remaining text
  if (lastIndex < text.length) {
    result.push(
      <span key={`text-${lastIndex}`}>
        {text.substring(lastIndex)}
      </span>
    )
  }

  return result
}

/**
 * Group entities by type and count them
 */
export const groupEntitiesByType = (
  entities: Entity[]
): Record<EntityType, number> => {
  const grouped: Record<EntityType, number> = {
    PERSON: 0,
    CCCD: 0,
    CMND: 0,
    PHONE_NUMBER: 0,
    EMAIL_ADDRESS: 0,
    LEGAL_CASE_ID: 0
  }

  entities.forEach((entity) => {
    grouped[entity.entity]++
  })

  return grouped
}

/**
 * Format number with commas
 */
export const formatNumber = (num: number): string => {
  return num.toLocaleString('en-US')
}

/**
 * Format time in milliseconds
 */
export const formatTime = (ms: number): string => {
  if (ms < 1000) {
    return `${Math.round(ms)}ms`
  }
  return `${(ms / 1000).toFixed(2)}s`
}

/**
 * Validate text input
 */
export const validateText = (text: string, maxLength: number = 100000): string | null => {
  if (!text || !text.trim()) {
    return 'Text cannot be empty'
  }
  if (text.length > maxLength) {
    return `Text exceeds maximum length of ${maxLength} characters`
  }
  return null
}

/**
 * Copy text to clipboard
 */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/**
 * Export data as JSON
 */
export const exportAsJSON = (data: any, filename: string = 'data.json'): void => {
  const jsonString = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonString], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

/**
 * Debounce function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout

  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}

/**
 * Check if text contains Vietnamese characters
 */
export const isVietnameseText = (text: string): boolean => {
  const vietnameseRegex = /[\u0300-\u036F\u1E00-\u1EFF]/
  return vietnameseRegex.test(text)
}
