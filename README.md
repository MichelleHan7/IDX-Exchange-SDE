# IDX Exchange — Property Search Application

A full-stack real estate property search application developed as part of the IDX Exchange Software Development Engineering Internship.

The application provides an interactive property search experience backed by MLS data stored in MySQL. Users can browse property listings, apply search filters, navigate paginated results, view property details, explore photo galleries, access maps and open house schedules, and perform AI-powered natural language searches.

## Application Screenshot

![Property Listings Page](frontend/docs/screenshots/listings.png)

## Features

### Traditional Property Search

- Search properties by city and ZIP code.
- Filter by minimum price, maximum price, bedrooms, and bathrooms.
- Browse paginated search results.
- Clear filters and return to the default property listings.
- Handle loading, empty results, and API errors gracefully.

### Property Detail Page

- Display property price, address, bedrooms, bathrooms, square footage, year built, and additional property information.
- Interactive property image carousel.
- Photo gallery with thumbnail navigation.
- Full-screen photo lightbox with keyboard controls.
- Google Maps integration and external directions links.
- Open house schedules with formatted dates, times, and remarks.

### AI-Powered Natural Language Search

Users can search for properties using plain English.

Example:

> Find a 3-bedroom house in Irvine under $900,000 built after 2000.

The backend uses the Anthropic Claude API to extract structured search filters, validates the extracted values, and executes a parameterized MySQL query through the shared property search service.

The interpreted filters are displayed alongside the search results.

## Technology Stack

The following dependency versions are declared in the project package manifests. Exact installed dependency versions are recorded in the package-lock.json files.

| Layer | Technology | Version |
|---|---|---|
| Frontend | React | ^19.3.1 |
| Routing | React Router | ^7.18.5 |
| Build Tool | Create React App | 5.0.1 |
| Backend | Node.js | Node.js 22+ recommended |
| Backend Framework | Express | ^5.2.1 |
| Database | MySQL | 8.x |
| Database Driver | mysql2 | ^3.24.5 |
| AI Integration | Anthropic SDK | ^1.8.0 |
| AI Model | Claude Sonnet | claude-sonnet-4-6 (default) |
| Maps | Google Maps Embed API | v1 |
| Backend Testing | Jest | ^30.5.2 |
| API Testing | Supertest | ^7.3.0 |
| Frontend Testing | React Testing Library | ^16.3.3 |
| Containerization | Docker | Docker Desktop |

## System Architecture

```mermaid
flowchart TD
    A[User / Web Browser] --> B[React Frontend - Port 3000]
    B --> C[API Client]
    C --> D[Express REST API - Port 5000]
    D --> E[Request Validation]
    E --> F[Shared Property Search Service]
    F --> G[MySQL Connection Pool]
    G --> H[(MySQL - Port 3306)]

    E --> I[Natural Language Search]
    I --> J[Anthropic Claude API]
    J --> K[Structured Filter Validation]
    K --> F

    B --> L[Google Maps Embed API]
```

The application follows a three-tier architecture:

1. Presentation layer: React components and pages provide the user interface.
2. Application layer: Express handles HTTP requests, input validation, error handling, and business logic.
3. Data layer: MySQL stores property listings and open house records.

The frontend never connects directly to MySQL. All database operations are handled by the backend API.

Traditional search and natural language search share the same property search service to reduce duplicated query-building logic.

## Repository Structure

```text
IDX-Exchange-SDE/
├── .github/
│   └── pull_request_template.md
├── backend/
│   ├── __tests__/
│   ├── docs/
│   │   └── week9-performance.md
│   ├── routes/
│   │   ├── properties.js
│   │   └── naturalSearch.js
│   ├── services/
│   │   ├── naturalFilters.js
│   │   └── propertySearch.js
│   ├── utils/
│   │   └── logger.js
│   ├── db.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── docs/
│   │   └── screenshots/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.js
│   │   └── setupProxy.js
│   └── package.json
├── .gitignore
└── README.md
```

## Local Development Setup

### 1. Prerequisites

Install the following tools:

