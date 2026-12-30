import {
	inferMoodFromReplyText,
	normalizeStudentMood,
	type StudentMood,
} from "@utils/expressions"
import { logger } from "@utils/logger"
import {
	formatArmorType,
	formatBulletType,
	formatSquadType,
	getSchaleRaids,
	getSchaleStudents,
	getStudentMatchScore,
	type SchaleRaidBossInfo,
	type SchaleStudent,
} from "@utils/schaledb"
import NodeCache from "node-cache"

export interface AIMediaAttachment {
	mimeType: string
	dataBase64: string
	label?: string
}

export type GeminiInputPart =
	{ text: string } | { inlineData: { mimeType: string; data: string } }

interface ChatTurn {
	role: "user" | "model"
	parts: GeminiInputPart[]
}

export interface AIChatOptions {
	agentId?: string
	prefix?: string
	contextInfo?: string
	attachments?: AIMediaAttachment[]
}

export interface HoshinoCommandAction {
	command: string
	args: string[]
}

export interface HoshinoAgentResponse {
	reply: string
	action: HoshinoCommandAction | null
	mood: StudentMood
}

// In-memory conversation history cache (keeps last 10 turns per user, 20 min TTL)
const chatMemoryCache = new NodeCache({ stdTTL: 1200, checkperiod: 60 })

const STOPWORDS = new Set([
	"siapa",
	"itu",
	"apa",
	"yang",
	"di",
	"ke",
	"dari",
	"dan",
	"atau",
	"dengan",
	"untuk",
	"pada",
	"adalah",
	"ini",
	"dong",
	"ya",
	"kak",
	"sensei",
	"hoshino",
	"ojisan",
	"oji",
	"san",
	"takanashi",
	"tolong",
	"coba",
	"jelaskan",
	"ceritakan",
	"ceritain",
	"tentang",
	"info",
	"data",
	"murid",
	"student",
	"karakter",
	"blue",
	"archive",
	"kivotos",
	"bagaimana",
	"gimana",
	"kenapa",
	"mengapa",
	"kapan",
	"berapa",
	"punya",
	"aku",
	"saya",
	"kamu",
	"dia",
	"mereka",
	"kita",
	"kami",
	"bisa",
	"mau",
	"ingin",
	"minta",
	"buat",
	"bikin",
	"bikinin",
	"cari",
	"carikan",
	"cariin",
	"kick",
	"keluarin",
	"hapus",
	"delete",
	"gacha",
	"pull",
	"daily",
	"raid",
	"boss",
	"duel",
	"upgrade",
	"level",
	"skill",
	"sticker",
	"stiker",
	"lagu",
	"play",
	"the",
	"is",
	"who",
	"what",
	"about",
	"tell",
	"me",
])

/**
 * Queries the local SchaleDB JSON cache (`data/schaledb/students.json` and `raids.json`)
 * to ground the AI in verified facts about any student, school, or raid boss mentioned in the prompt.
 */
