export interface CompressionResult {
  bytes: Uint8Array | Buffer
  contentType: string
  fileName: string
  meta?: {
    strategy: string
    engine: string
  }
}

export interface CompressionCapabilities {
  image: {
    engine: string
    deployable: boolean
  }
  pdf: {
    engine: string
    deployable: boolean
    fallbackChain: string[]
  }
}
