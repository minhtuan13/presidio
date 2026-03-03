/**
 * TextInput Component - Main text input area
 */

import React from 'react'
import type { EntityType, OperatorType } from '@types/index'

interface TextInputProps {
  value: string
  onChange: (value: string) => void
  onAnalyze: () => void
  onAnonymize: (operators: Record<EntityType, OperatorType>) => void
  isAnalyzing: boolean
  isAnonymizing: boolean
  selectedOperator: OperatorType
  onOperatorChange: (operator: OperatorType) => void
  maxLength?: number
}

export const TextInput: React.FC<TextInputProps> = ({
  value,
  onChange,
  onAnalyze,
  onAnonymize,
  isAnalyzing,
  isAnonymizing,
  selectedOperator,
  onOperatorChange,
  maxLength = 100000
}) => {
  const charCount = value.length
  const charPercentage = (charCount / maxLength) * 100
  const isNearLimit = charPercentage > 90

  const handleAnonymize = () => {
    const operators: Record<EntityType, OperatorType> = {
      PERSON: selectedOperator,
      CCCD: selectedOperator,
      CMND: selectedOperator,
      PHONE_NUMBER: selectedOperator,
      EMAIL_ADDRESS: selectedOperator,
      LEGAL_CASE_ID: selectedOperator
    }
    onAnonymize(operators)
  }

  return (
    <div className="space-y-4">
      {/* Operator Selector */}
      <div className="flex gap-4 items-center">
        <label htmlFor="operator" className="font-medium text-gray-700">
          Operator:
        </label>
        <select
          id="operator"
          value={selectedOperator}
          onChange={(e) => onOperatorChange(e.target.value as OperatorType)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
        >
          <option value="mask">Mask (*)</option>
          <option value="replace">[ENTITY]</option>
          <option value="hash">Hash</option>
          <option value="redact">Redact</option>
        </select>
      </div>

      {/* Text Area */}
      <div>
        <label htmlFor="text" className="block font-medium text-gray-700 mb-2">
          Nội dung cần phân tích:
        </label>
        <textarea
          id="text"
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, maxLength))}
          disabled={isAnalyzing || isAnonymizing}
          placeholder="Nhập nội dung cần phân tích dữ liệu nhạy cảm..."
          rows={8}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none disabled:bg-gray-50 disabled:text-gray-500"
        />

        {/* Character Counter */}
        <div className="mt-2 flex justify-between items-center text-sm">
          <div className="text-gray-600">
            {charCount} / {maxLength.toLocaleString()} characters
          </div>
          <div className="flex-1 ml-4 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                isNearLimit ? 'bg-red-500' : 'bg-primary-500'
              }`}
              style={{ width: `${Math.min(charPercentage, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <button
          onClick={onAnalyze}
          disabled={!value.trim() || isAnalyzing || isAnonymizing}
          className="flex-1 bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {isAnalyzing ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Đang phân tích...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              Phân tích
            </>
          )}
        </button>

        <button
          onClick={handleAnonymize}
          disabled={!value.trim() || isAnalyzing || isAnonymizing}
          className="flex-1 bg-emerald-500 hover:bg-emerald-600 disabled:bg-gray-300 text-white font-medium py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {isAnonymizing ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              Đang ẩn dữ liệu...
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
              Ẩn dữ liệu
            </>
          )}
        </button>
      </div>
    </div>
  )
}