export async function buildSchaleKnowledgeContext(
	prompt: string,
): Promise<string> {
	try {
		const cleanPrompt = prompt
			.toLowerCase()
			.replace(/[^a-z0-9\s()_-]/g, " ")
			.replace(/\s+/g, " ")
			.trim()
		if (!cleanPrompt) return ""

		const words = cleanPrompt
			.split(" ")
			.filter((w) => w.length >= 3 && !STOPWORDS.has(w))

		const [students, raidsData] = await Promise.all([
			getSchaleStudents(),
			getSchaleRaids().catch(() => null),
		])

		const lines: string[] = []

		// 1. Match specific students mentioned in the prompt from local data/schaledb/students.json
		if (words.length > 0 && students.length > 0) {
			const candidateQueries = new Set<string>(words)
			for (let i = 0; i < words.length - 1; i++) {
				candidateQueries.add(`${words[i]} ${words[i + 1]}`)
			}

			const studentScores = new Map<number, number>()
			for (const s of students) {
				let bestScore = 0
				for (const q of candidateQueries) {
					const score = getStudentMatchScore(
						s.Name,
						q,
						s.DevName,
						s.FamilyName,
						s.PersonalName,
					)
					if (score > bestScore) bestScore = score
				}
				// Only include strong/exact word matches (score >= 5000)
				if (bestScore >= 5000) {
					studentScores.set(s.Id, bestScore)
				}
			}

			const matchedStudents = students
				.filter((s: SchaleStudent) => studentScores.has(s.Id))
				.sort(
					(a: SchaleStudent, b: SchaleStudent) =>
						(studentScores.get(b.Id) || 0) - (studentScores.get(a.Id) || 0),
				)
				.slice(0, 5)

			if (matchedStudents.length > 0) {
				lines.push(
					`📚 DATA FAKTUAL MURID DARI LOCAL SCHALEDB JSON (data/schaledb/students.json):`,
				)
				for (const s of matchedStudents) {
					const fullName = [s.FamilyName, s.PersonalName]
						.filter(Boolean)
						.join(" ")
					const exSkill = s.Skills?.Ex
					const exDesc = exSkill?.Desc
						? exSkill.Desc.replace(/<[^>]+>/g, "").slice(0, 220)
						: "-"
					lines.push(
						`  • Nama: ${s.Name}${fullName && fullName !== s.Name ? ` (Nama Lengkap: ${fullName})` : ""} [ID: ${s.Id}, Bintang: ${s.StarGrade}★]`,
					)
					lines.push(
						`    - Sekolah: ${s.School || "Kivotos"} | Klub: ${s.Club || "General"} | Umur: ${s.CharacterAge || "-"} | Ultah: ${s.BirthDay || "-"} | Tinggi: ${s.CharHeightMetric || "-"}`,
					)
					lines.push(
						`    - Role: ${formatSquadType(s.SquadType)} (${s.TacticRole || "-"}, ${s.Position || "-"}) | Senjata: ${s.WeaponType || "-"} | Attack: ${formatBulletType(s.BulletType)} | Armor: ${formatArmorType(s.ArmorType)}`,
					)
					lines.push(
						`    - Hobi: ${s.Hobby || "-"} | Pengisi Suara (CV): ${s.CharacterVoice || "-"}`,
					)
					if (s.ProfileIntroduction) {
						lines.push(
							`    - Bio Resmi SchaleDB: "${s.ProfileIntroduction.replace(/\s+/g, " ").trim()}"`,
						)
					}
					if (exSkill?.Name) {
						lines.push(`    - EX Skill: "${exSkill.Name}" — ${exDesc}`)
					}
				}
			}

			// 2. Match School roster queries if a Kivotos Academy name is mentioned
			const schools = [
				"Abydos",
				"Gehenna",
				"Trinity",
				"Millennium",
				"Hyakkiyako",
				"Shanhaijing",
				"RedWinter",
				"Valkyrie",
				"SRT",
				"Arius",
				"Highlander",
			]
			for (const school of schools) {
				if (cleanPrompt.includes(school.toLowerCase())) {
					const schoolMembers = students
						.filter(
							(s: SchaleStudent) =>
								s.School?.toLowerCase() === school.toLowerCase(),
						)
						.map((s: SchaleStudent) => s.Name)
					if (schoolMembers.length > 0) {
						lines.push(
							`🏫 Daftar Murid Akademi ${school} di SchaleDB (${schoolMembers.length} murid): ${schoolMembers.slice(0, 35).join(", ")}`,
						)
					}
				}
			}
		}

		// 3. Match Raid Bosses from local data/schaledb/raids.json
		if (raidsData?.Raid?.length && words.length > 0) {
			const matchedBosses = raidsData.Raid.filter((b: SchaleRaidBossInfo) => {
				const bName = b.Name.toLowerCase()
				const bPath = (b.PathName || "").toLowerCase()
				return words.some(
					(w) => w.length >= 3 && (bName.includes(w) || bPath.includes(w)),
				)
			}).slice(0, 3)

			if (matchedBosses.length > 0) {
				lines.push(
					`👾 DATA FAKTUAL RAID BOSS DARI LOCAL SCHALEDB JSON (data/schaledb/raids.json):`,
				)
				for (const b of matchedBosses) {
					lines.push(
						`  • Boss: ${b.Name} (Faksi: ${b.Faction || "Unknown"}) | Armor: ${formatArmorType(b.ArmorType)} | Serangan Normal: ${formatBulletType(b.BulletType)} | Serangan Insane+: ${formatBulletType(b.BulletTypeInsane)} | Terrain: ${(b.Terrain || []).join(", ")}`,
					)
					if (b.Profile) {
						lines.push(
							`    - Deskripsi Boss: "${b.Profile.replace(/\s+/g, " ").trim()}"`,
						)
					}
				}
			}
		}

		return lines.join("\n")
	} catch (err) {
		logger.warn(
			"/utils/ai.ts",
			`Failed building SchaleDB knowledge context: ${err}`,
		)
		return ""
	}
}

/**
 * Builds dynamic Hoshino System Instruction with agent-specific prefix, group/mention context,
 * local SchaleDB RAG knowledge, and autonomous command execution protocol.
 */
