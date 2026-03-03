/**
 * Header Component - Application header
 */

import React from 'react'
import type { ConfigResponse } from '@types/index'

interface HeaderProps {
  config?: ConfigResponse
  isLoading?: boolean
}

export const Header: React.FC<HeaderProps> = ({ config, isLoading = false }) => {
  return (
    <header className="bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-white bg-opacity-20 p-2 rounded-lg">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold">Presidio Vietnamese Data Filter</h1>
              <p className="text-primary-100 text-sm mt-1">
                Phát hiện và ẩn dữ liệu nhạy cảm tiếng Việt
              </p>
            </div>
          </div>

          {/* Status */}
          {config && !isLoading && (
            <div className="text-right text-sm bg-white bg-opacity-10 px-4 py-2 rounded-lg">
              <div className="flex items-center gap-2 justify-end">
                <span className="inline-block w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                <span>API v{config.api_version}</span>
              </div>
              <div className="text-primary-100 text-xs mt-1">Connected to server</div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