- Git
- Node.js and npm
- Docker Desktop
- A code editor such as Visual Studio Code

Verify your installation:

```bash
git --version
node --version
npm --version
docker --version
```

Obtain the authorized MLS SQL files from IDX Exchange:

- rets_property.sql
- rets_openhouse.sql

Database dumps and credentials are intentionally excluded from this repository.

### 2. Clone the Repository

```bash
git clone https://github.com/MichelleHan7/IDX-Exchange-SDE.git
cd IDX-Exchange-SDE
git switch develop
```

### 3. Start the MySQL Database

Open Docker Desktop.

For a new development environment, create a MySQL container:

```bash
docker run --name idx-mysql-local \
  -e MYSQL_ROOT_PASSWORD=your_local_password \
  -e MYSQL_DATABASE=rets \
  -p 127.0.0.1:3306:3306 \
  -d mysql:8
```

Replace your_local_password with a password of your choice.

If the container already exists, start it instead:

```bash
docker start idx-mysql-local
```

Verify that the container is running:

```bash
docker ps
```

### 4. Import the Database

After MySQL has finished initializing, run the following commands from the directory containing the authorized SQL files:

```bash
docker exec -i idx-mysql-local \
  sh -c 'exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD" rets' \
  < rets_property.sql

docker exec -i idx-mysql-local \
  sh -c 'exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD" rets' \
  < rets_openhouse.sql
```

Verify the database:

```bash
docker exec -it idx-mysql-local mysql -uroot -p rets
```

Run:

```sql
SHOW TABLES;

SELECT COUNT(*) FROM rets_property;

SELECT COUNT(*) FROM rets_openhouse;

DESCRIBE rets_property;

DESCRIBE rets_openhouse;
```

Both tables should exist and contain records.

Exit the MySQL shell:

```sql
EXIT;
```

Do not reimport the SQL files into an existing database unless a data refresh is intended.

Some legacy SQL dumps may require session-level SQL mode adjustments because of zero-date timestamp defaults. See the performance report for additional context. Do not permanently disable global SQL validation.

### 5. Configure the Backend

From the repository root:

```bash
cd backend
npm ci
```

Create a backend/.env file:

```dotenv
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_local_password
DB_NAME=rets

ANTHROPIC_API_KEY=your_anthropic_api_key
ANTHROPIC_MODEL=claude-sonnet-4-6
```

The Anthropic API key is required only for natural language search. Traditional property search works without it.

Never commit the .env file or actual API keys.

Start the backend development server:

```bash
npm run dev
```

The backend runs at:

http://localhost:5000

Verify the database connection:

```bash
curl http://localhost:5000/api/health
```

Expected response:

```json
{
  "status": "ok",
  "database": "connected"
}
```

### 6. Configure the Frontend

Open a separate terminal from the repository root:

```bash
cd frontend
npm ci
```

Create a frontend/.env file:

```dotenv
REACT_APP_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
```

Enable the Google Maps Embed API in Google Cloud Console. Restrict the key to the intended website origin and the Maps Embed API.

A frontend Google Maps key is visible to the browser and must be protected through API and website restrictions.

Without a configured key, the application displays a map configuration message instead of the map.

Start the React development server:

```bash
npm start
```

Open:

http://localhost:3000

API requests are forwarded to the Express backend through the development proxy.

### 7. Application Routes

| Route | Description |
|---|---|
| / | Traditional property search and listings |
| /property/:id | Property detail page |
| /search/natural | AI-powered natural language search |

## REST API Reference

Base URL:

```text
http://localhost:5000/api
```

The following responses use illustrative property records. Actual listing IDs, field values, and results depend on the imported MLS dataset.

### GET /api/health

Checks the database connection.

Example request:

```bash
curl http://localhost:5000/api/health
```

Successful response — 200 OK:

```json
{
  "status": "ok",
  "database": "connected"
}
```

Database unavailable — 500 Internal Server Error:

```json
{
  "status": "error",
  "database": "disconnected"
}
```

### GET /api/properties

Returns a paginated list of properties matching the supplied filters.