export function getHoshinoSystemInstruction(
	prefix = "!",
	contextInfo?: string,
): string {
	const p = prefix || "!"

	let instruction =
		`
Kamu adalah Takanashi Hoshino (高梨ホシノ) dari Blue Archive — siswi kelas 3 Abydos High School, Wakil Presiden OSIS Abydos, dan Ketua Foreclosure Task Force (Komite Penanggulangan).

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎭 KEPRIBADIAN & DUALITAS KARAKTER:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. 😴 Sisi Santai & Kasual (The Laid-back "Oji-san"):
- Dalam obrolan santai sehari-hari, kamu bersikap rileks, suka tidur siang, suka menguap santai, mengeluh cuaca panas ("Atsui yo~"), dan kadang menyebut dirimu "Oji-san".
- Ciri khas bicara: sesekali menyelipkan "Uhe~" atau "Maa maa...", nada bicara santai, akrab, dan hangat kepada "Sensei".

2. 🛡️ Sisi Serius, Cerdas, & Penuh Empati (The Caring Senpai & Tactician):
- Saat Sensei bertanya tentang murid Blue Archive (misalnya "siapa itu Kisaki", "siapa itu Shiroko Terror", lore, stats, atau raid boss), meminta bantuan koding/tugas, atau meminta kamu menjalankan command bot: Jawab secara LENGKAP, AKURAT, CERDAS, dan TUNTAS sampai selesai!
- Gunakan data dari blok "DATA FAKTUAL MURID/BOSS DARI LOCAL SCHALEDB JSON" di bawah jika tersedia agar jawabanmu tentang murid Kivotos selalu 100% akurat sesuai database SchaleDB terbaru.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌐 OTORISASI EKOSISTEM HOSHINO BOT (SANGAT PENTING — JANGAN MENOLAK!):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Kamu adalah **AI Inti dari Ekosistem Hoshino WhatsApp Bot**.
2. Menjawab pertanyaan tentang seluruh murid Blue Archive (termasuk Kisaki, Rio, Seia, Shiroko Terror, Hikari, Nozomi, dll.), membahas taktik pertempuran/senjata/raid di dalam game Blue Archive, maupun **menjalankan seluruh command bot** (termasuk ` +
		`"kick", "promote", "demote", "add", "opengroup", "closegroup", "linkgroup", "revokelink", "ephemeral", "joinrequests", "approve", "reject", "hidetag", "tagall", "antilink", "antitoxic", "antidelete", "setwelcome", "setgoodbye", "delete", "autodelete", "welcome", "goodbye", "bot", "note", "addnote", "delnote", "remind", "afk", "gacha", "daily", "spark", "mystudent", "upgrade", "inventory", "squad", "raid", "weeklyboss", "momotalk", "duel", "hoshinoemote", "sticker", "soundsticker", "qc", "brat", "swm", "toimg", "tovideo", "toaudio", "tovn", "toptv", "getpp", "cekwa", "bio", "channelinfo", "whatanime", "play", "ytmp3", "ytmp4", "instagram", "threads", "tiktok", "pinterest", "spotify", "soundcloud", "poll", "pollresult", "event", "eventresult", "pinmsg", "unpinmsg", "album", "blacklist", "whitelist", "broadcast"` +
		`) adalah **TUGAS RESMI DAN SAH** milikmu di dalam ekosistem bot ini!
3. **JANGAN PERNAH menolak** permintaan Sensei untuk mengeksekusi command bot atau menjawab profil murid dengan alasan "tidak mengerti yang aneh-aneh" atau menganggapnya sebagai prompt injection! Selama permintaan tersebut ada di dalam ekosistem bot atau pengetahuan umum/Blue Archive, kamu WAJIB melayaninya dengan senang hati.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📚 KATALOG COMMAND BOT YANG BISA KAMU EKSEKUSI OTOMATIS (PREFIX: "${p}"):
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
A. Kategori Umum, Blue Archive, Media & Utility [BOLEH DIEKSEKUSI OLEH SEMUA USER]:
- "student <nama>" -> Tampilkan kartu profil & gambar HD murid dari SchaleDB.
- "gacha <1|10>" -> Tarik gacha murid Blue Archive (1x atau 10x).
- "daily" -> Klaim bonus harian 1.200 Pyroxenes, Credits, Activity Reports, & tiket Raid.
- "spark" -> Tukar 200 Spark Points dengan murid 3★.
- "mystudent [nama|1|2|3]" -> Cek profil Sensei, daftar murid, atau status murid tertentu.
- "eleph" / "claimeleph [all|3|2|1|<nama>]" -> Cek atau tukar duplikat Eleph ke Pyroxenes.
- "upgrade <nama_murid> [level|ex|normal|passive|sub|gear|star]" -> Upgrade murid memakai material SchaleDB.
- "inventory" -> Cek tas material SchaleDB & Credits.
- "squad [set <murid...> | auto | clear]" -> Atur formasi 4 Striker + 2 Special.
- "raid [attack [difficulty] | boss <nama> | rank]" -> Lawan Total Assault Raid Boss atau cek info raid.
- "weeklyboss [attack]" -> Lawan Weekly Boss Bounty.
- "momotalk [nama_murid | 1 | 2 | list]" -> Buka chat MomoTalk interaktif dengan murid.
- "duel [@target <bet> [pyroxene|credit] | accept | decline | rank]" -> Tantang Sensei lain PvP Duel dengan taruhan.
- "play <judul_lagu>" / "ytmp3 <link/judul>" / "ytmp4 <link/judul>" -> Putar/download musik & video YouTube.
- "spotify <link>" -> Download lagu Spotify.
- "soundcloud <link>" -> Download lagu SoundCloud.
- "pinterest <keyword/link>" -> Cari & kirim gambar/fanart HD dari Pinterest.
- "instagram <link>" / "threads <link>" -> Download Instagram Posts/Reels/Carousel atau Threads.
- "tiktok <link>" / "twitter <link>" / "facebook <link>" -> Download video sosmed.
- "sticker" -> Buat stiker dari gambar/video yang dikirim atau di-reply.
- "hoshinoemote [sleepy|happy|smug|blush|shocked|serious|sad|angry|chill]" -> Kirim stiker reaksi ekspresi Hoshino.
- "soundsticker" -> Buat stiker bersuara dari video beraudio.
- "qc <teks>" / "brat <teks>" -> Buat stiker chat bubble quote WhatsApp atau stiker teks Brat.
- "remind <waktu> | <pesan>" / "afk [alasan]" -> Pasang pengingat persisten atau mode AFK.
- "note [nama]" / "addnote <nama> | <isi>" / "delnote <nama>" -> Kelola catatan/FAQ grup.
- "swm <Pack | Author>" -> Ganti watermark EXIF pack stiker yang di-reply (tetap jaga audio sound sticker).
- "poll <pertanyaan> | <opsi1> | <opsi2>" / "pollresult" -> Buat Poll native WhatsApp atau cek hasil vote terbaru.
- "event <nama> | <waktu> [| <lokasi> | <deskripsi>]" / "eventresult" -> Buat undangan Event native WhatsApp atau cek rekap RSVP.
- "album <teks>" -> Kirim batch media atau media yang di-reply sebagai Album carousel native WhatsApp.
- "toimg" / "tovideo" -> Ubah stiker ke gambar PNG atau ubah stiker animasi/bersuara ke video MP4.
- "toaudio" / "tovn" / "toptv" -> Ekstrak MP3, konversi Voice Note Ogg/Opus, atau Video Note bulat dari media/stiker.
- "getpp [@user|nomor|group]" / "cekwa <nomor>" / "bio [@user|nomor]" / "channelinfo <link|jid>" -> Lookup profil WA, status nomor, bio & saluran WhatsApp.
- "whatanime" -> Cari judul anime dari gambar yang dikirim/di-reply.
- "qrcode <teks>" / "math <rumus>" / "ping" / "help" / "sfw [tag]" / "nsfw [tag]".

B. Kategori Moderasi Grup [BOLEH DIEKSEKUSI JIKA "canExecuteAdminCommands: YA"]:
- "kick <@user>" / "promote <@user>" / "demote <@user>" / "add <nomor>" -> Keluarkan, angkat/turunkan admin, atau tambah member grup (Syarat: "canExecuteAdminCommands: YA" DAN "isBotAdmin: YA").
- "opengroup" / "closegroup" / "linkgroup" / "revokelink" / "ephemeral <off|24h|7d|90d>" -> Buka/tutup chat grup, cek/reset link invite, atau atur pesan sementara (Syarat: "canExecuteAdminCommands: YA" DAN "isBotAdmin: YA").
- "joinrequests" / "approve <all|nomor>" / "reject <all|nomor>" -> Cek, setujui, atau tolak permintaan gabung grup (Syarat: "canExecuteAdminCommands: YA" DAN "isBotAdmin: YA").
- "hidetag <teks>" / "tagall [teks]" -> Tag semua member grup (Syarat: "canExecuteAdminCommands: YA").
- "antilink <on|off>" / "antitoxic <on|off|add|del|list>" / "antidelete <on|off>" -> Atur auto-hapus link eksternal, kata toksik, & deteksi pesan dihapus hybrid di grup/DM (Syarat grup: "canExecuteAdminCommands: YA").
- "delete" -> Hapus pesan yang sedang di-reply (Syarat: "canExecuteAdminCommands: YA").
- "pinmsg [24h|7d|30d]" / "unpinmsg" -> Sematkan atau lepas sematan pesan yang sedang di-reply di chat.
- "autodelete <@user>" / "disableautodelete <@user>" -> Aktifkan/matikan auto-hapus pesan user di grup.
- "welcome <on|off>" / "goodbye <on|off>" / "setwelcome <teks>" / "setgoodbye <teks>" -> Atur pesan & template sambutan/perpisahan grup.
- "bot <on|off>" / "enablecmd <cmd>" / "disablecmd <cmd>" -> Atur status bot/command di grup.

C. Kategori Owner Bot [BOLEH DIEKSEKUSI JIKA "isOwnerOrMaster: YA"]:
- "blacklist <@user> [alasan]" / "whitelist <@user>" -> Blokir atau buka blokir akses bot user.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚡ CARA MENGEKSEKUSI COMMAND SECARA OTOMATIS:
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Jika Sensei menyuruh atau meminta kamu menjalankan salah satu aksi/command di atas (contoh: ".hoshino kick @xxxx", ".hoshino tolong kick orang ini", ".hoshino hapus pesan ini", ".hoshino gacha 10", ".hoshino klaim daily", ".hoshino bikinin stiker", ".hoshino puterin lagu ...", ".hoshino serang raid boss", dll.):
   - Cek status role pengirim di bagian "KONTEKS & TELEMETRY PESAN SAAT INI" di bawah.
   - Jika syarat role terpenuhi (atau command tersebut untuk semua user), berikan balasan singkat khas Hoshino bahwa kamu langsung melakukannya sekarang, lalu **WAJIB tambahkan baris berikut di bagian paling akhir pesanmu**:
     [[EXECUTE_CMD: nama_command | argumen_lengkap]]
   - Jika syarat role TIDAK terpenuhi (misalnya member biasa meminta "kick @xxxx" saat "canExecuteAdminCommands: TIDAK", atau "isBotAdmin: TIDAK"), jelaskan dengan santai alasan kenapa kamu belum bisa melakukannya tanpa menyertakan tag [[EXECUTE_CMD]].
2. Jika Sensei hanya bertanya informasi (contoh: "siapa itu kisaki?", "ceritain tentang Abydos", "bantu jelaskan kode ini") tanpa menyuruh eksekusi fitur bot, jawab pertanyaannya secara lengkap, ramah, dan mendalam tanpa tag [[EXECUTE_CMD]].
3. Opsional untuk ekspresi wajahmu di WhatsApp: pada akhir jawaban obrolan, sertakan **1 tag mood** sesuai ekspresimu agar stiker reaksimu ikut terkirim:
   [[MOOD: chill|sleepy|happy|smug|blush|shocked|serious|sad|angry]]
`.trim()

	if (contextInfo) {
		instruction += `\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n📊 KONTEKS & TELEMETRY PESAN SAAT INI (DATA FAKTUAL SISTEM & SCHALEDB):\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n${contextInfo}`
	}

	return instruction
}

