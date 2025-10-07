import chalk from "chalk";

export const log = (text) => {
    console.log(chalk.greenBright(`[LOG] ${text}`));
};

export const reply = async (sock, msg, text) => {
    await sock.sendMessage(msg.key.remoteJid, { text }, { quoted: msg });
};
