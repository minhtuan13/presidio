/**
 * Type definitions for Presidio Vietnamese API
 */

export type OperatorType = 'mask' | 'replace' | 'hash' | 'redact'

export type EntityType =
  | 'PERSON'
  | 'CCCD'
  | 'CMND'
  | 'PHONE_NUMBER'
  | 'EMAIL_ADDRESS'
  | 'LEGAL_CASE_ID'

export interface Entity {
  entity: EntityType
  text: string
  start: number
  end: number
  score: number
}

export interface AnalyzeRequest {
  text: string
  entities?: EntityType[]
  language?: string
  score_threshold?: number
}

export interface AnalyzeResponse {
  text: string
  entities: Entity[]
  entity_count: number
  processing_time_ms: number
}

export interface AnonymizeRequest {
  text: string
  entities?: EntityType[]
  operators?: Record<EntityType, OperatorType>
  language?: string
}

export interface AnonymizeResponse {
  original_text: string
  anonymized_text: string
  entities_detected: number
  processing_time_ms: number
}

export interface HealthResponse {
  status: string
  version: string
  uptime_seconds: number
}

export interface ConfigResponse {
  api_title: string
  api_version: string
  enabled_entities: EntityType[]
  spacy_model: string
  confidence_threshold: number
  max_text_length: number
  default_operator: OperatorType
}

export interface ApiError {
  detail: string
}

export interface AnalysisState {
  text: string
  entities: Entity[]
  isLoading: boolean
  error: string | null
}

export interface AnonymizationState {
  originalText: string
  anonymizedText: string
  entitiesDetected: number
  operators: Record<EntityType, OperatorType>
  isLoading: boolean
  error: string | null
}
