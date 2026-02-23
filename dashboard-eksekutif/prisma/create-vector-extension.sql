-- Enable pgvector extension (keep for future use)
CREATE EXTENSION IF NOT EXISTS vector;

-- Document chunks table for Knowledge Base
CREATE TABLE IF NOT EXISTS document_chunks (
    id TEXT PRIMARY KEY,
    dataset_id TEXT NOT NULL,
    resource_id TEXT NOT NULL,
    content TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}',
    embedding vector(768),
    search_vector tsvector,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    
    CONSTRAINT fk_chunk_dataset FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE,
    CONSTRAINT fk_chunk_resource FOREIGN KEY (resource_id) REFERENCES resources(id) ON DELETE CASCADE
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_chunks_dataset_id ON document_chunks(dataset_id);
CREATE INDEX IF NOT EXISTS idx_chunks_resource_id ON document_chunks(resource_id);
CREATE INDEX IF NOT EXISTS idx_chunks_created_at ON document_chunks(created_at);

-- GIN index for full-text search
CREATE INDEX IF NOT EXISTS idx_chunks_search ON document_chunks USING gin(search_vector);

-- HNSW index for vector similarity (for future use when embedding API available)
CREATE INDEX IF NOT EXISTS idx_chunks_embedding ON document_chunks 
    USING hnsw (embedding vector_cosine_ops)
    WITH (m = 16, ef_construction = 64);

-- Index log table
CREATE TABLE IF NOT EXISTS index_logs (
    id TEXT PRIMARY KEY,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    completed_at TIMESTAMP WITH TIME ZONE,
    status TEXT NOT NULL DEFAULT 'running',
    total_resources INTEGER NOT NULL DEFAULT 0,
    processed_resources INTEGER NOT NULL DEFAULT 0,
    total_chunks INTEGER NOT NULL DEFAULT 0,
    error_message TEXT,
    duration_ms INTEGER
);

CREATE INDEX IF NOT EXISTS idx_index_logs_started ON index_logs(started_at);
