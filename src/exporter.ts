import * as fs from "fs";
import * as path from "path";
import { mockGet } from "./mockApi";
import {
  ExportOptions,
  ExportResult,
  MockApiResponse,
  MockGetFn,
  PaginatedRequestsResponse,
  RequestRecord,
} from "./types";

export class ApiRequestError extends Error {
  public readonly path: string;
  public readonly status: number;
  public readonly partialRecords: RequestRecord[];

  constructor(
    failingPath: string,
    status: number,
    partialRecords: RequestRecord[] = []
  ) {
    super(`API request failed for path "${failingPath}" with HTTP status ${status}`);
    this.name = "ApiRequestError";
    this.path = failingPath;
    this.status = status;
    this.partialRecords = partialRecords;
  }
}

export function fetchOpenRequests(
  startPath: string = "/requests",
  getPage: MockGetFn = mockGet
): RequestRecord[] {
  const openRecords: RequestRecord[] = [];
  const seenOpenIds: Set<string> = new Set<string>();
  let currentPath: string | null = startPath;

  //Loop with the while loop until the currentPath is null
  while (currentPath !== null) {
    const response: MockApiResponse = getPage(currentPath);

    if (response.status !== 200) {
      throw new ApiRequestError(currentPath, response.status, openRecords);
    }

    const data: PaginatedRequestsResponse =
      response.body as PaginatedRequestsResponse;

    for (const item of data.items) {
      if (item.status === "open" && !seenOpenIds.has(item.id)) {
        seenOpenIds.add(item.id);
        openRecords.push(item);
      }
    }

    currentPath = data.next;
  }

  return openRecords;
}

//sanitizing the csv values
export function escapeCsvField(value: string): string {
  const needsQuotes: boolean =
    value.includes(",") ||
    value.includes('"') ||
    value.includes("\n") ||
    value.includes("\r");

  if (!needsQuotes) {
    return value;
  }

  const escaped: string = value.replace(/"/g, '""');
  return `"${escaped}"`;
}

//csv formatting the requests ( id , title )
export function formatRequestsAsCsv(records: RequestRecord[]): string {
  const header: string = "id,title";
  const rows: string[] = records.map(
    (record: RequestRecord): string =>
      `${escapeCsvField(record.id)},${escapeCsvField(record.title)}`
  );
  return `${[header, ...rows].join("\n")}\n`;
}

//Just for enhancement (Since we are expecting a daily export , appending a date and time will be useful )
export function buildTimestampedFileName(date: Date = new Date()): string {
  const pad = (n: number): string => String(n).padStart(2, "0");

  const year: number = date.getFullYear();
  const month: string = pad(date.getMonth() + 1);
  const day: string = pad(date.getDate());
  const hours: string = pad(date.getHours());
  const minutes: string = pad(date.getMinutes());
  const seconds: string = pad(date.getSeconds());

  return `open_requests_${year}-${month}-${day}_${hours}-${minutes}-${seconds}.csv`;
}

//Main function to export the open requests to a csv file
export function exportOpenRequestsToCsv(
  options: ExportOptions = {}
): ExportResult {
  const startPath: string = options.startPath ?? "/requests";
  const outputDir: string = options.outputDir ?? path.resolve(process.cwd(), "csv");
  const fileName: string = options.fileName ?? "open_requests.csv";
  const getPage: MockGetFn = options.getPage ?? mockGet;

  // Fetch and validate all pages BEFORE touching the filesystem so any
  // existing CSV file remains untouched if a page returns a non-200 status.
  const openRecords: RequestRecord[] = fetchOpenRequests(startPath, getPage);
  const csvContent: string = formatRequestsAsCsv(openRecords);

  fs.mkdirSync(outputDir, { recursive: true });
  const filePath: string = path.join(outputDir, fileName);
  fs.writeFileSync(filePath, csvContent, "utf8");

  return {
    filePath,
    recordsExported: openRecords.length,
  };
}
