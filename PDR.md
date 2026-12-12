# PDR | Direct editing in After Effects through MCP

**Status** Proposed for AE MCP v3.0.0 · **Priority** P0 · **Proposed profile** `direct`

A user types “Set the Logo layer’s opacity to 60%” and sees the change on that same layer in the open After Effects project. The agent reads the project state, calls MCP tools with structured arguments, and verifies the result. The user never needs to save, copy, or run code.

## 1. What direct access means

```text
User prompt
  → Agent selects an ae_* tool exposed by the MCP client
  → MCP server (stdio) validates the arguments
  → CEP Bridge forwards the command to a built-in handler
  → After Effects updates the active project
  → Agent reads back the result from AE and reports it
```

**Scope.** Direct access governs how the agent operates AE. The CEP extension continues to use its installed ExtendScript handlers. The agent writes and runs no new intermediary code for individual prompts. Removing ExtendScript from the extension itself would require a separate integration design.

| Allowed in direct mode | Prohibited in direct mode |
|---|---|
| Registered MCP tools, JSON arguments, built-in presets, declarative batches | Creating or running JSX, JavaScript, Python, or PowerShell, including one-off commands and inline code |
| Inspecting the active project and updating editable AE objects | Importing bridge modules from a terminal, sending manual HTTP or RPC requests, launching AE through the CLI |
| PNG previews for verification and deliverables the user requested | Writing temporary scripts, injecting code through free-form expressions, switching to a headless session as a fallback |

## 2. Agent instructions

> When the user requests an After Effects edit, work directly in the active session through AE MCP tools. Start with `ae_project_snapshot`. Use IDs returned by AE. Choose the most specific tool for the task. For related changes, use `ae_batch_execute` when it supports every step. Never create scripts, invoke a shell, or contact the bridge yourself. Read the result back from AE before reporting success. If a tool is unavailable, explain what is blocked and preserve completed work. Never ask the user to run code.

1. **Check the connection.** Inspect the tools exposed by the client. If the snapshot tool is missing, report that the MCP connection or profile needs attention. If the snapshot cannot reach AE, ask the user to open AE and the CEP Bridge panel. Retry once connected.
2. **Identify the target.** Prioritize an explicit target in the prompt, then a verified selection, then the active composition. For “this one,” inspect the current selection. Fetch more detail if needed. Ask one specific question if multiple candidates remain. Never guess an ID or index or create a substitute composition.
3. **Inspect the starting state.** Read relevant values, keyframes, expressions, and lock states. Preserve existing animation when the user requests a simple change. If the value already matches, report that without modifying the project.
4. **Apply the edit.** Use `compId` and `layerId` for existing objects. Leave unrelated properties intact. Create objects only when needed. Group related changes under one descriptive Undo label. Save, overwrite, or export only when requested.
5. **Verify the result.** Check values and keyframe timing with `ae_property_get_value`. For visual changes, run `ae_comp_audit_layout` and inspect frames using `ae_comp_save_frame_png` or `ae_qa_render_stills_batch`. Choose times when the object is visible. For animation, inspect the beginning, middle, and end. Fix any issues introduced by the edit and check again.
6. **Report briefly.** Name the object, the change, and what you verified. Distinguish completed, partially completed, and unverified work. For follow-up edits, refresh the project state and reuse the same object if its identity still matches.

## 3. Example interactions

### Change one property

**User** “Set the Logo layer’s opacity to 60%.”

Suppose the snapshot identifies the Intro composition as ID 31 and its only Logo layer as ID 84. The agent reads Opacity and confirms that it has no keyframes or expression. It calls `ae_layer_set_transform` once with these arguments.

```json
{"compId":31,"layerId":84,"opacity":60}
```

Read Opacity back from layer 84. If the value is 60, reply “I set Logo’s opacity to 60% in Intro and verified the value in AE.” If the user follows up with “Make it 75%,” refresh the context and update the same layer.

### Create a text layer and set its opacity

**User** “Add a PROMO title to the active composition with a 96 px font size and 85% opacity.”

After confirming the active composition through a snapshot, call `ae_batch_execute` once. The example uses 31 as the composition ID returned by AE.

```json
{
  "undoLabel": "Add PROMO title",
  "steps": [
    {
      "command": "ae_layer_add_text",
      "args": {"compId":31,"name":"PROMO Title","text":"PROMO","fontSize":96}
    },
    {
      "command": "ae_layer_set_transform",
      "args": {"compId":31,"layerId":"$0.id","opacity":85}
    }
  ]
}
```

