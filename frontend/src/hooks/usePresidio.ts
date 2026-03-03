/**
 * Custom hook for Presidio API operations
 *
 * Manages state and logic for analyzing and anonymizing text
 */

import { useState, useCallback, useEffect } from 'react'
import apiClient from '@api/presidioClient'
import type {
  Entity,
  OperatorType,
  EntityType,
  AnalyzeResponse,
  AnonymizeResponse,
  ConfigResponse
} from '@types/index'

interface UsePresidioResult {
  // Analysis state
  text: string
  entities: Entity[]
  isAnalyzing: boolean
  analysisError: string | null

  // Anonymization state
  anonymizedText: string
  entitiesAnonymized: number
  isAnonymizing: boolean
  anonymizationError: string | null

  // Config state
  config: ConfigResponse | null
  isLoadingConfig: boolean
  configError: string | null

  // Methods
  setText: (text: string) => void
  analyze: () => Promise<void>
  anonymize: (operators: Record<EntityType, OperatorType>) => Promise<void>
  reset: () => void
  fetchConfig: () => Promise<void>
}

export const usePresidio = (): UsePresidioResult => {
  // Analysis state
  const [text, setText] = useState<string>('')
  const [entities, setEntities] = useState<Entity[]>([])
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [analysisError, setAnalysisError] = useState<string | null>(null)

  // Anonymization state
  const [anonymizedText, setAnonymizedText] = useState<string>('')
  const [entitiesAnonymized, setEntitiesAnonymized] = useState(0)
  const [isAnonymizing, setIsAnonymizing] = useState(false)
  const [anonymizationError, setAnonymizationError] = useState<string | null>(null)

  // Config state
  const [config, setConfig] = useState<ConfigResponse | null>(null)
  const [isLoadingConfig, setIsLoadingConfig] = useState(false)
  const [configError, setConfigError] = useState<string | null>(null)

  /**
   * Fetch API configuration on mount
   */
  useEffect(() => {
    fetchConfig()
  }, [])

  /**
   * Analyze text for entities
   */
  const analyze = useCallback(async () => {
    if (!text.trim()) {
      setAnalysisError('Please enter some text to analyze')
      return
    }

    setIsAnalyzing(true)
    setAnalysisError(null)

    try {
      const response: AnalyzeResponse = await apiClient.analyze({
        text,
        language: 'vi'
      })

      setEntities(response.entities)
      setAnonymizedText('')
      setEntitiesAnonymized(0)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Analysis failed'
      setAnalysisError(errorMessage)
      setEntities([])
    } finally {
      setIsAnalyzing(false)
    }
  }, [text])

  /**
   * Anonymize text based on detected entities
   */
  const anonymize = useCallback(
    async (operators: Record<EntityType, OperatorType>) => {
      if (!text.trim()) {
        setAnonymizationError('Please enter some text to anonymize')
        return
      }

      setIsAnonymizing(true)
      setAnonymizationError(null)

      try {
        // First analyze if not already done
        let entitiesToAnonymize = entities
        if (entitiesToAnonymize.length === 0) {
          const analysisResponse = await apiClient.analyze({
            text,
            language: 'vi'
          })
          entitiesToAnonymize = analysisResponse.entities
          setEntities(analysisResponse.entities)
        }

        // Then anonymize
        const response: AnonymizeResponse = await apiClient.anonymize({
          text,
          operators,
          language: 'vi'
        })

        setAnonymizedText(response.anonymized_text)
        setEntitiesAnonymized(response.entities_detected)
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Anonymization failed'
        setAnonymizationError(errorMessage)
        setAnonymizedText('')
      } finally {
        setIsAnonymizing(false)
      }
    },
    [text, entities]
  )

  /**
   * Fetch API configuration
   */
  const fetchConfig = useCallback(async () => {
    setIsLoadingConfig(true)
    setConfigError(null)

    try {
      const response = await apiClient.getConfig()
      setConfig(response)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to load configuration'
      setConfigError(errorMessage)
    } finally {
      setIsLoadingConfig(false)
    }
  }, [])

  /**
   * Reset all state
   */
  const reset = useCallback(() => {
    setText('')
    setEntities([])
    setAnonymizedText('')
    setEntitiesAnonymized(0)
    setAnalysisError(null)
    setAnonymizationError(null)
  }, [])

  return {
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
  }
}
