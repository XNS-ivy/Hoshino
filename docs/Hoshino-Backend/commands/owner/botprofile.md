---
tags: [memory, backend, commands, owner, profile]
aliases: [botprofile command, setbotprofile]
updated: 2026-12-02
---

# 🪪 `botprofile` (`botprofile.ts`)

**Source Code**: [Hoshino-Backend/src/commands/owner/botprofile.ts](../../../../Hoshino-Backend/src/commands/owner/botprofile.ts)

> [!NOTE]
> Updates the authenticated bot WhatsApp account's About/Bio (`updateProfileStatus`), push name (`updateProfileName`), or avatar (`updateProfilePicture` / `removeProfilePicture`).

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `botprofile`, `setbotprofile`
- **Category**: `owner`
- **Access**: `"owner"` (`access: "owner"`)
- **Flags**: `allowedMediaTypes: ["text", "image"]`
- **Usage**:
  - `botprofile bio <new bio>`
  - `botprofile name <new name>`
  - `botprofile pp` *(attached or replied image)*
  - `botprofile pp remove`

## ⚙️ Execution Logic
- Routes `"bio"` / `"about"` -> `ctx.sock.updateProfileStatus()`.
- Routes `"name"` -> `ctx.sock.updateProfileName()`.
- Routes `"pp"` / `"avatar"` -> removes avatar or reads attached/quoted image via [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|resolveSourceMedia()]] and uploads via `ctx.sock.updateProfilePicture(meJid, buffer)`.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper.ts]], [[Hoshino-Backend/utils/logger|logger.ts]], `baileys`
