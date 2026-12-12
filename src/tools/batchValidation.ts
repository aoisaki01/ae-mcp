import { z } from "zod";
import type { ToolProfile } from "../config.js";

export interface RegisteredToolMeta {
  name: string;
  domainId: number;
  shape: Record<string, z.ZodTypeAny>;
  isCep: boolean;
  batchable: boolean;
}

export interface BatchStepInput {
  command: string;
  args?: Record<string, unknown>;
}

const BACKWARD_REF_RE = /^\$(\d+|prev)\.([A-Za-z_][A-Za-z0-9_]*)$/;
const SUSPICIOUS_REF_RE = /^\$(?:-\d+|next|\d+\.|prev\b|\d+$)/i;

const DIRECT_PROHIBITED_ARG_KEYS = new Set<string>([
  "code",
  "jsxcode",
  "scriptpath",
  "expression",
  "expressionenabled",
  "body",
  "rawjsx",
  "evalscript",
]);

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function scanArgsForRefsAndCode(
  profile: ToolProfile,
  val: unknown,
  stepIndex: number,
  fieldPath: string
): string | null {
  if (typeof val === "string") {
    const m = val.match(BACKWARD_REF_RE);
    if (m) {
      if (m[1] === "prev") {
        if (stepIndex === 0) {
          return `Batch step 0 (${fieldPath}) cannot use $prev reference.`;
        }
      } else {
        const refIdx = parseInt(m[1], 10);
        if (!Number.isInteger(refIdx) || refIdx < 0 || refIdx >= stepIndex) {
          return `Batch step ${stepIndex} (${fieldPath}) contains forward or out-of-range reference "${val}". Only steps 0..${Math.max(0, stepIndex - 1)} may be referenced.`;
        }
      }
      return null;
    }
    if (/(^|\.)[a-z0-9_]*(id|ids|index|indices)$/i.test(fieldPath) && SUSPICIOUS_REF_RE.test(val)) {
      return `Batch step ${stepIndex} (${fieldPath}) contains invalid reference syntax "${val}". Use "$prev.<field>" or "$<priorIndex>.<field>".`;
    }
    return null;
  }

  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i++) {
      const err = scanArgsForRefsAndCode(profile, val[i], stepIndex, `${fieldPath}[${i}]`);
      if (err) return err;
    }
    return null;
  }

  if (isPlainObject(val)) {
    for (const [k, childVal] of Object.entries(val)) {
      if (profile === "direct" && DIRECT_PROHIBITED_ARG_KEYS.has(k.toLowerCase())) {
        return `Batch step ${stepIndex} (${fieldPath}.${k}): code argument "${k}" is prohibited in direct mode.`;
      }
      const err = scanArgsForRefsAndCode(profile, childVal, stepIndex, `${fieldPath}.${k}`);
      if (err) return err;
    }
  }

  return null;
}

function unwrapSchema(schema: z.ZodTypeAny): {
  inner: z.ZodTypeAny;
  isOptional: boolean;
  isNullable: boolean;
  hasDefault: boolean;
} {
  let cur: z.ZodTypeAny = schema;
  let isOptional = false;
  let isNullable = false;
  let hasDefault = false;

  while (cur) {
    const def = (cur as unknown as { _def?: { typeName?: string; innerType?: z.ZodTypeAny; schema?: z.ZodTypeAny } })._def;
    const tn = def?.typeName;
    if (tn === "ZodOptional" && def?.innerType) {
      isOptional = true;
      cur = def.innerType;
    } else if (tn === "ZodNullable" && def?.innerType) {
      isNullable = true;
      cur = def.innerType;
    } else if (tn === "ZodDefault" && def?.innerType) {
      hasDefault = true;
      isOptional = true;
      cur = def.innerType;
    } else if (tn === "ZodEffects" && def?.schema) {
      cur = def.schema;
    } else {
      break;
    }
  }

  return { inner: cur, isOptional, isNullable, hasDefault };
}

