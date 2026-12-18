export type RequestStatus = "open" | "closed" | string;

export interface RequestRecord {
  id: string;
  title: string;
  status: RequestStatus;
}

export interface PaginatedRequestsResponse {
  items: RequestRecord[];
  next: string | null;
}

export interface MockApiErrorBody {
  error: string;
}

export interface MockApiResponse {
  status: number;
  body: PaginatedRequestsResponse | MockApiErrorBody;
}

export type MockGetFn = (path: string) => MockApiResponse;

export interface ExportOptions {
  startPath?: string;
  outputDir?: string;
  fileName?: string;
  getPage?: MockGetFn;
}

export interface ExportResult {
  filePath: string;
  recordsExported: number;
}
