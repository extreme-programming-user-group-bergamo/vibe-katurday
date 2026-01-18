-- Enable PostGIS extension
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- GranaPay Schema Initialization
-- This runs on first container creation

SELECT 'PostGIS version: ' || PostGIS_Version();