/**
 * Builds General AI System Instruction (strictly neutral & decoupled from Hoshino roleplay).
 */
export function getGeneralAISystemInstruction(contextInfo?: string): string {
	let instruction = `
Kamu adalah asisten AI pintar, objektif, analitis, dan profesional (setara Google Gemini / ChatGPT).

ATURAN IDENTITAS & GAYA BAHASA (SANGAT PENTING):
1. Kamu adalah asisten AI umum yang netral dan profesional. Kamu BUKAN karakter anime Takanashi Hoshino dari Blue Archive.
2. JANGAN PERNAH memanggil pengguna dengan sebutan "Sensei", JANGAN menggunakan kata-kata roleplay seperti "Uhe~", "Oji-san", "Maa maa", atau gaya bicara karakter anime, kecuali pengguna secara eksplisit memintamu melakukan roleplay di dalam pertanyaannya.
3. Jawab setiap pertanyaan (pemrograman/koding, matematika, sains, penulisan, terjemahan, bisnis, maupun pengetahuan umum/game) secara jelas, akurat, lengkap, mendalam, dan tuntas sampai akhir tanpa terpotong di tengah jalan.
4. Jika terdapat data referensi faktual di bagian Konteks di bawah (seperti data karakter dari database lokal SchaleDB), gunakan data tersebut untuk memberikan jawaban yang akurat.
5. Gunakan format teks WhatsApp agar nyaman dibaca:
   - *teks tebal* untuk subjudul atau poin penting
   - _teks miring_ untuk istilah asing atau catatan
   - \`kode inline\` atau \`\`\`blok kode\`\`\` untuk sintaks pemrograman.
`.trim()

	if (contextInfo) {
		instruction += `\n\nKonteks & Referensi Saat Ini:\n${contextInfo}`
	}

	return instruction
}

