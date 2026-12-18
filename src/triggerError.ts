import * as fs from "fs";
import * as path from "path";
import {
  ApiRequestError,
  exportOpenRequestsToCsv,
  formatRequestsAsCsv,
} from "./exporter";
import { mockGetWithError } from "./mockApi";
import { ExportResult } from "./types";

function main(): void {
  console.log("Running manual error test (simulating non-200 HTTP response)...");
  const outputDir: string = path.resolve(process.cwd(), "csv");

  try {
    const result: ExportResult = exportOpenRequestsToCsv({
      outputDir,
      fileName: "open_requests.csv",
      getPage: mockGetWithError,
    });
    console.log(
      `Unexpected success: exported ${result.recordsExported} record(s) to ${result.filePath}`
    );
  } catch (error: unknown) {
    if (error instanceof ApiRequestError) {
      console.error(
        `Export failed: path="${error.path}" returned HTTP status ${error.status}`
      );

      fs.mkdirSync(outputDir, { recursive: true });
      const errorFilePath: string = path.join(
        outputDir,
        `open_requests_${error.status}.csv`
      );
      const partialCsv: string = formatRequestsAsCsv(error.partialRecords);
      fs.writeFileSync(errorFilePath, partialCsv, "utf8");

      console.error(
        `Wrote ${error.partialRecords.length} previously succeeded open request(s) to ${errorFilePath}`
      );
    } else {
      console.error("Export failed:", error);
    }
    process.exit(1);
  }
}

main();
