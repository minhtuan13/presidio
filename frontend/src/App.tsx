/**
 * Main App Component
 *
 * Presidio Vietnamese Data Filter - Frontend Application
 */

import React, { useState } from 'react'
import { Header, Footer, TextInput, EntityStats, ResultViewer, Alert } from '@components/index'
import { usePresidio } from '@hooks/index'
import type { OperatorType, EntityType } from '@types/index'

function App() {
  const {
    text,
    entities,
    isAnalyzing,
    analysisError,
    anonymizedText,
    entitiesAnonymized,
    isAnonymizing,
    anonymizationError,
    config,
    isLoadingConfig,
    configError,
    setText,
    analyze,
    anonymize,
    reset,
    fetchConfig
  } = usePresidio()

  const [selectedOperator, setSelectedOperator] = useState<OperatorType>('mask')
  const [activeTab, setActiveTab] = useState<'analyze' | 'anonymize'>('analyze')
  const [dismissedErrors, setDismissedErrors] = useState<Set<string>>(new Set())

  const handleAnalyze = async () => {
    setDismissedErrors(new Set())
    setActiveTab('analyze')
    await analyze()
  }

  const handleAnonymize = async () => {
    setDismissedErrors(new Set())
    setActiveTab('anonymize')
    const operators: Record<EntityType, OperatorType> = {
      PERSON: selectedOperator,
      CCCD: selectedOperator,
      CMND: selectedOperator,
      PHONE_NUMBER: selectedOperator,
      EMAIL_ADDRESS: selectedOperator,
      LEGAL_CASE_ID: selectedOperator
    }
    await anonymize(operators)
  }

  const handleDismissError = (key: string) => {
    const newDismissed = new Set(dismissedErrors)
    newDismissed.add(key)
    setDismissedErrors(newDismissed)
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <Header config={config} isLoading={isLoadingConfig} />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 py-8">
        {/* Global Errors */}
        {configError && !dismissedErrors.has('config') && (
          <div className="mb-6">
            <Alert
              type="error"
              title="Connection Error"
              message={`Failed to connect to API: ${configError}`}
              onClose={() => handleDismissError('config')}
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Input */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <TextInput
                value={text}
                onChange={setText}
                onAnalyze={handleAnalyze}
                onAnonymize={handleAnonymize}
                isAnalyzing={isAnalyzing}
                isAnonymizing={isAnonymizing}
                selectedOperator={selectedOperator}
                onOperatorChange={setSelectedOperator}
                maxLength={config?.max_text_length || 100000}
              />
            </div>

            {/* Reset Button */}
            {(text || entities.length > 0 || anonymizedText) && (
              <button
                onClick={reset}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors font-medium"
              >
                Reset All
              </button>
            )}
          </div>

          {/* Right Column - Stats */}
          <div className="space-y-6">
            {/* Status Card */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Status</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Text Length:</span>
                  <span className="font-medium text-gray-900">
                    {text.length}
                    {config && (
                      <span className="text-gray-500"> / {config.max_text_length}</span>
                    )}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Entities Found:</span>
                  <span className="font-medium text-gray-900">{entities.length}</span>
                </div>
                {anonymizedText && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">Anonymized:</span>
                    <span className="font-medium text-green-600">✓</span>
                  </div>
                )}
              </div>
            </div>

            {/* Entity Stats */}
            {entities.length > 0 && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <EntityStats entities={entities} processingTime={0} />
              </div>
            )}

            {/* Enabled Entities */}
            {config && (
              <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Enabled Entities</h3>
                <div className="flex flex-wrap gap-2">
                  {config.enabled_entities.map((entity) => (
                    <span
                      key={entity}
                      className="px-2 py-1 bg-primary-100 text-primary-700 text-xs font-medium rounded"
                    >
                      {entity}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results Section */}
        {(text && entities.length > 0) || anonymizedText ? (
          <div className="mt-12">
            <div className="flex gap-4 mb-6 border-b border-gray-200">
              <button
                onClick={() => setActiveTab('analyze')}
                className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                  activeTab === 'analyze'
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                    />
                  </svg>
                  Analysis Results
                </span>
              </button>
              {anonymizedText && (
                <button
                  onClick={() => setActiveTab('anonymize')}
                  className={`px-4 py-3 font-medium border-b-2 transition-colors ${
                    activeTab === 'anonymize'
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-4.803m5.596-3.856a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    Anonymized Results
                  </span>
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-8">
              {/* Analysis Results */}
              {activeTab === 'analyze' && entities.length > 0 && (
                <div className="space-y-6">
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                    <ResultViewer
                      title="Analyzed Text with Highlighted Entities"
                      text={text}
                      entities={entities}
                      showEntityHighlight={true}
                    />
                  </div>

                  {/* Entity Details */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Detected Entities</h3>
                    <div className="space-y-3">
                      {entities.map((entity, idx) => (
                        <div key={idx} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-bold bg-primary-500 text-white px-2 py-1 rounded">
                                  {entity.entity}
                                </span>
                                <span className="text-xs text-gray-500">Score: {(entity.score * 100).toFixed(1)}%</span>
                              </div>
                              <p className="text-sm font-mono bg-white px-2 py-1 rounded border border-gray-200 break-all">
                                {entity.text}
                              </p>
                            </div>
                            <div className="text-xs text-gray-500 text-right flex-shrink-0">
                              Pos: {entity.start}-{entity.end}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Anonymization Results */}
              {activeTab === 'anonymize' && anonymizedText && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                      <ResultViewer
                        title="Original Text"
                        text={text}
                        entities={entities}
                        showEntityHighlight={true}
                      />
                    </div>
                    <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                      <ResultViewer
                        title="Anonymized Text"
                        text={anonymizedText}
                        showEntityHighlight={false}
                      />
                    </div>
                  </div>

                  {/* Comparison Stats */}
                  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Anonymization Summary</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-blue-50 rounded-lg p-4">
                        <div className="text-sm text-blue-600 font-medium">Original Length</div>
                        <div className="text-2xl font-bold text-blue-900 mt-2">{text.length}</div>
                      </div>
                      <div className="bg-green-50 rounded-lg p-4">
                        <div className="text-sm text-green-600 font-medium">Anonymized Length</div>
                        <div className="text-2xl font-bold text-green-900 mt-2">{anonymizedText.length}</div>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-4">
                        <div className="text-sm text-purple-600 font-medium">Entities Updated</div>
                        <div className="text-2xl font-bold text-purple-900 mt-2">{entitiesAnonymized}</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : null}

        {/* Error Messages */}
        <div className="mt-8 space-y-4">
          {analysisError && activeTab === 'analyze' && !dismissedErrors.has('analysis') && (
            <Alert
              type="error"
              title="Analysis Error"
              message={analysisError}
              onClose={() => handleDismissError('analysis')}
            />
          )}
          {anonymizationError && activeTab === 'anonymize' && !dismissedErrors.has('anonymization') && (
            <Alert
              type="error"
              title="Anonymization Error"
              message={anonymizationError}
              onClose={() => handleDismissError('anonymization')}
            />
          )}
        </div>

        {/* Empty State */}
        {!text && entities.length === 0 && !anonymizedText && (
          <div className="mt-12 text-center py-12 bg-gradient-to-b from-white to-gray-50 rounded-xl border border-gray-200">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data Yet</h3>
            <p className="text-gray-600">
              Enter some Vietnamese text in the text area and click "Analyze" or "Anonymize" to get started.
            </p>
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  )
}

export default App
