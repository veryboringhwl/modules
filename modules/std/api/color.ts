import { liveCallable } from "../core/late.ts";
import { mappingNow } from "../core/mappings.ts";
import { exportByProps, exportBySource } from "../core/match.ts";
import { ignoreStdAbort, mappings } from "../core/scope.ts";

export type Color = Function & {
  Format: any;
  CSSFormat: any;
  fromHex(value: string): Color;
  fromCSS(value: string): Color;
  parse(value: string): Color;
  toCSS(format?: any): string;
};

const main = mappings.export<Color>("api/color/main", exportBySource("this.rgb"));
const format = mappings.export<any>("api/color/format", exportByProps("RGBA"));

void main.catch(ignoreStdAbort);
void format.catch(ignoreStdAbort);

export const colorReady: Promise<void> = Promise.all([main, format]).then(() => undefined);

void colorReady.catch(ignoreStdAbort);

export const Color: Color = liveCallable<Color>("Color", () => {
  const mainValue = mappingNow<Color>("api/color/main");
  const formatValue = mappingNow<any>("api/color/format");

  if (!mainValue || !formatValue) {
    return undefined;
  }

  return Object.assign(mainValue, {
    Format: formatValue,
    CSSFormat: formatValue
  }) as Color;
});
