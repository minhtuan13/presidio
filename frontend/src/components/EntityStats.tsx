/**
 * EntityStats Component - Display entity detection statistics
 */

import React from 'react'
import type { Entity, EntityType } from '@types/index'
import { groupEntitiesByType, getEntityLabel, getEntityBadgeColor } from '@utils/helpers'

interface EntityStatsProps {
  entities: Entity[]
  processingTime?: number
}

export const EntityStats: React.FC<EntityStatsProps> = ({ entities, processingTime }) => {
  const grouped = groupEntitiesByType(entities)
  const totalEntities = entities.length

  // Get non-zero entity types
  const activeEntities = (Object.entries(grouped) as [EntityType, number][]).filter(
    ([_, count]) => count > 0
  )

  if (totalEntities === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gradient-to-br from-primary-50 to-primary-100 rounded-lg p-4 border border-primary-200">
          <div className="text-sm font-medium text-primary-700">Tổng Entity</div>
          <div className="text-3xl font-bold text-primary-900 mt-2">{totalEntities}</div>
        </div>

        {processingTime !== undefined && (
          <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg p-4 border border-amber-200">
            <div className="text-sm font-medium text-amber-700">Thời gian xử lý</div>
            <div className="text-3xl font-bold text-amber-900 mt-2">
              {processingTime < 1000 ? `${Math.round(processingTime)}ms` : `${(processingTime / 1000).toFixed(2)}s`}
            </div>
          </div>
        )}
      </div>

      {/* Entity Types Breakdown */}
      {activeEntities.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Phân loại Entity:</h3>
          <div className="space-y-2">
            {activeEntities.map(([entityType, count]) => (
              <div key={entityType} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className={`${getEntityBadgeColor(entityType)} text-white text-xs font-bold py-1 px-3 rounded-full`}>
                    {count}
                  </span>
                  <span className="font-medium text-gray-700">{getEntityLabel(entityType)}</span>
                  <span className="text-xs text-gray-500">({entityType})</span>
                </div>
                {/* Progress bar */}
                <div className="h-1 flex-1 ml-4 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${getEntityBadgeColor(entityType)} transition-all`}
                    style={{ width: `${(count / totalEntities) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
