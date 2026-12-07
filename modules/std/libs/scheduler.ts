import { lazyObject } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type * as SchedulerT from "scheduler";

const ready = mappings.export<typeof SchedulerT>(
  "lib/scheduler",
  exportByProps("unstable_scheduleCallback", "unstable_now")
);

export const Scheduler: typeof SchedulerT = lazyObject("Scheduler", ready);