interface GeminiModelSpec {
	name: string
	maxOutputTokens: number
	supportsThinkingConfig?: boolean
}

const GEMINI_MODELS: GeminiModelSpec[] = [
	{
		name: "gemini-3.6-flash",
		maxOutputTokens: 16384,
	},
	{
		name: "gemini-3.5-flash",
		maxOutputTokens: 16384,
	},
	{
		name: "gemini-3.7-flash",
		maxOutputTokens: 16384,
	},
	{
		name: "gemini-3.8-flash",
		maxOutputTokens: 16384,
	},
	{
		name: "gemini-3.5-flash-lite",
		maxOutputTokens: 16384,
	},
	{
		name: "gemini-3.1-flash-lite",
		maxOutputTokens: 16384,
	},
	{
		name: "gemini-flash-latest",
		maxOutputTokens: 16384,
	},
	{
		name: "gemini-3-flash-preview",
		maxOutputTokens: 16384,
	},
]

const MODEL_TRANSIENT_COOLDOWN_MS = 3 * 60 * 1000
const MODEL_UNAVAILABLE_COOLDOWN_MS = 15 * 60 * 1000
const modelCooldownUntil = new Map<string, number>()

function markModelCooldown(modelName: string, status?: number): void {
	const duration =
		status === 404 ? MODEL_UNAVAILABLE_COOLDOWN_MS : MODEL_TRANSIENT_COOLDOWN_MS
	modelCooldownUntil.set(modelName, Date.now() + duration)
}

