import { ApiRequestError, exportOpenRequestsToCsv } from "./exporter";
import { ExportResult } from "./types";

function main(): void {
  try {
    const result: ExportResult = exportOpenRequestsToCsv({
      fileName: "open_requests.csv",
    });
    console.log(
      `Exported ${result.recordsExported} open request(s) to ${result.filePath}`
    );
  } catch (error: unknown) {
    if (error instanceof ApiRequestError) {
      console.error(
        `Export failed: path="${error.path}" returned HTTP status ${error.status}`
      );
    } else {
      console.error("Export failed:", error);
    }
    process.exit(1);
  }
}

main();
