//==============================//
// 🤖 WhatsApp Bot by Althaf (FINAL STABLE v1.1)
// Fitur:
// - Prefix ( . )
// - Command: menu, ping, biodata, biodata2, pacar, stiker, grup, restart, idgrup
// - Blacklist: .bokp
// - Auto restart + webhook Discord error/restart log
// - Auto Quotes Harian Galau (acak setiap 24 jam)
//==============================//

import makeWASocket, { useMultiFileAuthState, downloadMediaMessage } from "@whiskeysockets/baileys";
import { config } from "./config.js";
import fs from "fs";
import qrcode from "qrcode-terminal";
import fetch from "node-fetch";

const prefix = config.prefix;
const ownerNumber = config.ownerNumber;
const webhookUrl = config.webhookUrl; // Webhook Discord kamu di config.js

// ===================== QUOTES GALAU HARIAN =====================
const quotesGalau = [
  "Kadang, diam adalah cara terbaik untuk melihat siapa yang benar-benar peduli.",
  "Aku tidak marah, hanya kecewa karena berharap terlalu tinggi.",
  "Cinta itu sederhana, yang rumit adalah egonya.",
  "Terkadang orang yang paling kamu inginkan justru orang yang paling harus kamu lepaskan.",
  "Aku baik-baik saja, cuma sedikit hancur saja.",
  "Kamu bahagia, aku berpura-pura bahagia. Sama-sama bahagia kan?",
  "Lucu ya, dulu kita sering ngobrol, sekarang cuma lihat status.",
  "Senyumku hari ini cuma untuk nutupin sedih yang gak bisa diceritain.",
  "Aku masih di sini, di tempat yang sama, dengan perasaan yang belum berubah.",
  "Mungkin aku terlalu berharap pada seseorang yang tidak pernah benar-benar peduli."
];

// ID grup tujuan quotes (ubah ke ID grup kamu)
const DAILY_QUOTE_TARGET = "120363403369025163@g.us"; // contoh ID grup

async function sendWebhookLog(title, message) {
  if (!webhookUrl) return;
  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "Althaf Bot Logger",
        avatar_url: "https://cdn.discordapp.com/attachments/1424756232798867616/1424989553982177280/ChatGPT_Image_Oct_7_2025_12_19_34_PM.png",
        embeds: [
          {
            title: title,
            description: message,
            color: 3447003,
            timestamp: new Date().toISOString(),
            footer: { text: "Bot WhatsApp by Althaf" },
          },
        ],
      }),
    });
  } catch (err) {
    console.log("Webhook gagal dikirim:", err);
  }
}

// Fungsi kirim quotes harian
function kirimQuotesHarian(sock) {
  const randomQuotes = quotesGalau[Math.floor(Math.random() * quotesGalau.length)];
  const message = `🌙 *Kata-kata Hari Ini*\n\n_"${randomQuotes}"_\n\n~ Althaf Bot`;

  sock.sendMessage(DAILY_QUOTE_TARGET, { text: message })
    .then(() => console.log(`[BOT INFO] Quotes harian terkirim: "${randomQuotes}"`))
    .catch(err => console.error(`[BOT ERROR] Gagal kirim quotes: ${err}`));
}