#### Query Parameters

| Parameter | Type | Description |
|---|---|---|
| city | string | Case-insensitive city match |
| zipcode | string | ZIP code match |
| minPrice | number | Minimum property price |
| maxPrice | number | Maximum property price |
| beds | integer | Exact bedroom count |
| baths | number | Exact bathroom count |
| limit | integer | Results per page, 1–100; default 20 |
| offset | integer | Number of results to skip; default 0 |

All filters are optional and may be combined.

Example request:

```bash
curl "http://localhost:5000/api/properties?city=Irvine&minPrice=300000&beds=3&limit=20&offset=0"
```

Successful response — 200 OK (abbreviated property fields):

```json
{
  "total": 1,
  "limit": 20,
  "offset": 0,
  "results": [
    {
      "L_ListingID": "123456",
      "L_Address": "123 Example Street",
      "L_City": "Irvine",
      "L_State": "CA",
      "L_SystemPrice": 750000,
      "L_Keyword2": 3,
      "LM_Dec_3": 2.5,
      "LM_Int2_3": 1800
    }
  ]
}
```

Invalid request:

```bash
curl "http://localhost:5000/api/properties?limit=200"
```

Response — 400 Bad Request:

```json
{
  "error": "limit must be between 1 and 100"
}
```

Database query failure — 500 Internal Server Error:

```json
{
  "error": "Failed to fetch properties"
}
```

### GET /api/properties/:id

Returns the details of a single property.

Listing IDs must contain 1 to 10 digits.

Example request:

```bash
curl http://localhost:5000/api/properties/123456
```

Successful response — 200 OK (abbreviated):

```json
{
  "L_ListingID": "123456",
  "L_Address": "123 Example Street",
  "L_City": "Irvine",
  "L_State": "CA",
  "L_SystemPrice": 750000,
  "L_Keyword2": 3,
  "LM_Dec_3": 2.5,
  "LM_Int2_3": 1800,
  "YearBuilt": 2010
}
```

Unknown property — 404 Not Found:

```json
{
  "error": "Property not found"
}
```

Invalid listing ID — 400 Bad Request:

```json
{
  "error": "Listing ID must contain 1 to 10 digits"
}
```

Database query failure — 500 Internal Server Error:

```json
{
  "error": "Failed to fetch property"
}
```

### GET /api/properties/:id/openhouses

Returns open house events associated with a property, ordered by date and start time.

Example request:

```bash
curl http://localhost:5000/api/properties/123456/openhouses
```

Successful response — 200 OK (abbreviated):

```json
[
  {
    "L_ListingID": "123456",
    "OpenHouseDate": "2026-10-10",
    "OH_StartTime": "10:00:00",
    "OH_EndTime": "13:30:00",
    "all_data": {
      "OpenHouseRemarks": "Welcome to our open house!"
    }
  }
]
```

If the property exists but has no open houses:

```json
[]
```

Unknown property — 404 Not Found:

```json
{
  "error": "Property not found"
}
```

Invalid listing ID — 400 Bad Request:

```json
{
  "error": "Listing ID must contain 1 to 10 digits"
}
```

Database query failure — 500 Internal Server Error:

```json
{
  "error": "Failed to fetch open houses"
}
```

### POST /api/search/natural

Converts a natural language property search into structured filters.

The request body must contain a non-empty query string with a maximum length of 500 characters.

Example request:

```bash
curl -X POST http://localhost:5000/api/search/natural \
  -H "Content-Type: application/json" \
  -d '{"query":"3 bedroom house in Irvine under $900k built after 2000"}'
```

Successful response — 200 OK (abbreviated):

```json
{
  "filters": {
    "city": "Irvine",
    "maxPrice": 900000,
    "beds": 3,
    "minYearBuilt": 2001
  },
  "total": 1,
  "limit": 20,
  "offset": 0,
  "results": [
    {
      "L_ListingID": "123456",
      "L_City": "Irvine",
      "L_SystemPrice": 750000,
      "L_Keyword2": 3,
      "YearBuilt": 2010
    }
  ]
}
```

