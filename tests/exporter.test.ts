import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import {
  ApiRequestError,
  buildTimestampedFileName,
  escapeCsvField,
  exportOpenRequestsToCsv,
  fetchOpenRequests,
  formatRequestsAsCsv,
} from "../src/exporter";
import { createMockGet, mockGet, mockGetWithError } from "../src/mockApi";
import { MockApiResponse, MockGetFn, RequestRecord } from "../src/types";

describe("Open Requests CSV Exporter", () => {
  describe("fetchOpenRequests", () => {
    it("follows pagination, keeps only status === 'open', deduplicates by id keeping the first open occurrence, and preserves order", () => {
      const records: RequestRecord[] = fetchOpenRequests("/requests", mockGet);

      expect(records).toEqual([
        { id: "R1", title: "Check meter", status: "open" },
        { id: "R3", title: "Review pump, then log", status: "open" },
      ]);
    });

    it("throws ApiRequestError with failing path and status when any page returns non-200", () => {
      expect(() =>
        fetchOpenRequests("/requests", mockGetWithError)
      ).toThrow(ApiRequestError);

      try {
        fetchOpenRequests("/requests", mockGetWithError);
      } catch (err: unknown) {
        expect(err).toBeInstanceOf(ApiRequestError);
        const apiErr: ApiRequestError = err as ApiRequestError;
        expect(apiErr.path).toBe("/requests?page=2");
        expect(apiErr.status).toBe(503);
        expect(apiErr.partialRecords).toEqual([
          { id: "R1", title: "Check meter", status: "open" },
        ]);
      }
    });

    it("ignores records whose status is not strictly 'open' (e.g., 'OPEN', 'open ', 'closed')", () => {
      const customDb: Readonly<Record<string, MockApiResponse>> = {
        "/requests": {
          status: 200,
          body: {
            items: [
              { id: "R1", title: "Uppercase", status: "OPEN" },
              { id: "R2", title: "Trailing space", status: "open " },
              { id: "R3", title: "Valid open", status: "open" },
            ],
            next: null,
          },
        },
      };
      const customGet: MockGetFn = createMockGet(customDb);
      const records: RequestRecord[] = fetchOpenRequests("/requests", customGet);

      expect(records).toEqual([
        { id: "R3", title: "Valid open", status: "open" },
      ]);
    });
  });

  describe("CSV formatting", () => {
    it("escapes fields containing commas, quotes, or newlines", () => {
      expect(escapeCsvField("Check meter")).toBe("Check meter");
      expect(escapeCsvField("Review pump, then log")).toBe(
        '"Review pump, then log"'
      );
      expect(escapeCsvField('Check "main" valve')).toBe(
        '"Check ""main"" valve"'
      );
    });

    it("formats records with id,title header", () => {
      const records: RequestRecord[] = [
        { id: "R1", title: "Check meter", status: "open" },
        { id: "R3", title: "Review pump, then log", status: "open" },
      ];

      expect(formatRequestsAsCsv(records)).toBe(
        'id,title\nR1,Check meter\nR3,"Review pump, then log"\n'
      );
    });
  });

  describe("buildTimestampedFileName", () => {
    it("includes date and time in the filename", () => {
      const fixedDate: Date = new Date(2026, 11, 19, 2, 34, 5);
      expect(buildTimestampedFileName(fixedDate)).toBe(
        "open_requests_2026-12-19_02-34-05.csv"
      );
    });
  });

  describe("exportOpenRequestsToCsv", () => {
    let tempDir: string;

    beforeEach(() => {
      tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "open-requests-test-"));
    });

    afterEach(() => {
      fs.rmSync(tempDir, { recursive: true, force: true });
    });

    it("writes open_requests.csv inside the output directory", () => {
      const result = exportOpenRequestsToCsv({
        outputDir: tempDir,
        fileName: "open_requests.csv",
        getPage: mockGet,
      });

      expect(result.recordsExported).toBe(2);
      expect(result.filePath).toBe(path.join(tempDir, "open_requests.csv"));

      const content: string = fs.readFileSync(result.filePath, "utf8");
      expect(content).toBe(
        'id,title\nR1,Check meter\nR3,"Review pump, then log"\n'
      );
    });

    it("leaves an existing CSV file untouched when a page returns a non-200 status", () => {
      const existingFilePath: string = path.join(tempDir, "open_requests.csv");
      const originalContent: string = "id,title\nOLD1,Existing record\n";
      fs.writeFileSync(existingFilePath, originalContent, "utf8");

      expect(() =>
        exportOpenRequestsToCsv({
          outputDir: tempDir,
          fileName: "open_requests.csv",
          getPage: mockGetWithError,
        })
      ).toThrow(ApiRequestError);

      const contentAfterError: string = fs.readFileSync(
        existingFilePath,
        "utf8"
      );
      expect(contentAfterError).toBe(originalContent);
    });
  });
});