function validateValueAllowingRefs(
  schema: z.ZodTypeAny,
  val: unknown,
  stepIndex: number,
  fieldPath: string
): string | null {
  const { inner, isOptional, isNullable } = unwrapSchema(schema);

  if (val === undefined) {
    if (isOptional) return null;
    return `${fieldPath}: required value is missing.`;
  }
  if (val === null) {
    if (isNullable) return null;
    return `${fieldPath}: null is not allowed here.`;
  }

  if (typeof val === "string" && BACKWARD_REF_RE.test(val)) {
    // Bounds were already checked by scanArgsForRefsAndCode; concrete resolved type will be rechecked at runtime.
    return null;
  }

  const def = (inner as unknown as {
    _def?: {
      typeName?: string;
      type?: z.ZodTypeAny;
      items?: z.ZodTypeAny[];
      options?: z.ZodTypeAny[];
      valueType?: z.ZodTypeAny;
    };
  })._def;
  const tn = def?.typeName;

  if (tn === "ZodObject") {
    if (!isPlainObject(val)) {
      return `${fieldPath}: expected object.`;
    }
    const objSchema = inner as z.ZodObject<Record<string, z.ZodTypeAny>>;
    const shape = objSchema.shape;
    for (const k of Object.keys(val)) {
      if (!Object.prototype.hasOwnProperty.call(shape, k)) {
        return `${fieldPath}: unknown argument "${k}".`;
      }
    }
    for (const [k, childSchema] of Object.entries(shape)) {
      const err = validateValueAllowingRefs(childSchema, val[k], stepIndex, `${fieldPath}.${k}`);
      if (err) return err;
    }
    return null;
  }

  if (tn === "ZodArray") {
    if (!Array.isArray(val)) {
      return `${fieldPath}: expected array.`;
    }
    if (def?.type) {
      for (let i = 0; i < val.length; i++) {
        const err = validateValueAllowingRefs(def.type, val[i], stepIndex, `${fieldPath}[${i}]`);
        if (err) return err;
      }
    }
    return null;
  }

  if (tn === "ZodTuple" && Array.isArray(def?.items)) {
    if (!Array.isArray(val) || val.length !== def.items.length) {
      return `${fieldPath}: expected tuple of length ${def.items.length}.`;
    }
    for (let i = 0; i < def.items.length; i++) {
      const err = validateValueAllowingRefs(def.items[i], val[i], stepIndex, `${fieldPath}[${i}]`);
      if (err) return err;
    }
    return null;
  }

  if (tn === "ZodUnion" && Array.isArray(def?.options)) {
    const errors: string[] = [];
    for (const opt of def.options) {
      const err = validateValueAllowingRefs(opt, val, stepIndex, fieldPath);
      if (!err) return null;
      errors.push(err);
    }
    return `${fieldPath}: value did not match expected union type (${errors[0]}).`;
  }

  if (tn === "ZodRecord") {
    if (!isPlainObject(val)) {
      return `${fieldPath}: expected record object.`;
    }
    if (def?.valueType) {
      for (const [rk, rv] of Object.entries(val)) {
        const err = validateValueAllowingRefs(def.valueType, rv, stepIndex, `${fieldPath}.${rk}`);
        if (err) return err;
      }
    }
    return null;
  }

  const parsed = schema.safeParse(val);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return `${fieldPath}: ${issue ? issue.message : "invalid value"}`;
  }
  return null;
}

export function validateBatchBeforeExecution(
  profile: ToolProfile,
  steps: unknown,
  registeredTools: Map<string, RegisteredToolMeta>,
  knownAllToolNames: Set<string>
): { ok: true; steps: BatchStepInput[] } | { ok: false; code: string; message: string } {
  if (!Array.isArray(steps) || steps.length === 0) {
    return {
      ok: false,
      code: "INVALID_BATCH_STRUCTURE",
      message: "ae_batch_execute requires a non-empty steps array.",
    };
  }

  const validatedSteps: BatchStepInput[] = [];

  for (let i = 0; i < steps.length; i++) {
    const rawStep = steps[i];
    if (!isPlainObject(rawStep)) {
      return {
        ok: false,
        code: "INVALID_BATCH_STRUCTURE",
        message: `Batch step ${i} must be an object with { command, args }.`,
      };
    }

    const cmd = rawStep.command;
    if (typeof cmd !== "string" || cmd.trim() === "") {
      return {
        ok: false,
        code: "INVALID_BATCH_STRUCTURE",
        message: `Batch step ${i} must specify a non-empty command string.`,
      };
    }

    if (cmd === "ae_batch_execute") {
      return {
        ok: false,
        code: "NESTED_BATCH_FORBIDDEN",
        message: `Batch step ${i}: nested ae_batch_execute is prohibited.`,
      };
    }

    if (rawStep.args !== undefined && !isPlainObject(rawStep.args)) {
      return {
        ok: false,
        code: "INVALID_BATCH_STRUCTURE",
        message: `Batch step ${i} (${cmd}): args must be a plain object.`,
      };
    }

    const meta = registeredTools.get(cmd);
    if (!meta) {
      const code = knownAllToolNames.has(cmd)
        ? "COMMAND_NOT_IN_PROFILE_ALLOWLIST"
        : "UNKNOWN_BATCH_COMMAND";
      return {
        ok: false,
        code,
        message: knownAllToolNames.has(cmd)
          ? `Batch step ${i}: command "${cmd}" is excluded from profile "${profile}".`
          : `Batch step ${i}: unknown command "${cmd}".`,
      };
    }

    if (!meta.batchable) {
      return {
        ok: false,
        code: "COMMAND_NOT_BATCHABLE",
        message: `Batch step ${i}: command "${cmd}" cannot be executed inside ae_batch_execute.`,
      };
    }

    const stepArgs = rawStep.args ?? {};
    const refOrCodeErr = scanArgsForRefsAndCode(profile, stepArgs, i, `steps[${i}].args`);
    if (refOrCodeErr) {
      const isCode = refOrCodeErr.includes("code argument");
      const isFwd = refOrCodeErr.includes("forward") || refOrCodeErr.includes("$prev");
      return {
        ok: false,
        code: isCode
          ? "PROHIBITED_CODE_ARGUMENT"
          : isFwd
            ? "INVALID_BATCH_REFERENCE"
            : "INVALID_BATCH_STRUCTURE",
        message: refOrCodeErr,
      };
    }

    const schemaErr = validateValueAllowingRefs(
      z.object(meta.shape),
      stepArgs,
      i,
      `steps[${i}].args`
    );
    if (schemaErr) {
      return {
        ok: false,
        code: "INVALID_BATCH_STEP_ARGS",
        message: `Batch step ${i} (${cmd}) failed pre-execution validation: ${schemaErr}`,
      };
    }

    validatedSteps.push({ command: cmd, args: stepArgs });
  }

  return { ok: true, steps: validatedSteps };
}
