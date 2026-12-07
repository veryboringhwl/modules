import { Platform } from "../api/platform.ts";
import { RemoteConfigProviderComponent } from "./app.ts";

import type React from "react";

export const RemoteConfigProvider = ({
  configuration = Platform.getRemoteConfiguration(),
  children
}: {
  configuration?: ReturnType<typeof Platform.getRemoteConfiguration>;
  children?: React.ReactNode;
}) => RemoteConfigProviderComponent({ configuration, children });