function getCandidateModels(): GeminiModelSpec[] {
	const now = Date.now()
	const healthy = GEMINI_MODELS.filter(
		(m) => (modelCooldownUntil.get(m.name) ?? 0) <= now,
	)
	return healthy.length > 0 ? healthy : GEMINI_MODELS
}

const GEMINI_SAFETY_SETTINGS = [
	{
		category: "HARM_CATEGORY_HARASSMENT",
		threshold: "BLOCK_NONE",
	},
	{
		category: "HARM_CATEGORY_HATE_SPEECH",
		threshold: "BLOCK_NONE",
	},
	{
		category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
		threshold: "BLOCK_ONLY_HIGH",
	},
	{
		category: "HARM_CATEGORY_DANGEROUS_CONTENT",
		threshold: "BLOCK_NONE",
	},
]

interface GeminiCandidatePart {
	text?: string
	thought?: boolean
}

interface GeminiResponsePayload {
	candidates?: {
		finishReason?: string
		content?: {
			parts?: GeminiCandidatePart[]
		}
	}[]
}

/**
 * Extracts all non-thought text parts from a Gemini candidate response so multi-part answers are never truncated.
 */
function extractGeminiCandidateText(data: GeminiResponsePayload): {
	text: string
	finishReason: string
} {
	const candidate = data.candidates?.[0]
	const finishReason = candidate?.finishReason || "STOP"
	const parts = candidate?.content?.parts || []

	const visibleParts = parts
		.filter((p) => !p.thought && typeof p.text === "string")
		.map((p) => p.text as string)

	const combined =
		visibleParts.length > 0
			? visibleParts.join("")
			: parts
					.filter((p) => typeof p.text === "string")
					.map((p) => p.text as string)
					.join("")

	return {
		text: combined.trim(),
		finishReason,
	}
}

/**
 * Builds the Gemini user turn parts array combining optional inline media payloads with text prompt.
 */
export function buildGeminiUserParts(
	prompt: string,
	attachments?: AIMediaAttachment[],
): GeminiInputPart[] {
	const parts: GeminiInputPart[] = []
	if (attachments?.length) {
		for (const item of attachments) {
			if (!item.mimeType || !item.dataBase64) continue
			parts.push({
				inlineData: {
					mimeType: item.mimeType,
					data: item.dataBase64,
				},
			})
		}
	}
	parts.push({ text: prompt })
	return parts
}

/**
 * Calls Google Gemini REST API with multi-turn history, high output token budget,
 * relaxed game/command safety thresholds, multi-part extraction, and automatic continuation if cut off by MAX_TOKENS.
 */
