/**
 * Presidio API Client
 *
 * Handles all HTTP communication with the Presidio Vietnamese Data Filter API
 */

import axios, { AxiosInstance, AxiosError } from 'axios'
import type {
  AnalyzeRequest,
  AnalyzeResponse,
  AnonymizeRequest,
  AnonymizeResponse,
  HealthResponse,
  ConfigResponse,
  ApiError
} from '@types/index'

class PresidioClient {
  private baseURL: string
  private client: AxiosInstance
  private timeout: number

  constructor(baseURL: string = 'http://localhost:8000', timeout: number = 30000) {
    this.baseURL = baseURL
    this.timeout = timeout

    this.client = axios.create({
      baseURL,
      timeout,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    })

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error: AxiosError<ApiError>) => {
        if (error.response?.data?.detail) {
          return Promise.reject(new Error(error.response.data.detail))
        }
        if (error.message) {
          return Promise.reject(new Error(error.message))
        }
        return Promise.reject(new Error('Unknown error occurred'))
      }
    )
  }

  /**
   * Check API health status
   */
  async health(): Promise<HealthResponse> {
    const { data } = await this.client.get<HealthResponse>('/health')
    return data
  }

  /**
   * Get API configuration
   */
  async getConfig(): Promise<ConfigResponse> {
    const { data } = await this.client.get<ConfigResponse>('/config')
    return data
  }

  /**
   * Analyze text for sensitive entities
   */
  async analyze(request: AnalyzeRequest): Promise<AnalyzeResponse> {
    const { data } = await this.client.post<AnalyzeResponse>('/analyze', request)
    return data
  }

  /**
   * Anonymize text by replacing detected entities
   */
  async anonymize(request: AnonymizeRequest): Promise<AnonymizeResponse> {
    const { data } = await this.client.post<AnonymizeResponse>('/anonymize', request)
    return data
  }

  /**
   * Batch analyze multiple texts
   */
  async analyzeBatch(texts: string[]): Promise<AnalyzeResponse[]> {
    const results = await Promise.all(
      texts.map((text) => this.analyze({ text }))
    )
    return results
  }

  /**
   * Batch anonymize multiple texts
   */
  async anonymizeBatch(
    texts: string[],
    operators?: Record<string, string>
  ): Promise<AnonymizeResponse[]> {
    const results = await Promise.all(
      texts.map((text) =>
        this.anonymize({
          text,
          operators: operators as any
        })
      )
    )
    return results
  }
}

// Create and export singleton instance
const apiClient = new PresidioClient(
  import.meta.env.VITE_API_URL || 'http://localhost:8000',
  parseInt(import.meta.env.VITE_API_TIMEOUT || '30000')
)

export default apiClient
export { PresidioClient }
