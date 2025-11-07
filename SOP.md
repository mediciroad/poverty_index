# Standard Operating Procedure (SOP)
## DC Multidimensional Poverty Index (MPI) Visualization Application

---

## Table of Contents
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Prerequisites](#prerequisites)
4. [Initial Setup](#initial-setup)
5. [Database Setup](#database-setup)
6. [Data Structure](#data-structure)
7. [Edge Functions](#edge-functions)
8. [Environment Configuration](#environment-configuration)
9. [Application Architecture](#application-architecture)
10. [Key Components](#key-components)
11. [Deployment](#deployment)
12. [Transfer Process](#transfer-process)
13. [Troubleshooting](#troubleshooting)

---

## Project Overview

This application is a **DC Multidimensional Poverty Index (MPI) Visualization Platform** built to display and analyze poverty indicators across Washington DC census tracts through an interactive mapping interface. The Multidimensional Poverty Index goes beyond traditional income-based poverty measures by incorporating multiple dimensions of deprivation including education, health, living standards, and economic security.

### Application Capabilities:
- View census tract boundaries on an interactive 3D Mapbox map
- Select and visualize multiple poverty-related indicators simultaneously
- Display color-coded choropleth maps showing intensity of deprivation across dimensions
- Interact with map features to view detailed multidimensional poverty statistics
- Compare multiple indicators to understand interconnected aspects of poverty
- Upload CSV files with census data for custom analysis

### Multidimensional Poverty Indicators:
The application tracks poverty across multiple dimensions:
- **Economic**: Household income, poverty levels, food stamp usage
- **Education**: Educational attainment, bachelor's degree rates
- **Health**: Health insurance coverage, disability statistics
- **Housing**: Housing costs, occupancy rates, room availability
- **Infrastructure**: Internet access, basic living conditions
- **Family Structure**: Household relationships, family composition
- **Employment**: Employment rates for population 16+

**Primary Use Case**: Comprehensive poverty analysis and visualization for DC policymakers, researchers, community organizations, and social service providers. Enables identification of areas experiencing multiple forms of deprivation simultaneously, supporting targeted intervention strategies and resource allocation.

---

## Technology Stack

### Frontend
- **React 18.3.1** - UI framework
- **TypeScript** - Type-safe JavaScript
- **Vite** - Build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Pre-built accessible UI components
- **Mapbox GL JS 3.9.3** - Interactive mapping library
- **React Router DOM 6.26.2** - Client-side routing
- **TanStack Query 5.56.2** - Data fetching and caching
- **Sonner** - Toast notifications
- **Lucide React** - Icon library

### Backend & Infrastructure
- **Supabase** - Backend-as-a-Service platform
  - PostgreSQL database with PostGIS extension
  - Edge Functions (Deno runtime)
  - Authentication (configured but not actively used)
  - Real-time capabilities (available but not actively used)
- **Lovable Cloud** - Hosting and deployment platform

### Database Extensions
- **PostGIS 3.x** - Spatial database extension for geometric data types and functions

---

## Prerequisites

Before setting up this application, ensure you have:

1. **Node.js & npm** (v18 or higher)
   - Install via [nvm](https://github.com/nvm-sh/nvm): `curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash`
   - Then: `nvm install 18 && nvm use 18`

2. **Git** for version control
   - Install: `sudo apt-get install git` (Linux) or `brew install git` (Mac)

3. **Supabase Account**
   - Sign up at [supabase.com](https://supabase.com)
   - Project already exists at: `https://qxqvqxpnqjwpmmkukjqf.supabase.co`

4. **Mapbox Account & API Token**
   - Sign up at [mapbox.com](https://mapbox.com)
   - Get API token from account dashboard

5. **Web Browser with WebGL Support**
   - Chrome, Firefox, Edge, or Safari (latest versions)
   - Hardware acceleration must be enabled

---

## Initial Setup

### 1. Clone the Repository

```bash
# Clone the repository
git clone <YOUR_GIT_URL>

# Navigate to project directory
cd <PROJECT_NAME>
```

### 2. Install Dependencies

```bash
# Install all npm packages
npm install
```

This will install ~80 packages including React, Mapbox, Supabase client, and all UI components.

### 3. Environment Variables

Create a `.env` file in the project root (already exists but verify values):

```env
VITE_SUPABASE_PROJECT_ID="qxqvqxpnqjwpmmkukjqf"
VITE_SUPABASE_PUBLISHABLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF4cXZxeHBucWp3cG1ta3VranFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzcwODk4MjIsImV4cCI6MjA1MjY2NTgyMn0.6ZsF871CvKvvVKSxHocsUEekL4wgja6y9mN1J8w2_Fg"
VITE_SUPABASE_URL="https://qxqvqxpnqjwpmmkukjqf.supabase.co"
```

**⚠️ IMPORTANT**: These are public keys safe for client-side use. The service role key is stored securely in Supabase.

### 4. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

---

## Database Setup

### Current Database: Supabase PostgreSQL

**Project ID**: `qxqvqxpnqjwpmmkukjqf`  
**URL**: `https://qxqvqxpnqjwpmmkukjqf.supabase.co`  
**Region**: US East (likely)

### Database Tables

#### 1. `demographic_data` Table

This is the **primary data table** containing all census tract information.

**Schema**:
```sql
CREATE TABLE public.demographic_data (
  id BIGSERIAL PRIMARY KEY,
  GEOID TEXT UNIQUE NOT NULL,           -- Census tract identifier
  geometry JSONB,                        -- GeoJSON geometry for tract boundaries
  "Total population" NUMERIC,
  "Below poverty level" NUMERIC,
  "At or above poverty level" NUMERIC,
  "Total Population (One Race)" NUMERIC,
  "White Alone" NUMERIC,
  "Black or African American Alone" NUMERIC,
  "American Indian and Alaska Native Alone" NUMERIC,
  "Asian Alone" NUMERIC,
  "Native Hawaiian and Other Pacific Islander Alone" NUMERIC,
  "Some Other Race Alone" NUMERIC,
  "Two or More Races" NUMERIC,
  "Household Relationship" NUMERIC,
  "Family Type Children" NUMERIC,
  "Educational Attainment" NUMERIC,
  "Poverty Status" NUMERIC,
  "Poverty by Family Type" NUMERIC,
  "Disability Sex Age" NUMERIC,
  "Household Income" NUMERIC,
  "Food Stamps" NUMERIC,
  "Food Stamps SNAP" NUMERIC,
  "Employment 16+" NUMERIC,
  "Occupants Per Room" NUMERIC,
  "Rooms in Units" NUMERIC,
  "Housing Cost %" NUMERIC,
  "Health Insurance" NUMERIC,
  "Internet Subscriptions" NUMERIC,
  "Field Bachelor's" NUMERIC,
  DC_HPN_NAME TEXT                      -- Neighborhood name
);

CREATE INDEX idx_demographic_geoid ON demographic_data(GEOID);
CREATE INDEX idx_demographic_neighborhood ON demographic_data(DC_HPN_NAME);
```

**Row Count**: Approximately 179 rows (one per DC census tract)

#### 2. `census_tracts` Table (Legacy/Alternative)

Used by the CSV import function. Similar structure but with snake_case column names:
- `tract_id` (primary key)
- `state`, `county`
- `total_population`, `below_poverty_level`, etc.
- Snake_case versions of all demographic columns

### Data Import Methods

#### Method 1: Direct Database Insert (Recommended for Transfer)

Export existing data from current database:
```bash
# Using Supabase CLI or pg_dump
pg_dump -h qxqvqxpnqjwpmmkukjqf.supabase.co \
  -U postgres \
  -t demographic_data \
  -F c \
  -f demographic_data_backup.dump
```

Import to new database:
```bash
pg_restore -h <NEW_SUPABASE_URL> \
  -U postgres \
  -d postgres \
  demographic_data_backup.dump
```

#### Method 2: CSV Upload via Application

1. Navigate to Data Explorer page in the application
2. Click "Upload CSV" button
3. Select CSV file with census data
4. File must have columns: `state`, `tract_id`, `county`, `DC_HPN_NAME`, and all demographic columns
5. CSV is processed by `import-census-data` edge function
6. Data is inserted into `census_tracts` table

**CSV Format Example**:
```csv
state,tract_id,county,DC_HPN_NAME,code,hpn_label,gis_id,global_id,total_population,below_poverty_level,...
DC,11001001600,District of Columbia,Columbia Heights,1,Columbia Heights,123,{ABC-123},5234,892,...
```

---

## Data Structure

### Geometry Format

All geographic boundaries are stored as **GeoJSON** in the `geometry` JSONB column:

```json
{
  "type": "Polygon",
  "coordinates": [
    [
      [-77.0123, 38.9012],
      [-77.0125, 38.9015],
      [-77.0120, 38.9018],
      [-77.0123, 38.9012]
    ]
  ]
}
```

### Indicator Categories

The application organizes data into two main categories:

#### Metrics (Always Fetched)
- Total population
- Below poverty level
- At or above poverty level
- Total Population (One Race)
- Race demographics (7 columns)

#### Indicators (User-Selected)
- Household Relationship
- Family Type Children
- Educational Attainment
- Poverty Status
- Poverty by Family Type
- Disability Sex Age
- Household Income
- Food Stamps / SNAP
- Employment 16+
- Occupants Per Room
- Rooms in Units
- Housing Cost %
- Health Insurance
- Internet Subscriptions
- Field Bachelor's

**Defined in**: `src/components/map/constants.ts`

---

## Edge Functions

Supabase Edge Functions run on **Deno** runtime and handle server-side operations.

### 1. `get-census-data`

**Purpose**: Fetches census data for selected indicators and returns GeoJSON  
**Location**: `supabase/functions/get-census-data/index.ts`  
**Endpoint**: `https://qxqvqxpnqjwpmmkukjqf.supabase.co/functions/v1/get-census-data`

**Request Format**:
```json
{
  "selectedColumns": ["Total population", "Below poverty level", "Asian Alone"],
  "selections": []
}
```

**Response Format**:
```json
{
  "data": {
    "type": "FeatureCollection",
    "features": [
      {
        "type": "Feature",
        "geometry": { "type": "Polygon", "coordinates": [...] },
        "properties": {
          "tract_id": "11001001600",
          "dc_hpn_name": "Columbia Heights",
          "Neighborhood": "Columbia Heights",
          "Total population": 5234,
          "Below poverty level": 892,
          "sum": 6126,
          "has_data": true
        }
      }
    ]
  },
  "statistics": {
    "min": 0,
    "max": 15000
  }
}
```

**Key Logic**:
- Validates selected columns against `VALID_COLUMNS` array
- Always includes `DC_HPN_NAME` (neighborhood)
- Maps `DC_HPN_NAME` to `Neighborhood` in response
- Converts string values to numbers
- Calculates `sum` for choropleth coloring
- Handles null/undefined values (converts to 0)

**Configuration**: `supabase/config.toml`
```toml
[functions.get-census-data]
verify_jwt = false  # Public endpoint, no auth required
```

### 2. `get-mapbox-token`

**Purpose**: Securely provides Mapbox API token to frontend  
**Location**: `supabase/functions/get-mapbox-token/index.ts`  
**Endpoint**: `https://qxqvqxpnqjwpmmkukjqf.supabase.co/functions/v1/get-mapbox-token`

**Response Format**:
```json
{
  "token": "pk.eyJ1..."
}
```

**Setup Required**: Store Mapbox token as Supabase secret:
```bash
supabase secrets set MAPBOX_ACCESS_TOKEN=pk.eyJ1...
```

### 3. `import-census-data`

**Purpose**: Processes CSV uploads and imports data into `census_tracts` table  
**Location**: `supabase/functions/import-census-data/index.ts`  
**Endpoint**: `https://qxqvqxpnqjwpmmkukjqf.supabase.co/functions/v1/import-census-data`

**Request**: Multipart form data with CSV file

**Processing Steps**:
1. Validates CSV file exists and has content
2. Parses CSV with comma separator
3. Validates each row has `tract_id`
4. Converts string numbers to numeric types
5. Batch inserts (100 rows per batch)
6. Upserts on conflict (updates existing tracts)

**Response**:
```json
{
  "message": "Data imported successfully",
  "rowsProcessed": 179,
  "totalRows": 180,
  "validRows": 179,
  "skippedRows": 1
}
```

---

## Environment Configuration

### Required Secrets (Supabase)

Set these in Supabase Dashboard → Settings → Edge Functions → Secrets:

```bash
MAPBOX_ACCESS_TOKEN=pk.eyJ1...your-token...
```

### Frontend Environment Variables

Located in `.env`:
```env
VITE_SUPABASE_PROJECT_ID=qxqvqxpnqjwpmmkukjqf
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGci...
VITE_SUPABASE_URL=https://qxqvqxpnqjwpmmkukjqf.supabase.co
```

**⚠️ Note**: `VITE_` prefix exposes variables to client-side code.

---

## Application Architecture

### File Structure

```
project-root/
├── src/
│   ├── components/
│   │   ├── map/
│   │   │   ├── Map.tsx                    # Main map container component
│   │   │   ├── MapControls.tsx           # Indicator selection UI
│   │   │   ├── MapDataFetcher.tsx        # Data fetching logic
│   │   │   ├── MapInteractions.tsx       # Click/hover handlers
│   │   │   ├── MapLayers.tsx             # Mapbox layer configuration
│   │   │   ├── MapLegend.tsx             # Color scale legend
│   │   │   ├── constants.ts              # Data column definitions
│   │   │   ├── hooks/
│   │   │   │   └── useMapData.ts         # Data fetching hook
│   │   │   └── components/
│   │   │       └── MapLoadingIndicator.tsx
│   │   ├── ui/                            # shadcn UI components (50+ files)
│   │   ├── CsvUploader.tsx               # CSV import UI
│   │   └── Navigation.tsx                # Top navigation bar
│   ├── pages/
│   │   ├── Index.tsx                     # Home page with map
│   │   └── DataExplorer.tsx              # CSV upload page
│   ├── integrations/
│   │   └── supabase/
│   │       ├── client.ts                 # Supabase client instance
│   │       └── types.ts                  # Auto-generated types
│   ├── hooks/
│   │   ├── use-mobile.tsx
│   │   └── use-toast.ts
│   ├── lib/
│   │   └── utils.ts                      # Utility functions
│   ├── data/
│   │   └── dcCensusTracts.ts            # Static fallback data (GeoJSON)
│   ├── index.css                         # Global styles + Tailwind
│   ├── App.tsx                           # Root component
│   └── main.tsx                          # Application entry point
├── supabase/
│   ├── functions/
│   │   ├── get-census-data/
│   │   ├── get-mapbox-token/
│   │   ├── import-census-data/
│   │   └── _shared/
│   │       └── cors.ts                   # CORS headers
│   └── config.toml                       # Edge function config
├── public/                                # Static assets
├── .env                                   # Environment variables
├── package.json                           # Dependencies
├── tailwind.config.ts                    # Tailwind configuration
├── vite.config.ts                        # Vite build config
└── tsconfig.json                         # TypeScript config
```

### Data Flow

```
User selects indicators
        ↓
MapControls updates state
        ↓
useMapData hook triggered
        ↓
Supabase Edge Function called
(get-census-data)
        ↓
PostgreSQL query executed
        ↓
GeoJSON returned with data
        ↓
MapDataFetcher updates source
        ↓
Mapbox re-renders layers
        ↓
Choropleth colors updated
```

### Component Hierarchy

```
App
└── Router
    ├── Index (/)
    │   └── Map
    │       ├── MapControls
    │       ├── MapDataFetcher
    │       │   └── useMapData
    │       ├── MapLayers
    │       ├── MapInteractions
    │       ├── MapLegend
    │       └── MapLoadingIndicator
    └── DataExplorer (/data-explorer)
        └── CsvUploader
```

---

## Key Components

### 1. Map Component (`src/components/Map.tsx`)

**Responsibilities**:
- Initializes Mapbox GL instance
- Manages map state (zoom, center, selected indicators)
- Handles WebGL errors and displays fallback UI
- Coordinates all map sub-components

**Key State**:
```typescript
const [map, setMap] = useState<mapboxgl.Map | null>(null);
const [selectedIndicators, setSelectedIndicators] = useState<string[]>([]);
const [webglError, setWebglError] = useState(false);
```

**Initial View**:
- Center: `-77.0369, 38.9072` (Washington DC)
- Zoom: `11`
- Style: `mapbox://styles/mapbox/light-v11`

### 2. MapLayers Component

**Responsibilities**:
- Adds GeoJSON source to map
- Creates fill and line layers
- Configures choropleth color scale
- Sets up hover effects

**Color Scale** (based on `sum` property):
```javascript
[
  0, 'rgba(255, 255, 255, 0.1)',    // Minimal data
  1, '#fef0d9',                      // Low
  100, '#fdcc8a',                    // Medium-low
  500, '#fc8d59',                    // Medium
  1000, '#e34a33',                   // Medium-high
  5000, '#b30000'                    // High
]
```

### 3. useMapData Hook

**Purpose**: Fetches and processes census data

**Flow**:
1. Validates selected indicators against `VALID_COLUMNS`
2. Separates METRICS (always fetched) from INDICATORS (user-selected)
3. Calls Supabase edge function with combined columns
4. Calculates sum for each feature
5. Updates map source with new GeoJSON
6. Handles errors with toast notifications

### 4. MapInteractions Component

**Responsibilities**:
- Shows popup on census tract click
- Displays hover tooltips
- Formats numeric data for display
- Updates cursor style on hover

**Popup Content**:
- Census Tract ID
- Neighborhood name
- All numeric values from selected indicators

---

## Deployment

### Current Hosting: Lovable Cloud

**Project URL**: https://lovable.dev/projects/0c04908c-be39-404e-ab2a-33205e2e2caa

**Deployment Process**:
1. Code is automatically deployed on git push
2. Build runs via Vite (`npm run build`)
3. Static assets deployed to CDN
4. Environment variables injected at build time

### Alternative Deployment: Netlify

To deploy to Netlify instead:

1. **Build Command**: `npm run build`
2. **Publish Directory**: `dist`
3. **Environment Variables**: Add all `VITE_*` variables in Netlify dashboard
4. **Redirects**: Create `_redirects` file in `public/`:
   ```
   /*  /index.html  200
   ```

### Alternative: Vercel

1. Import GitHub repository
2. Framework Preset: Vite
3. Build Command: `npm run build`
4. Output Directory: `dist`
5. Add environment variables

---

## Transfer Process

### Step-by-Step Transfer Guide

#### Phase 1: Database Transfer

1. **Export Current Database**:
   ```bash
   # Install Supabase CLI
   npm install -g supabase
   
   # Login
   supabase login
   
   # Link to project
   supabase link --project-ref qxqvqxpnqjwpmmkukjqf
   
   # Dump database
   supabase db dump -f database_backup.sql
   ```

2. **Create New Supabase Project**:
   - Go to [supabase.com/dashboard](https://supabase.com/dashboard)
   - Click "New Project"
   - Name: `dc-census-viz` (or your choice)
   - Strong password (save it!)
   - Region: Choose closest to users
   - Click "Create new project"

3. **Import Data to New Project**:
   ```bash
   # Link to new project
   supabase link --project-ref <NEW_PROJECT_REF>
   
   # Restore database
   psql -h <NEW_DB_HOST> -U postgres -d postgres -f database_backup.sql
   ```

4. **Enable PostGIS Extension**:
   ```sql
   -- Run in Supabase SQL Editor
   CREATE EXTENSION IF NOT EXISTS postgis;
   ```

#### Phase 2: Update Configuration

1. **Update `.env` File**:
   ```env
   VITE_SUPABASE_PROJECT_ID=<NEW_PROJECT_ID>
   VITE_SUPABASE_PUBLISHABLE_KEY=<NEW_ANON_KEY>
   VITE_SUPABASE_URL=<NEW_PROJECT_URL>
   ```
   
   Get these from: Supabase Dashboard → Settings → API

2. **Update `src/integrations/supabase/client.ts`**:
   ```typescript
   const SUPABASE_URL = "<NEW_PROJECT_URL>";
   const SUPABASE_PUBLISHABLE_KEY = "<NEW_ANON_KEY>";
   ```

3. **Update `supabase/config.toml`**:
   ```toml
   project_id = "<NEW_PROJECT_ID>"
   ```

#### Phase 3: Deploy Edge Functions

1. **Set Mapbox Secret**:
   ```bash
   supabase secrets set MAPBOX_ACCESS_TOKEN=<YOUR_MAPBOX_TOKEN>
   ```

2. **Deploy Functions**:
   ```bash
   supabase functions deploy get-census-data
   supabase functions deploy get-mapbox-token
   supabase functions deploy import-census-data
   ```

3. **Verify Deployment**:
   - Check Supabase Dashboard → Edge Functions
   - All three functions should show "Deployed"

#### Phase 4: Transfer Repository

1. **Create New GitHub Repository** (or transfer existing):
   ```bash
   # If creating new repo
   git remote set-url origin <NEW_REPO_URL>
   git push -u origin main
   ```

2. **Update Access**:
   - Add new owner as collaborator
   - Transfer repository ownership (Settings → Danger Zone → Transfer)

#### Phase 5: Update Hosting

**Option A: Continue with Lovable**
- Contact Lovable support to transfer project ownership
- Update git integration to new repository

**Option B: Deploy to Netlify**
1. Connect new GitHub repository
2. Configure build settings (see Deployment section)
3. Add environment variables
4. Deploy

**Option C: Deploy to Vercel**
1. Import GitHub repository
2. Configure framework (Vite)
3. Add environment variables
4. Deploy

#### Phase 6: Verification Checklist

- [ ] Database accessible and contains data
- [ ] Edge functions deployed and responding
- [ ] Environment variables set correctly
- [ ] Map loads and displays census tracts
- [ ] Indicator selection works
- [ ] Popups show correct data
- [ ] CSV upload functions (if needed)
- [ ] No console errors
- [ ] WebGL works properly

#### Phase 7: Documentation Transfer

- [ ] Transfer this SOP document
- [ ] Provide database credentials (securely)
- [ ] Share Supabase dashboard access
- [ ] Share Mapbox account access (or create new token)
- [ ] Transfer domain (if applicable)
- [ ] Document any custom modifications

---

## Troubleshooting

### Common Issues

#### 1. Map Not Displaying

**Symptoms**: Blank white area where map should be

**Causes & Solutions**:
- **WebGL Not Supported**: 
  - Enable hardware acceleration in browser settings
  - Update graphics drivers
  - Try different browser (Chrome recommended)
- **Mapbox Token Invalid**:
  - Check `get-mapbox-token` edge function returns valid token
  - Verify token in Supabase secrets
  - Ensure token has correct scopes
- **Container Dimensions Zero**:
  - Check CSS: map container needs explicit height
  - Verify parent elements have height set

#### 2. "Failed to Update Map Data" Error

**Symptoms**: Error toast appears when selecting indicators

**Causes & Solutions**:
- **Database Connection Failed**:
  - Check Supabase project is running
  - Verify `.env` variables are correct
  - Check network connectivity
- **Edge Function Error**:
  - View edge function logs in Supabase Dashboard
  - Verify function is deployed
  - Check for SQL errors in logs
- **Invalid Column Names**:
  - Verify selected columns exist in `demographic_data` table
  - Check `VALID_COLUMNS` array in edge function matches database

#### 3. No Data Showing on Map

**Symptoms**: Map loads but all tracts are white/transparent

**Causes & Solutions**:
- **No Indicators Selected**:
  - Select at least one indicator from sidebar
- **Data is All Zeros**:
  - Check database actually contains numeric data
  - Run query: `SELECT * FROM demographic_data LIMIT 1;`
- **Geometry Missing**:
  - Verify `geometry` column is populated
  - Check GeoJSON is valid format

#### 4. CSV Upload Failing

**Symptoms**: Error when uploading CSV file

**Causes & Solutions**:
- **Incorrect Format**:
  - Verify CSV has required columns
  - Check for proper comma separation
  - Ensure `tract_id` column exists and has values
- **File Too Large**:
  - Split into smaller files
  - Edge functions have timeout limits (default 60s)
- **Edge Function Error**:
  - Check `import-census-data` logs
  - Verify `census_tracts` table exists

#### 5. Type Errors in TypeScript

**Symptoms**: Build fails with TypeScript errors

**Causes & Solutions**:
- **Supabase Types Out of Sync**:
  ```bash
  supabase gen types typescript --project-id <PROJECT_ID> > src/integrations/supabase/types.ts
  ```
- **Missing Dependencies**:
  ```bash
  npm install
  ```

### Getting Help

1. **Supabase Issues**:
   - Check [Supabase Docs](https://supabase.com/docs)
   - View Edge Function logs in dashboard
   - Check database logs for query errors

2. **Mapbox Issues**:
   - Check [Mapbox GL JS Docs](https://docs.mapbox.com/mapbox-gl-js)
   - Verify browser WebGL support: [get.webgl.org](https://get.webgl.org)
   - Review Mapbox error messages in console

3. **React/Vite Issues**:
   - Check [Vite Docs](https://vitejs.dev)
   - Clear cache: `rm -rf node_modules/.vite`
   - Rebuild: `npm run build`

---

## Maintenance

### Regular Tasks

**Weekly**:
- Monitor Supabase usage (check dashboard for database size, function invocations)
- Review error logs for recurring issues

**Monthly**:
- Update npm dependencies: `npm update`
- Check for security vulnerabilities: `npm audit`
- Review and update data if census updates available

**Quarterly**:
- Update Mapbox token if expiring
- Review and optimize database queries
- Check for major version updates of dependencies

### Data Updates

When new census data is released:

1. Export new CSV with same column structure
2. Use CSV upload feature in application, OR
3. Direct database import with SQL:
   ```sql
   COPY demographic_data(GEOID, "Total population", ...)
   FROM '/path/to/new_data.csv'
   CSV HEADER;
   ```

### Backup Strategy

**Automated** (Supabase):
- Point-in-time recovery available
- Daily backups retained for 7 days (free tier) or 30 days (pro)

**Manual Backups**:
```bash
# Weekly backup
supabase db dump -f backup_$(date +%Y%m%d).sql

# Store in secure location (S3, Google Drive, etc.)
```

---

## Security Considerations

1. **Public Data**: All census data is public information, no sensitive PII
2. **No Authentication**: Current setup has no user authentication
3. **Rate Limiting**: Consider adding rate limits to edge functions if abuse occurs
4. **CORS**: Edge functions currently allow all origins (`Access-Control-Allow-Origin: *`)
   - Tighten this in production if needed
5. **API Keys**: Mapbox token is stored as Supabase secret, not exposed in client code
6. **Supabase Keys**: 
   - Anon key is public (safe for client-side)
   - Service role key is secret (never expose)

---

## Contact & Support

### Key Accounts

- **Supabase Project**: qxqvqxpnqjwpmmkukjqf
- **Lovable Project**: 0c04908c-be39-404e-ab2a-33205e2e2caa
- **GitHub Repository**: (Insert your repo URL)
- **Mapbox Account**: (Insert account email)

### Transfer Checklist

When transferring to new owner, ensure they receive:

- [x] GitHub repository access
- [x] Supabase project ownership
- [x] Mapbox API token or account access
- [x] Lovable project access (if continuing)
- [x] Environment variables document
- [x] This SOP document
- [x] Any custom documentation or notes
- [x] Database backup file
- [x] Original CSV data files (if available)

---

## Appendix

### Useful Commands

```bash
# Development
npm run dev                 # Start dev server
npm run build               # Build for production
npm run preview             # Preview production build

# Database
supabase db dump            # Export database
supabase db reset           # Reset local database
supabase gen types          # Generate TypeScript types

# Edge Functions
supabase functions serve    # Run functions locally
supabase functions deploy   # Deploy all functions
supabase secrets list       # View all secrets

# Debugging
npm run build -- --debug    # Verbose build
```

### Database Queries

```sql
-- Check data count
SELECT COUNT(*) FROM demographic_data;

-- View sample data
SELECT GEOID, "Total population", DC_HPN_NAME 
FROM demographic_data 
LIMIT 10;

-- Check for missing geometry
SELECT GEOID 
FROM demographic_data 
WHERE geometry IS NULL;

-- Get neighborhood statistics
SELECT DC_HPN_NAME, 
       AVG("Total population") as avg_pop,
       COUNT(*) as tract_count
FROM demographic_data
GROUP BY DC_HPN_NAME;
```

### Resource Links

- **Project Repository**: (Insert URL)
- **Supabase Dashboard**: https://supabase.com/dashboard/project/qxqvqxpnqjwpmmkukjqf
- **Lovable Project**: https://lovable.dev/projects/0c04908c-be39-404e-ab2a-33205e2e2caa
- **Mapbox Documentation**: https://docs.mapbox.com
- **React Documentation**: https://react.dev
- **Tailwind CSS**: https://tailwindcss.com/docs

---

**Document Version**: 1.0  
**Last Updated**: January 2025  
**Author**: AI Assistant via Lovable  
**Status**: Active

---

## End of SOP

For questions or clarifications about this document or the application, please contact the current project owner or maintainer.