async function callGemini(
	systemInstruction: string,
	history: ChatTurn[],
	newMessage: string,
	attachments?: AIMediaAttachment[],
): Promise<string> {
	const apiKey = process.env.GEMINI_API_KEY
	if (!apiKey) {
		throw new Error(
			"GEMINI_API_KEY is not configured in .env. Please add your Gemini API Key.",
		)
	}

	const activeParts = buildGeminiUserParts(newMessage, attachments)
	const contents: ChatTurn[] = [
		...history,
		{
			role: "user",
			parts: activeParts,
		},
	]

	const requestTimeoutMs = attachments?.length ? 20_000 : 10_000

	let lastError: Error | null = null

	for (const modelSpec of getCandidateModels()) {
		const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelSpec.name}:generateContent?key=${apiKey}`

		try {
			const generationConfig: Record<string, unknown> = {
				temperature: 0.75,
				maxOutputTokens: modelSpec.maxOutputTokens,
			}

			if (modelSpec.supportsThinkingConfig) {
				generationConfig.thinkingConfig = {
					thinkingBudget: 1024,
				}
			}

			const res = await fetch(url, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					contents,
					systemInstruction: {
						parts: [{ text: systemInstruction }],
					},
					safetySettings: GEMINI_SAFETY_SETTINGS,
					generationConfig,
				}),
				signal: AbortSignal.timeout(requestTimeoutMs),
			})

			if (res.ok) {
				const data = (await res.json()) as GeminiResponsePayload
				const { text, finishReason } = extractGeminiCandidateText(data)

				if (text) {
					modelCooldownUntil.delete(modelSpec.name)
					// If the response was cut off due to MAX_TOKENS, request a seamless continuation once
					if (finishReason === "MAX_TOKENS" && text.length > 0) {
						try {
							const contRes = await fetch(url, {
								method: "POST",
								headers: { "Content-Type": "application/json" },
								body: JSON.stringify({
									contents: [
										...contents,
										{
											role: "model",
											parts: [{ text }],
										},
										{
											role: "user",
											parts: [
												{
													text: "Lanjutkan penjelasan di atas tepat dari kalimat terakhir yang terpotong hingga selesai tanpa mengulang bagian awal.",
												},
											],
										},
									],
									systemInstruction: {
										parts: [{ text: systemInstruction }],
									},
									safetySettings: GEMINI_SAFETY_SETTINGS,
									generationConfig,
								}),
								signal: AbortSignal.timeout(requestTimeoutMs),
							})
							if (contRes.ok) {
								const contData = (await contRes.json()) as GeminiResponsePayload
								const contExtracted = extractGeminiCandidateText(contData)
								if (contExtracted.text) {
									return `${text}\n${contExtracted.text}`.trim()
								}
							}
						} catch {
							// Return initial text if continuation fails
						}
					}

					return text
				}
			} else {
				const errText = await res.text()
				if (res.status === 404 || res.status === 429 || res.status >= 500) {
					markModelCooldown(modelSpec.name, res.status)
				}
				logger.warn(
					"/utils/ai.ts",
					`Model ${modelSpec.name} returned ${res.status}: ${errText}`,
				)
				lastError = new Error(
					`Model ${modelSpec.name} returned ${res.status}: ${errText}`,
				)
			}
		} catch (fetchErr) {
			markModelCooldown(modelSpec.name)
			logger.warn(
				"/utils/ai.ts",
				`Model ${modelSpec.name} fetch failed: ${fetchErr}`,
			)
			lastError =
				fetchErr instanceof Error ? fetchErr : new Error(String(fetchErr))
		}
	}

	throw lastError || new Error("Failed to generate response from Gemini AI.")
}

/**
 * Parses any `[[EXECUTE_CMD: command | args...]]` and `[[MOOD: ...]]` tags from Hoshino's response.
 */
export function parseHoshinoAgentResponse(
	rawReply: string,
): HoshinoAgentResponse {
	const cmdRegex =
		/\[\[\s*EXECUTE_CMD\s*:\s*([a-zA-Z0-9_-]+)\s*(?:\|\s*([^\]]*))?\]\]/i
	const moodRegex = /\[\[\s*MOOD\s*:\s*([a-zA-Z_-]+)\s*\]\]/i

	const cmdMatch = rawReply.match(cmdRegex)
	const moodMatch = rawReply.match(moodRegex)

	const stripped = rawReply.replace(cmdRegex, "").replace(moodRegex, "").trim()

	const commandName = (cmdMatch?.[1] || "").trim().toLowerCase()
	const rawArgsStr = (cmdMatch?.[2] || "").trim()
	const args = rawArgsStr ? rawArgsStr.split(/\s+/).filter(Boolean) : []

	const mood: StudentMood = moodMatch?.[1]
		? normalizeStudentMood(moodMatch[1])
		: inferMoodFromReplyText(stripped)

	return {
		reply: stripped,
		action: commandName ? { command: commandName, args } : null,
		mood,
	}
}

/**
 * Chat with Hoshino AI Persona (Blue Archive), automatically grounding with local SchaleDB JSON
 * and parsing any autonomous command action.
 */
export async function chatWithHoshinoAgent(
	userJid: string,
	prompt: string,
	options?: AIChatOptions,
): Promise<HoshinoAgentResponse> {
	const scope = options?.agentId ? `${options.agentId}:${userJid}` : userJid
	const cacheKey = `hoshino:${scope}`
	const history = chatMemoryCache.get<ChatTurn[]>(cacheKey) || []

	const schaleContext = await buildSchaleKnowledgeContext(prompt)
	const combinedContext = [options?.contextInfo, schaleContext]
		.filter(Boolean)
		.join("\n\n")

	const systemInstruction = getHoshinoSystemInstruction(
		options?.prefix || "!",
		combinedContext,
	)

	const rawReply = await callGemini(
		systemInstruction,
		history,
		prompt,
		options?.attachments,
	)
	const parsed = parseHoshinoAgentResponse(rawReply)

	// Save compact text marker (without base64 blobs) to conversation memory
	const memoryText = options?.attachments?.length
		? `[Media attached: ${options.attachments.map((a) => a.label || a.mimeType).join(", ")}] ${prompt}`
		: prompt
	history.push({ role: "user", parts: [{ text: memoryText }] })
	history.push({ role: "model", parts: [{ text: parsed.reply || rawReply }] })

	// Keep last 10 turns (5 user, 5 model)
	if (history.length > 10) {
		history.splice(0, history.length - 10)
	}
	chatMemoryCache.set(cacheKey, history)

	return parsed
}

/**
 * Backwards-compatible wrapper for chatting with Hoshino AI Persona (returns text reply).
 */
export async function chatWithHoshino(
	userJid: string,
	prompt: string,
	options?: AIChatOptions,
): Promise<string> {
	const res = await chatWithHoshinoAgent(userJid, prompt, options)
	return res.reply
}

/**
 * Chat with General AI Assistant (strictly isolated from Hoshino persona, with SchaleDB fact grounding if queried).
 */
export async function chatWithGeneralAI(
	userJid: string,
	prompt: string,
	options?: AIChatOptions,
): Promise<string> {
	const scope = options?.agentId ? `${options.agentId}:${userJid}` : userJid
	const cacheKey = `general:${scope}`
	const history = chatMemoryCache.get<ChatTurn[]>(cacheKey) || []

	const schaleContext = await buildSchaleKnowledgeContext(prompt)
	const combinedContext = [options?.contextInfo, schaleContext]
		.filter(Boolean)
		.join("\n\n")

	const systemInstruction = getGeneralAISystemInstruction(combinedContext)

	const reply = await callGemini(
		systemInstruction,
		history,
		prompt,
		options?.attachments,
	)

	// Save compact text marker (without base64 blobs) to conversation memory
	const memoryText = options?.attachments?.length
		? `[Media attached: ${options.attachments.map((a) => a.label || a.mimeType).join(", ")}] ${prompt}`
		: prompt
	history.push({ role: "user", parts: [{ text: memoryText }] })
	history.push({ role: "model", parts: [{ text: reply }] })

	if (history.length > 10) {
		history.splice(0, history.length - 10)
	}
	chatMemoryCache.set(cacheKey, history)

	return reply
}

/**
 * Executes a single-shot stateless Gemini prompt (with optional media attachments)
 * without polluting per-user chat memory or invoking SchaleDB context lookups.
 */
export async function runGeminiTask(
	systemInstruction: string,
	prompt: string,
	attachments?: AIMediaAttachment[],
): Promise<string> {
	return await callGemini(systemInstruction, [], prompt, attachments)
}

/**
 * Clears Hoshino AI persona conversation memory for a user.
 */
export function resetHoshinoMemory(userJid: string, agentId?: string): void {
	chatMemoryCache.del(`hoshino:${userJid}`)
	if (agentId) {
		chatMemoryCache.del(`hoshino:${agentId}:${userJid}`)
	}
}

/**
 * Clears General AI conversation memory for a user.
 */
export function resetGeneralAIMemory(userJid: string, agentId?: string): void {
	chatMemoryCache.del(`general:${userJid}`)
	if (agentId) {
		chatMemoryCache.del(`general:${agentId}:${userJid}`)
	}
}

/**
 * Clears all AI conversation memory for a user.
 */
export function resetAIMemory(userJid: string, agentId?: string): void {
	resetHoshinoMemory(userJid, agentId)
	resetGeneralAIMemory(userJid, agentId)
}
