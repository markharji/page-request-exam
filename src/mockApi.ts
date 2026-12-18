import { MockApiResponse, MockGetFn } from "./types";

export const MOCK_REQUESTS_DB: Readonly<Record<string, MockApiResponse>> = {
  "/requests": {
    status: 200,
    body: {
      items: [
        { id: "R1", title: "Check meter", status: "open" },
        { id: "R2", title: "Close ticket", status: "closed" },
      ],
      next: "/requests?page=2",
    },
  },
  "/requests?page=2": {
    status: 200,
    body: {
      items: [
        { id: "R1", title: "Updated title", status: "open" },
        { id: "R3", title: "Review pump, then log", status: "open" },
      ],
      next: null,
    },
  },
};

export const MOCK_ERROR_REQUESTS_DB: Readonly<Record<string, MockApiResponse>> =
  {
    "/requests": {
      status: 200,
      body: {
        items: [
          { id: "R1", title: "Check meter", status: "open" },
          { id: "R2", title: "Close ticket", status: "closed" },
        ],
        next: "/requests?page=2",
      },
    },
    "/requests?page=2": {
      status: 503,
      body: {
        error: "Service Unavailable (simulated failure on page 2)",
      },
    },
  };

export function createMockGet(
  db: Readonly<Record<string, MockApiResponse>>
): MockGetFn {
  return (path: string): MockApiResponse => {
    const response: MockApiResponse | undefined = db[path];
    if (!response) {
      return {
        status: 404,
        body: { error: `Not Found: ${path}` },
      };
    }
    return response;
  };
}

export const mockGet: MockGetFn = createMockGet(MOCK_REQUESTS_DB);

export const mockGetWithError: MockGetFn = createMockGet(
  MOCK_ERROR_REQUESTS_DB
);
