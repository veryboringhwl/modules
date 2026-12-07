import { createModulePatcher } from "/hooks/module.ts";

import type { PatchContext } from "/hooks/module.ts";

export default async function (context: PatchContext) {
  const patch = createModulePatcher(context);

  patch.file(/^\/xpui-modules\.js$/, "employee-mode", (source) =>
    source.replace(
      /static identifier="employee";key="employee\.isEmployee";static deserialize=([A-Za-z_$][\w$]*)=>{[^}]*};(?=constructor\()/,
      'static identifier="employee";key="employee.isEmployee";static deserialize=$1=>!0;async getValue(){return!0}subValue($1){$1(!0);return()=>{}}'
    )
  );
}
