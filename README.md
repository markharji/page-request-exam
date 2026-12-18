# Open Requests CSV Exporter

A small TypeScript script that reads a paginated mock API, filters and deduplicates open requests, and exports them to CSV inside the `csv/` directory.

## Tools & Environment

- **AI Tool Used**: Cursor
- **Language**: TypeScript (`strict` mode)
- **Runtime**: Node.js
- **TypeScript Runner**: `tsx`
- **Testing**:
  - **Automated Unit Tests**: Jest (`jest` + `ts-jest`)
  - **Manual Error Test**: Dedicated CLI script (`npm run test:error`) to deliberately trigger a non-200 HTTP response

## Project Structure

```text
.
├── csv/                          # Generated CSV output directory
├── src/
│   ├── types.ts                  # TypeScript interfaces and types
│   ├── mockApi.ts                # Mock API data and mock GET functions
│   ├── exporter.ts               # Pagination, filtering, deduplication, CSV formatting & writing
│   ├── index.ts                  # Default export script -> csv/open_requests.csv
│   ├── exportTimestamped.ts      # Timestamped export script -> csv/open_requests_YYYY-MM-DD_HH-MM-SS.csv
│   └── triggerError.ts           # Manual test script that deliberately triggers a non-200 status
├── tests/
│   └── exporter.test.ts          # Jest automated unit tests
├── jest.config.js
├── tsconfig.json
├── package.json
└── README.md
```

## Setup

Install dependencies:

```bash
npm install
```

## How to Run Each Script

### 1. Export Open Requests (`csv/open_requests.csv`)

Reads the paginated mock API starting at `/requests`, keeps only records where `status === "open"`, deduplicates by `id` (keeping the first open occurrence in order), and writes `csv/open_requests.csv`.

```bash
npm run export
```

### 2. Export with Date and Time in Filename

Generates a new CSV file inside `csv/` with the current date and time in the filename (`csv/open_requests_YYYY-MM-DD_HH-MM-SS.csv`).

```bash
npm run export:timestamped
```

### 3. Manual Error Test (Deliberately Trigger Non-200 Status)

Simulates a `503` response on `/requests?page=2`. Reports the failing path and HTTP status, writes a new CSV file `csv/open_requests_503.csv` containing only the open records that succeeded before the failing page, leaves any existing `csv/open_requests.csv` untouched, and exits with a nonzero exit code (`1`).

```bash
npm run test:error
```

### 4. Automated Unit Tests (Jest)

Runs the Jest unit test suite covering pagination, strict `open` status filtering, deduplication and ordering, RFC 4180 CSV escaping, timestamped filenames, and non-200 error handling (verifying existing CSV files remain untouched).

```bash
npm test
```

### 5. Type-Check & Build

Compiles TypeScript with strict type checking:

```bash
npm run build
```

---

## Original Prompt

> Build a small TypeScript script that reads a paginated mock API and exports the open
> requests to CSV.
>
> Mock API responses
> /requests · HTTP 200
> {
> "items": [
> {"id": "R1", "title": "Check meter", "status": "open"},
> {"id": "R2", "title": "Close ticket", "status": "closed"}
> ],
> "next": "/requests?page=2"
> }
> /requests?page=2 · HTTP 200
> {
> "items": [
> {"id": "R1", "title": "Updated title", "status": "open"},
> {"id": "R3", "title": "Review pump, then log", "status": "open"}
> ],
> "next": null
> }
>
>
> Export Behavior:
>
> 1. Use the mock GET /requests endpoint. A local function that returns a status
> code and JSON for each path is sufficient. Start at /requests and follow the next path
> until it is null.
> 2. Keep only records whose status is exactly open. Deduplicate open records by id and
> keep the first open occurrence. Preserve the order in which those records were first
> seen.
> 3. Write open_requests.csv with the columns id,title. If any page returns a non-200
> status, report the failing path and status, exit with a nonzero code, and leave any
> existing CSV untouched.
> 4. Add a new script if we want to generate a new csv file with DATE and TIME in the filename
> 5. With this, create a script where I can deliberately trigger the error or the non-200 status ( manual test )
> 6. Create an automated test ( unit test ) using JEST. create a script too for this to run in the command line.  ( automated test)
>
> File Structure:
> 1. Csv output should be inside a csv directory.
> 2. All values should have type , follow typescript
> 3. Mock Request values can be in another ts file.
>
> Deliverables:
> 1. Create a README file , that gives us the instruction on how every script should be ran, tools, and this prompt should be added too. And also add the AI tool being used, in this case, CUrsor, The type of test.

## Suggestions

In this project/task, I used Cursor as my AI IDE tool. After planning , I used the prompt.pdf. For manual testing, I added a new script "npm run test:error" to deliberately trigger a non-200 status on page 2. This action creates a CSV file containing only the previously successful values. For successful results, running "npm run export" will overwrite the existing csv. For Automated testing , which can be run using "npm run test", I used JEST , one test suite with a total of 8 Test cases. I manually checked and verified the code and tests. 