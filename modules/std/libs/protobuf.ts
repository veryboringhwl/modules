import { lazyObject } from "../core/late.ts";
import { exportByProps } from "../core/match.ts";
import { mappings } from "../core/scope.ts";

import type * as ProtobufT from "protobufjs/minimal";

const ready = mappings.export<typeof ProtobufT>(
  "lib/protobuf",
  exportByProps("Reader", "Writer", "BufferReader")
);

export const Protobuf: typeof ProtobufT = lazyObject("Protobuf", ready);
