import {
	createCipheriv,
	createDecipheriv,
	createHash,
	randomBytes,
} from "node:crypto"
import {
	chmodSync,
	existsSync,
	mkdirSync,
	readFileSync,
	writeFileSync,
} from "node:fs"
import { join } from "node:path"
import { resolveDataSubdir } from "@utils/androidShim"

const VAULT_KEY_FILENAME = ".hoshino_vault_key"
let cachedMasterKey: Buffer | null = null

/**
 * Resolves the 32-byte AES-256-GCM master key for encrypting stored AI provider API keys.
 * Priority: `HOSHINO_SETTINGS_KEY` env var -> persistent auto-generated key in `HOSHINO_DATA_DIR`
 * (stored outside Android OTA Slot A/B so keys survive app updates).
 */
function resolveMasterKey(): Buffer {
	if (cachedMasterKey) return cachedMasterKey

	const envKey = process.env.HOSHINO_SETTINGS_KEY?.trim()
	if (envKey) {
		cachedMasterKey = createHash("sha256").update(envKey).digest()
		return cachedMasterKey
	}

	const dir = resolveDataSubdir("data")
	if (!existsSync(dir)) {
		mkdirSync(dir, { recursive: true })
	}
	const keyFile = join(dir, VAULT_KEY_FILENAME)

	if (existsSync(keyFile)) {
		try {
			const hex = readFileSync(keyFile, "utf-8").trim()
			if (/^[0-9a-f]{64}$/i.test(hex)) {
				cachedMasterKey = Buffer.from(hex, "hex")
				return cachedMasterKey
			}
		} catch {
			// Fall through to regenerate
		}
	}

	const fresh = randomBytes(32)
	writeFileSync(keyFile, fresh.toString("hex"), { encoding: "utf-8" })
	try {
		chmodSync(keyFile, 0o600)
	} catch {
		// Ignore on filesystems without POSIX chmod (e.g. Windows)
	}
	cachedMasterKey = fresh
	return fresh
}

/**
 * Encrypts a plaintext API key using AES-256-GCM (`v1:<ivHex>:<tagHex>:<cipherHex>`).
 */
export function encryptSecret(plaintext: string): string {
	const key = resolveMasterKey()
	const iv = randomBytes(12)
	const cipher = createCipheriv("aes-256-gcm", key, iv)
	const encrypted = Buffer.concat([
		cipher.update(plaintext, "utf-8"),
		cipher.final(),
	])
	const authTag = cipher.getAuthTag()
	return `v1:${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted.toString("hex")}`
}

/**
 * Decrypts an AES-256-GCM payload created by `encryptSecret()`.
 * Returns `null` if the payload is malformed or cannot be verified with the active key.
 */
export function decryptSecret(payload?: string | null): string | null {
	if (!payload) return null
	const parts = payload.split(":")
	if (parts.length !== 4 || parts[0] !== "v1") return null

	try {
		const [, ivHex, tagHex, dataHex] = parts
		if (!ivHex || !tagHex || !dataHex) return null
		const key = resolveMasterKey()
		const decipher = createDecipheriv(
			"aes-256-gcm",
			key,
			Buffer.from(ivHex, "hex"),
		)
		decipher.setAuthTag(Buffer.from(tagHex, "hex"))
		const decrypted = Buffer.concat([
			decipher.update(Buffer.from(dataHex, "hex")),
			decipher.final(),
		])
		return decrypted.toString("utf-8")
	} catch {
		return null
	}
}

/**
 * Produces a safe masked display preview for API keys (never reveals the secret body).
 */
export function maskApiKey(raw?: string | null): string | null {
	if (!raw) return null
	const trimmed = raw.trim()
	if (!trimmed) return null
	if (trimmed.length < 10) return "••••••"
	return `${trimmed.slice(0, 4)}…${trimmed.slice(-4)}`
}
