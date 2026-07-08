/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Base error class for CEDA API client operations.
 */
export class CedaError extends Error {
  constructor(
    message: string,
    public readonly statusCode?: number,
    public readonly responseText?: string
  ) {
    super(message);
    this.name = "CedaError";
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * Thrown when the CEDA API returns a 401 Unauthorized response.
 */
export class CedaUnauthorizedError extends CedaError {
  constructor(message = "Unauthorized: Invalid or missing CEDA API Key.", responseText?: string) {
    super(message, 401, responseText);
    this.name = "CedaUnauthorizedError";
  }
}

/**
 * Thrown when the CEDA API returns a 403 Forbidden response.
 */
export class CedaForbiddenError extends CedaError {
  constructor(message = "Forbidden: Access denied to CEDA API resource.", responseText?: string) {
    super(message, 403, responseText);
    this.name = "CedaForbiddenError";
  }
}

/**
 * Thrown when the CEDA API returns a 404 Not Found response.
 */
export class CedaNotFoundError extends CedaError {
  constructor(message = "Not Found: The requested CEDA resource could not be found.", responseText?: string) {
    super(message, 404, responseText);
    this.name = "CedaNotFoundError";
  }
}

/**
 * Thrown when the CEDA API returns a 429 Too Many Requests response.
 */
export class CedaRateLimitError extends CedaError {
  constructor(message = "Rate Limit Exceeded: Too many requests to the CEDA API.", responseText?: string) {
    super(message, 429, responseText);
    this.name = "CedaRateLimitError";
  }
}

/**
 * Thrown when the CEDA API returns a 500 Internal Server Error response.
 */
export class CedaInternalServerError extends CedaError {
  constructor(message = "Internal Server Error: CEDA API encountered an internal issue.", responseText?: string) {
    super(message, 500, responseText);
    this.name = "CedaInternalServerError";
  }
}

/**
 * Thrown when the CEDA API returns any other unsuccessful HTTP status.
 */
export class CedaHttpError extends CedaError {
  constructor(statusCode: number, message: string, responseText?: string) {
    super(message, statusCode, responseText);
    this.name = "CedaHttpError";
  }
}

export interface CedaFetchParams {
  state?: string;
  district?: string;
  commodity?: string;
}

export interface CedaMarketRecord {
  state?: string;
  district?: string;
  market?: string;
  commodity?: string;
  variety?: string;
  grade?: string;
  arrival_date?: string;
  min_price?: number | string;
  max_price?: number | string;
  modal_price?: number | string;
  [key: string]: any;
}

export type CedaMarketResponse = CedaMarketRecord[] | {
  records?: CedaMarketRecord[];
  [key: string]: any;
};

/**
 * Dedicated API client to fetch market data from the CEDA API.
 * Uses CEDA_API_KEY from import.meta.env.
 */
export class CedaService {
  private static readonly ENDPOINT = "https://api.ceda.ashoka.edu.in/agmarknet/api/v1/prices";

  /**
   * Retrieves the CEDA API Key from import.meta.env as requested,
   * with robust fallbacks to support client/server environments.
   */
  private static getApiKey(): string | undefined {
    const metaEnv = (import.meta as any).env;
    if (metaEnv) {
      if (metaEnv.CEDA_API_KEY) {
        return metaEnv.CEDA_API_KEY;
      }
      if (metaEnv.VITE_CEDA_API_KEY) {
        return metaEnv.VITE_CEDA_API_KEY;
      }
    }
    
    // Server-side fallback if process is defined
    if (typeof process !== "undefined" && process.env && process.env.CEDA_API_KEY) {
      return process.env.CEDA_API_KEY;
    }
    
    return undefined;
  }

  /**
   * Fetches market data directly from the CEDA API without fallbacks.
   */
  static async fetchMarketData(params: CedaFetchParams): Promise<CedaMarketResponse> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new CedaError("CEDA_API_KEY is not defined in the environment variables.");
    }

    const queryParts: string[] = [];
    if (params.state) {
      queryParts.push(`state=${encodeURIComponent(params.state)}`);
    }
    if (params.district) {
      queryParts.push(`district=${encodeURIComponent(params.district)}`);
    }
    if (params.commodity) {
      queryParts.push(`commodity=${encodeURIComponent(params.commodity)}`);
    }
    
    // Maximizes compatibility with the CEDA endpoints by appending the key to query
    queryParts.push(`api_key=${encodeURIComponent(apiKey)}`);

    const requestUrl = `${this.ENDPOINT}?${queryParts.join("&")}`;

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${apiKey}`,
      "x-api-key": apiKey,
      "X-CEDA-API-KEY": apiKey,
    };

    let response: Response;
    try {
      response = await fetch(requestUrl, {
        method: "GET",
        headers,
      });
    } catch (fetchErr: any) {
      throw new CedaError(`Network connectivity failure while reaching CEDA API: ${fetchErr?.message || String(fetchErr)}`);
    }

    if (!response.ok) {
      const errorText = await response.text();
      
      switch (response.status) {
        case 401:
          throw new CedaUnauthorizedError(`CEDA API responded with HTTP 401 (Unauthorized): ${errorText || "Invalid credentials."}`, errorText);
        case 403:
          throw new CedaForbiddenError(`CEDA API responded with HTTP 403 (Forbidden): ${errorText || "Access denied."}`, errorText);
        case 404:
          throw new CedaNotFoundError(`CEDA API responded with HTTP 404 (Not Found): ${errorText || "Resource not found."}`, errorText);
        case 429:
          throw new CedaRateLimitError(`CEDA API responded with HTTP 429 (Too Many Requests / Rate Limit Exceeded): ${errorText || "Rate limit hit."}`, errorText);
        case 500:
          throw new CedaInternalServerError(`CEDA API responded with HTTP 500 (Internal Server Error): ${errorText || "Server error."}`, errorText);
        default:
          throw new CedaHttpError(response.status, `CEDA API responded with HTTP ${response.status}: ${errorText}`, errorText);
      }
    }

    try {
      return await response.json() as CedaMarketResponse;
    } catch (parseErr: any) {
      throw new CedaError(`Failed to parse successful CEDA API response as JSON: ${parseErr?.message || String(parseErr)}`);
    }
  }
}

/**
 * Standalone typed function to fetch market data from the CEDA API.
 * Includes comprehensive error handling and no fallback mechanisms.
 * 
 * @param params Query parameters including state, district, and commodity.
 * @returns Parsed typed market response from CEDA API.
 */
export async function fetchMarketData(params: CedaFetchParams): Promise<CedaMarketResponse> {
  return CedaService.fetchMarketData(params);
}

/**
 * Standalone typed function to fetch market data from the CEDA API (CEDA specific alias).
 */
export async function fetchCedaMarketData(params: CedaFetchParams): Promise<CedaMarketResponse> {
  return CedaService.fetchMarketData(params);
}