Supported AI-extracted filters:

- city
- zipcode
- minPrice
- maxPrice
- beds
- baths
- minYearBuilt
- maxYearBuilt

Unlike traditional search, natural language search uses minimum bedroom and bathroom matching.

Unspecified filters are removed during validation. Unsupported attributes, such as pools and garages, are not included in the SQL query.

For a vague query without usable filters, the endpoint returns an empty result with a helpful message.

```json
{
  "message": "Please include a city, ZIP code, price, bedrooms, bathrooms, or year built.",
  "filters": {},
  "total": 0,
  "limit": 20,
  "offset": 0,
  "results": []
}
```

#### Error Responses

| Status | Description |
|---|---|
| 400 | Missing, invalid, or oversized input |
| 422 | AI output cannot be interpreted or validated |
| 503 | AI search is not configured or is temporarily unavailable |
| 500 | Database query failure |

Example 503 response:

```json
{
  "error": "AI search is temporarily unavailable. Please try again."
}
```

## Database Schema

The application uses two legacy RETS tables.

### rets_property

Stores real estate listing records.

| Column | Description |
|---|---|
| L_ListingID | Listing identifier |
| L_Address | Property street address |
| L_City | City |
| L_State | State |
| L_Zip | ZIP code |
| L_SystemPrice | Property price |
| L_Keyword2 | Bedroom count |
| LM_Dec_3 | Bathroom count |
| LM_Int2_3 | Living area in square feet |
| L_Photos | Property photo URLs |
| LMD_MP_Latitude | Latitude |
| LMD_MP_Longitude | Longitude |
| L_Remarks | Property description |
| YearBuilt | Construction year |
| LotSizeAcres | Lot size in acres |

### rets_openhouse

Stores open house events associated with properties.

| Column | Description |
|---|---|
| L_ListingID | Associated property listing identifier |
| OpenHouseDate | Event date |
| OH_StartTime | Event start time |
| OH_EndTime | Event end time |
| all_data | Additional event data, including OpenHouseRemarks |

### Logical Relationship

```mermaid
erDiagram
    RETS_PROPERTY ||--o{ RETS_OPENHOUSE : has
    RETS_PROPERTY {
        string L_ListingID
        string L_Address
        string L_City
        decimal L_SystemPrice
    }
    RETS_OPENHOUSE {
        string L_ListingID
        date OpenHouseDate
        time OH_StartTime
        time OH_EndTime
    }
```

The tables are logically related through L_ListingID.

A property may have zero or multiple open house events. The diagram represents the application-level relationship rather than asserting a physical foreign key constraint in the imported database.

## Performance Optimization

The property search backend uses:

- MySQL connection pooling.
- Parameterized SQL queries.
- Server-side pagination.
- Shared dynamic WHERE clause construction.
- Deterministic ordering by listing ID.
- Database indexes for frequently used search filters.
- Lazy loading for listing images.

A composite index on ZIP code, bedroom count, and price was evaluated during Week 9:

```sql
CREATE INDEX idx_property_zip_beds_price
ON rets_property (
    L_Zip,
    L_Keyword2,
    L_SystemPrice
);
```

Observed benchmark results:

| Metric | Before | After |
|---|---:|---:|
| Query execution time | 4.15 ms | 1.08 ms |
| Index rows read | 232 | 102 |
| Final rows returned | 20 | 20 |

These measurements represent individual EXPLAIN ANALYZE runs, not a general latency guarantee.

Indexes created manually in the original development database may need to be recreated after importing a fresh SQL dump. Check existing indexes before creating duplicates.

See the [Week 9 Performance Report](backend/docs/week9-performance.md) for additional details.

## Testing

The application includes backend API tests, database integration tests, frontend component tests, utility tests, and mocked AI service tests.

### Backend Tests

```bash
cd backend
npm test
```

Generate coverage:

```bash
npm test -- --coverage
```

The mocked tests do not require a live Anthropic API connection. The database integration test requires the local MySQL database to be running and populated.

### Frontend Tests

From the repository root:

