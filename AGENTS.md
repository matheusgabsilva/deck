# Project Instructions — Ulanzi Deck D200 Plugins

This repository is dedicated to developing plugins for **Ulanzi Studio**, targeting the **Ulanzi Deck D200** as the primary device.

## Mandatory Skill & References

1. **Always use the `ulanzi-plugin` skill** (`.agents/skills/ulanzi-plugin/SKILL.md`) whenever creating, editing, validating, or debugging Ulanzi Studio plugins.
2. **Consult official documentation before implementing**:
   - Skill workflow: `.agents/skills/ulanzi-plugin/references/plugin-workflow.md`
   - Protocol V3.1.0 specification & notes: `.agents/skills/ulanzi-plugin/references/js-plugin-protocol-V3.1.0.md` and `.agents/skills/ulanzi-plugin/references/protocol-v3.1-notes.md`
   - Example catalog: `.agents/skills/ulanzi-plugin/references/examples.md`
3. **Use the official SDK as primary code reference**:
   - Vendored at `vendor/UlanziDeckPlugin-SDK/` (`common-html/`, `common-node/`, `demo/`, `manifest.md`, `UlanziDeckSimulator/`).
   - Note that the SDK implements **Protocol V2.1.2** (Studio 3.0.11 baseline), while the `ulanzi-plugin` skill covers **Protocol V3.1.0** (Studio 3.3.0+ features). Do not mix incompatible protocol payloads without checking `Software.MinVersion` and host compatibility.

## Target Hardware: Ulanzi Deck D200

- Preserve compatibility with **Ulanzi D200** (`Devices: ["D200", "D200H", "D200X"]` by default for new D200-series actions unless hardware constraints require narrowing).
- Declare `Controllers` accurately (`["Keypad"]` for key actions; D200 does not have physical dials/encoders).
- Target the embedded Node.js runtime compatibility (**Node 20.12.2**) for Node-based plugins (`CodePath` `.js`).
- Prefer `196x196` PNG icons for keys, actions, categories, and plugin icons.

## Simulator & Validation Gates

- Use `vendor/UlanziDeckPlugin-SDK/UlanziDeckSimulator/` when applicable to test WebSocket lifecycle and V2.x events (`add`, `clear`, `keydown`, `keyup`, `setactive`, settings, etc.), keeping in mind that V3.1.0-only commands (`setState`, `setImage`, `setTitle`) and real hardware behavior require testing in Ulanzi Studio.
- Before considering any plugin complete, run the official validator:
  ```bash
  python3 .agents/skills/ulanzi-plugin/scripts/validate_plugin.py <path/to/com.ulanzi.example.ulanziPlugin> --strict-icons
  ```
- Never claim on-device validation from static checks or simulator runs alone.