// ===================== START BOT =====================
async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState("./session");
  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: true,
  });

  sock.ev.on("creds.update", saveCreds);

  // Kirim quotes harian otomatis saat bot hidup
  sock.ev.on("connection.update", (update) => {
    const { connection } = update;
    if (connection === "open") {
      console.log("✅ Althaf Bot aktif dan mengirimkan quotes harian pertama.");
      kirimQuotesHarian(sock);
      setInterval(() => kirimQuotesHarian(sock), 24 * 60 * 60 * 1000); // setiap 24 jam
    }
  });

  // =============== PESAN HANDLER ===============
  sock.ev.on("messages.upsert", async (msgUpdate) => {
    const msg = msgUpdate.messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const from = msg.key.remoteJid;
    const isGroup = from.endsWith("@g.us");
    const type = Object.keys(msg.message)[0];
    const text =
      (type === "conversation"
        ? msg.message.conversation
        : msg.message[type]?.caption) || "";

    if (!text.startsWith(prefix)) return;

    const args = text.slice(prefix.length).trim().split(" ");
    const command = args.shift().toLowerCase();

    // === BLACKLISTED COMMAND ===
    if (command === "bokp") {
      await sock.sendMessage(from, { text: "🚫 Ciee kamu pasti mau Lihat 18+ 😏" });
      return;
    }

    // === COMMAND HANDLER ===
    switch (command) {
      case "menu":
        await sock.sendMessage(from, {
          text:
            `📜 *Menu Bot by Althaf*\n\n` +
            `1. .menu - Menampilkan daftar perintah\n` +
            `2. .ping - Tes respon bot\n` +
            `3. .biodata - Menampilkan biodata Farrel Althaf\n` +
            `4. .biodata2 - Biodata Vhaldhii\n` +
            `5. .pacar - Info tentang status pacar 😆\n` +
            `6. .stiker - Ubah foto jadi stiker WA\n` +
            `7. .grup - Info lengkap grup kami 🧑‍🤝‍🧑\n` +
            `8. .idgrup - Menampilkan ID grup ini\n` +
            `9. .restart - Restart bot (Admin Only)\n` +
            `10. .error - Simulasi error kirim ke webhook\n\n` +
            `⚠️ Command diblacklist: .bokp`,
        });
        break;

      case "ping":
        await sock.sendMessage(from, { text: "🏓 Pong! Bot by Althaf aktif 100%" });
        break;

      case "biodata":
        await sock.sendMessage(from, {
          text:
            `👤 *Biodata Farrel Althaf*\n\n` +
            `📍 Nama: Farrel Althaf\n` +
            `🎓 Jurusan: D3 Rekam Medis & Informasi Kesehatan\n` +
            `🎨 Hobi: Editing Photoshop & Percodingan Otodidak\n` +
            `🏠 Tempat Tinggal: Padang`,
        });
        break;

      case "biodata2":
        await sock.sendMessage(from, {
          text:
            `👤 *Biodata Vhaldhii*\n\n` +
            `📍 Nama: Rivaldhi Al Muzakki\n` +
            `🎓 Jurusan: D4 Teknik Telekomunikasi\n` +
            `🎨 Hobi: Studying Artificial Intelligence & Capital Markets\n` +
            `🏠 Tempat Tinggal: Padang`,
        });
        break;

      case "pacar":
        await sock.sendMessage(from, {
          text: "💞 Reason: Masih PDKT Sama seseorang yang berada di Malaysia 🇲🇾",
        });
        break;

      case "grup":
        await sock.sendMessage(from, {
          image: { url: "https://cdn.discordapp.com/attachments/1424756232798867616/1424988273389998080/f63a9595-d3e0-4c92-9700-5f75a2d9f92d.jpg" },
          caption:
            `👥 *Tentang Grup Kami*\n\n` +
            `📖 Reason: Grup kami adalah *Grup Yang Suka Healing* ✨\n` +
            `💼 Ketua Healing: *Farel Oktafiandri*\n\n` +
            `📋 *Struktur Grup Kami:*\n` +
            `👑 Farrel Althaf\n` +
            `🧑‍💻 Amar Gaurov\n` +
            `🧑‍💼 Farel Riski Hidayat\n` +
            `🎮 Muhammad Akbar\n` +
            `😎 Rivaldhi Al Muzakki\n` +
            `📱 Yusuf Saputra`,
        });
        break;

      case "stiker":
        await sock.sendMessage(from, {
          text: "🖼️ Reason: Silahkan drop foto yang kamu jadikan stiker dan berikan teks yang ingin kamu kasih ✨",
        });

        sock.ev.once("messages.upsert", async (update) => {
          const nextMsg = update.messages[0];
          if (nextMsg.message.imageMessage) {
            const buffer = await downloadMediaMessage(nextMsg, "buffer", {}, { logger: console });
            const output = "./sticker.webp";
            fs.writeFileSync(output, buffer);
            await sock.sendMessage(from, { sticker: fs.readFileSync(output) });
            fs.unlinkSync(output);
          } else {
            await sock.sendMessage(from, { text: "⚠️ Kamu belum mengirim gambar!" });
          }
        });
        break;

      case "idgrup":
        if (msg.key.remoteJid.endsWith("@g.us")) {
          await sock.sendMessage(from, { text: `🆔 *ID Grup Kamu:* ${from}` });
        } else {
          await sock.sendMessage(from, { text: "❌ Command ini hanya bisa digunakan di dalam grup." });
        }
        break;

      case "error":
        try {
          throw new Error("Simulasi Error Manual: Tes pengiriman log error ke Webhook Discord");
        } catch (err) {
          console.error(`[Simulasi Error] ${err.message}`);
          await sendWebhookLog("🚨 Simulasi Error", `\`\`\`${err.message}\`\`\``);
          await sock.sendMessage(from, { text: "❌ Simulasi error berhasil dikirim ke Webhook Discord!" });
        }
        break;

      case "restart":
        if (!isGroup) {
          await sock.sendMessage(from, { text: "⚠️ Perintah ini hanya bisa digunakan di grup!" });
          return;
        }

        const metadata = await sock.groupMetadata(from);
        const admins = metadata.participants
          .filter((p) => p.admin)
          .map((p) => p.id);

        if (!admins.includes(msg.key.participant)) {
          await sock.sendMessage(from, { text: "🚫 Kamu bukan admin grup, akses ditolak!" });
          return;
        }

        await sock.sendMessage(from, { text: "🔁 Bot akan direstart otomatis..." });
        await sendWebhookLog("♻️ Bot Restart", "Bot sedang melakukan restart otomatis...");
        setTimeout(() => process.exit(1), 2000);
        break;

      default:
        await sock.sendMessage(from, {
          text: `❌ Command *${prefix}${command}* tidak ditemukan!\nKetik *.menu* untuk melihat daftar perintah.`,
        });
        break;
    }
  });

  // =============== ERROR HANDLER ===============
  process.on("uncaughtException", async (err) => {
    await sendWebhookLog("⚠️ Thread Error", `\`\`\`${err.stack}\`\`\``);
  });
  process.on("unhandledRejection", async (reason) => {
    await sendWebhookLog("⚠️ Promise Rejection", `\`\`\`${reason}\`\`\``);
  });

  await sendWebhookLog("✅ Bot Aktif", "Bot WhatsApp by Althaf telah aktif dan siap digunakan!");
}

startBot();