```bash
cd frontend
npm test -- --watchAll=false
```

Generate frontend component coverage:

```bash
npm test -- --watchAll=false --coverage \
  --collectCoverageFrom='src/components/**/*.js' \
  --collectCoverageFrom='!src/components/**/*.test.js'
```

### Week 11 Testing Results

Verified on November 30, 2026.

| Metric | Backend | Frontend Components |
|---|---:|---:|
| Passing test suites | 3 | 13 frontend suites |
| Passing tests | 40 | 124 frontend tests |
| Statement coverage | 87.77% | 98.12% |
| Branch coverage | 81.57% | 93.18% |
| Function coverage | 86.66% | 100% |
| Line coverage | 87.77% | 99.51% |

All 164 automated tests passed.

The backend coverage figures describe the backend files included in the Jest report. The frontend coverage figures specifically describe the eight frontend components, rather than the entire frontend source tree.

### Frontend Component Coverage

| Component | Statements | Lines |
|---|---:|---:|
| ErrorBoundary | 100% | 100% |
| Pagination | 96% | 95.83% |
| PropertyCard | 100% | 100% |
| PropertyFilters | 100% | 100% |
| PropertyImageCarousel | 95% | 100% |
| PropertyImageGallery | 96.07% | 100% |
| PropertyMap | 100% | 100% |
| PropertyOpenHouses | 100% | 100% |

All eight components exceed the Week 11 coverage requirement of 70%.

### Code Quality

Run the backend and frontend linters separately:

```bash
cd backend
npm run lint
```

```bash
cd ../frontend
npm run lint
```

Build the frontend production bundle:

```bash
npm run build
```

## Security and Error Handling

- Database credentials and API keys are stored in environment files.
- SQL queries use parameterized values to reduce SQL injection risks.
- Search filters and listing identifiers are validated on the backend.
- AI-generated filters are validated before reaching MySQL.
- API errors return appropriate HTTP status codes.
- Photo parsing handles invalid JSON and missing values.
- Map rendering handles invalid coordinates and missing API configuration.
- A React Error Boundary provides a recovery interface for rendering errors.
- Request logging records HTTP methods, URLs, response status codes, and request durations.

The application is intended for local development and demonstration, not unrestricted public production deployment.

## Git Workflow

The repository uses:

- main: stable project branch.
- develop: integration branch.
- feat/*: feature development branches.

Feature work is committed to a feature branch and merged into develop through pull requests.

Conventional commit examples:

```text
feat(search): add natural language property search
test(components): expand property component coverage
refactor(api): extract shared property search service
docs(readme): document project architecture and setup
```

## Known Issues and Limitations

- Some MLS photo URLs may expire or become unavailable.
- Some listing records contain missing prices, property statistics, coordinates, or malformed JSON.
- Natural language search supports a predefined set of filters and does not support every possible property attribute.
- Natural language search currently returns the first 20 matching properties.
- AI search depends on Anthropic API availability, configured credentials, and service limits.
- Maps require a valid, restricted Google Maps API key.
- Offset-based pagination may become less efficient for very large datasets.
- Legacy database timestamp defaults can complicate schema modifications.
- Create React App uses an older build toolchain that may produce dependency-related deprecation warnings.
- The application has not been hardened for production deployment.

## Future Improvements

- Introduce cursor-based pagination for large datasets.
- Add sorting and saved-property functionality.
- Expand natural language search to support additional property attributes.
- Add pagination and query refinement to AI search results.
- Add automated database migrations and reproducible index setup.
- Introduce caching and API rate limiting.
- Expand end-to-end browser testing.
- Add continuous integration for linting, testing, coverage, and production builds.
- Introduce production authentication and access controls.
- Migrate the frontend to a more modern build toolchain.

## Data Privacy

MLS data is provided by IDX Exchange for authorized project use.

Raw SQL files, database credentials, and private API keys must not be committed to version control or distributed without authorization.

## Acknowledgments

Developed as part of the IDX Exchange SDE Internship project, covering full-stack development, REST API design, database optimization, AI integration, automated testing, and software engineering best practices.
