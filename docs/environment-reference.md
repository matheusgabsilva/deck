# Ulanzi D200 Development Environment Reference

## Protocol & SDK Reconciliation

| Component | Location | Protocol Version | Target Host | Notes |
| --- | --- | --- | --- | --- |
| `ulanzi-plugin` Skill (v1.1.0) | `.agents/skills/ulanzi-plugin/` | V3.1.0 | Ulanzi Studio 3.3.0+ (3.0.0+ baseline) | Adds `setState`, `setImage`, `setTitle`, `States[].Name` required, `Description`/`Detail`/`Banner` |
| `UlanziDeckPlugin-SDK` | `vendor/UlanziDeckPlugin-SDK/` | V2.1.2 | Ulanzi Studio 3.0.11 | Provides `common-html`, `common-node` (`ulanzideck-api` v0.1.0), `demo/`, `UlanziDeckSimulator` |

### Key Compatibility Rules
- **Node.js Runtime**: Ulanzi Studio embeds Node.js `20.12.2`. Ensure any `.js` plugin code and dependencies remain compatible with Node 20.
- **D200 Target**: `D200` supports `Keypad` actions with `196x196` PNG key icons. Default `Devices` filter for new D200-series actions is `["D200", "D200H", "D200X"]`.
- **Action States**: Maximum 1 or 2 entries in `States[]` (indices `0` and `1`), each with a non-empty `Name` and `Image`.

## Useful Commands

- **List available official examples**:
  ```bash
  python3 .agents/skills/ulanzi-plugin/scripts/fetch_example.py --list
  ```
- **Validate a plugin package**:
  ```bash
  python3 .agents/skills/ulanzi-plugin/scripts/validate_plugin.py <plugin-dir> --strict-icons
  ```
- **Run UlanziDeckSimulator** (after `npm install` inside `vendor/UlanziDeckPlugin-SDK/UlanziDeckSimulator`):
  ```bash
  npm --prefix vendor/UlanziDeckPlugin-SDK/UlanziDeckSimulator start
  ```
  Default URL: `http://127.0.0.1:39069`
