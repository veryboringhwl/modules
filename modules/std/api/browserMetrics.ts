import { lazyObject } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

export interface BrowserMetricsApi {
  getPageLoadTime(): PerformanceNavigationTiming | undefined;
  getResourceTiming(): PerformanceResourceTiming[];
  getTimeToFirstPaint(): number | undefined;
  getTimeToFirstContentfulPaint(): number | undefined;
  sendWebVitalsMetric(...args: unknown[]): void;
  getWebVitalsMetric(): unknown;
}

const ready = mappings.export<BrowserMetricsApi>(
  "api/browser-metrics",
  exportByProps("getWebVitalsMetric", "getPageLoadTime")
);

export const BrowserMetrics = lazyObject<BrowserMetricsApi>("BrowserMetrics", ready);