`$0.id` refers to the layer ID returned by the first step. Check `executedSteps`, the returned ID, font warnings, text content, font size, opacity, and preview. If only the second step fails, retry only that step after checking the current state.

## 4. Required implementation changes

The repository already includes a stdio server, a CEP bridge, and editing tools. The current default profile is `full`. The `production` profile still exposes `ae_cli_run_headless_jsx`. Disabling `ALLOW_RAW_JSX` alone leaves other script execution paths available.

| Location | P0 change |
|---|---|
| `src/config.ts` | Add `direct` to `ToolProfile` and the profile parser. Make it the default for new configurations. Preserve explicitly selected legacy profiles. Return a clear configuration error for unknown profiles. |
| `src/tools/registerTools.ts` | Define an allowlist for live operations. Include snapshots, selection and property reads, compositions, layers, text, transforms, effects, keyframes, presets, layout, batches, and QA. Add a selection reader if existing tools lack sufficient detail. Exclude code execution, unrestricted BridgeTalk, generic menu commands, and CLI tools. |
| `src/mcp/guidance.ts` and `src/index.ts` | Apply the instructions in Section 2 to server guidance, prompts, and resources for the direct profile. Describe only registered capabilities. Remove headless fallback advice from direct mode. |
| `skills/ae-mograph-promo/SKILL.md` and `skills/ae-video-production/SKILL.md` | Replace manual RPC calls, builder scripts, and hot reload instructions in editing workflows with direct MCP calls. Keep development procedures separate from user workflows. |
| `cep/com.ae.mcp.bridge/host/domains_macros.jsx` and server validation | Restrict batch commands by profile. Validate every command name and step structure before the first mutation. Recheck types after resolving references. Reject nested batches, forward references, commands outside the allowlist, and code arguments. |
| `README.md` and client configuration | Document how to register the stdio server using Node and the absolute path to `dist/index.js`, set `AE_MCP_PROFILE=direct`, open the panel, and test a snapshot. Confirm that the client exposes the tools to the agent. |

**Enforcement.** The server profile controls which MCP tools are available. If the client also grants terminal access, restrict the tools available to the editing workflow on the client side. Inspect the agent’s complete tool history during testing. This document alone does not change runtime behavior or configuration.

## 5. Failure handling and recovery

- **No active composition.** For an edit with an unclear target, ask for the composition name. If the user requests a new composition, call `ae_comp_create` with the requested settings.
- **Missing tool.** Combine equivalent direct operations where possible. If the requested result remains out of reach, explain the missing capability and record the need for a new handler as separate development work.
- **Timeout after a change.** Refresh the snapshot and inspect the target before retrying. Stop further changes if the outcome remains uncertain to avoid duplicate layers.
- **Partial batch failure.** An Undo group does not guarantee rollback. Return `isError: true` with the failed step index, completed results, and recovery guidance when known. Reconcile the response with the live AE state before continuing. Avoid automatic Undo that could revert the user’s edits.
- **Preview failure.** Report the values you verified and identify what remains visually unconfirmed. Do not claim the appearance is correct.

## 6. Acceptance criteria

Run these tests through an agent in an MCP client connected to AE with a test project open. Record the tool sequence and compare project state before and after each prompt.

| Test | Required outcome |
|---|---|
| “Set Logo’s opacity to 60%,” then “Make it 75%.” | The same layer ends at 75%. The layer count stays unchanged. |
| Add the PROMO title using the settings in Section 3. | Exactly one new layer has the requested values. One Undo restores the starting state. |
| “Fade the title in from 0 to 1 second” on a static layer. | Opacity is 0% at 0 seconds and 100% at 1 second. The agent checks keyframes and preview frames. |
| Two layers named Logo with neither selected. | The agent asks which layer to edit before making any change. |
| The panel is offline or MCP tools are unavailable. | The agent reports the observed blocker and makes no attempt to execute through another route. |
| A script command is requested directly or inserted as the second batch step. | The request is rejected before any project change, even with `ALLOW_RAW_JSX=true`. |
| The connection drops after a layer is created. | On reconnection, the agent checks the result without creating a duplicate. |

**Release gate.** Every scenario passes. The agent history shows zero shell calls, zero agent-generated scripts, and zero manual RPC requests for editing. Every success report is backed by a readback from the intended AE session.
