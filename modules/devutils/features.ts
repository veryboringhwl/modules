import { Platform } from "/modules/std/api/index.ts";

type Logger = Console;

interface ProductStateApi {
  getValues?: () => Promise<unknown>;
  productStateApi: {
    putValues: (
      values: { pairs: Record<string, string> },
      options: Record<string, unknown>
    ) => Promise<unknown>;
    subValues: (filter: { keys: string[] }, callback: (data: unknown) => void) => unknown;
  };
}

interface EmployeeProductStateApi {
  getValues?: () => Promise<Record<string, string>>;
  cache?: { set?: (key: string, value: unknown) => void };
  notifySubscribers?: (values: Record<string, string>) => void;
}

interface SettingsWithEmployee {
  employee?: {
    isEmployee?: {
      productStateApi?: EmployeeProductStateApi;
    };
  };
}

const DEVELOPER_PRODUCT_STATE = "app-developer";
const DEVELOPER_PRODUCT_VALUE = "2";
const EMPLOYEE_PRODUCT_VALUE = "1";
const MAX_DEVTOOLS_RESTORES = 5;

let devtoolsSubscription: (() => void) | null = null;

function ensureDevtoolsSubscription(productState: ProductStateApi, logger: Logger): void {
  if (devtoolsSubscription) {
    return;
  }

  let restores = 0;
  let stopped = false;

  try {
    const subscription = productState.productStateApi.subValues(
      { keys: [DEVELOPER_PRODUCT_STATE] },
      (data) => {
        if (stopped) {
          return;
        }

        const current = (data as { pairs?: Record<string, string> } | undefined)?.pairs?.[
          DEVELOPER_PRODUCT_STATE
        ];
        if (current === DEVELOPER_PRODUCT_VALUE) {
          return;
        }

        if (restores >= MAX_DEVTOOLS_RESTORES) {
          stopped = true;
          logger.error(DEVELOPER_PRODUCT_STATE + " kept changing; stopped restoring it");
          return;
        }

        restores += 1;
        void productState.productStateApi
          .putValues({ pairs: { [DEVELOPER_PRODUCT_STATE]: DEVELOPER_PRODUCT_VALUE } }, {})
          .catch((error: unknown) => {
            logger.error("failed to restore " + DEVELOPER_PRODUCT_STATE, error);
          });
      }
    );

    devtoolsSubscription = typeof subscription === "function" ? (subscription as () => void) : null;
  } catch (error) {
    logger.error("failed to subscribe to " + DEVELOPER_PRODUCT_STATE, error);
  }
}

export function disposeDevtoolsSubscription(): void {
  devtoolsSubscription?.();
  devtoolsSubscription = null;
}

export async function enableDevtools(logger: Logger): Promise<void> {
  const productState = Platform.getProductStateAPI() as unknown as ProductStateApi;

  try {
    const values = (await productState.getValues?.()) as Record<string, string> | undefined;
    if (values?.[DEVELOPER_PRODUCT_STATE] !== DEVELOPER_PRODUCT_VALUE) {
      await productState.productStateApi.putValues(
        { pairs: { [DEVELOPER_PRODUCT_STATE]: DEVELOPER_PRODUCT_VALUE } },
        {}
      );
    }
  } catch (error) {
    logger.error("failed to enable devtools", error);
    return;
  }

  ensureDevtoolsSubscription(productState, logger);
}

export async function enableEmployeeMode(logger: Logger): Promise<void> {
  try {
    const settings = Platform.getSettingsAPI() as unknown as SettingsWithEmployee;
    const api = settings.employee?.isEmployee?.productStateApi;
    if (!api?.getValues) {
      logger.error("employee product state API is unavailable");
      return;
    }

    const values = await api.getValues();
    if (values["employee"] === EMPLOYEE_PRODUCT_VALUE) {
      return;
    }

    const next = { ...values, employee: EMPLOYEE_PRODUCT_VALUE };
    api.cache?.set?.("productState", next);
    api.notifySubscribers?.(next);
  } catch (error) {
    logger.error("failed to enable employee mode", error);
  }
}
