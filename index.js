
require("dotenv").config();

const {
  Client,
  GatewayIntentBits,
  PermissionsBitField,
  ChannelType
} = require("discord.js");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ]
});

const COMMAND = "! نسوري";
const NEW_NAME = "نسور مورقن بلمرصاد 🫵🏻";
const ANNOUNCEMENT = "نسور مورقن بلمرصاد 🫵🏻 @everyone";

const sleep = ms =>
  new Promise(resolve => setTimeout(resolve, ms));

client.once("ready", () => {
  console.log(`Bot Online: ${client.user.tag}`);
});

client.on("messageCreate", async message => {
  if (!message.guild || message.author.bot) return;
  if (message.content.trim() !== COMMAND) return;

  if (!message.member.permissions.has(
    PermissionsBitField.Flags.Administrator
  )) {
    return message.reply("هذا الأمر للأدمن فقط.");
  }

  await message.reply("🚀 بدأت العملية...");

  const guild = message.guild;
  const me = guild.members.me;

  const channels = await guild.channels.fetch();

  const renameTargets = [...channels.values()].filter(ch =>
    ch && ch.manageable && ch.name !== NEW_NAME
  );

  const textTargets = [...channels.values()].filter(ch =>
    ch &&
    ch.type === ChannelType.GuildText &&
    ch.isTextBased() &&
    ch.permissionsFor(me)?.has(
      PermissionsBitField.Flags.SendMessages
    )
  );

  let renamed = 0;
  let sent = 0;

  // تغيير أسماء الرومات
  for (const ch of renameTargets) {
    try {
      await ch.setName(NEW_NAME);
      renamed++;
    } catch (err) {
      console.log("Rename Error:", ch.name, err.message);
    }
    await sleep(350);
  }

  // إرسال الرسائل
  for (const ch of textTargets) {
    try {
      await ch.send({
        content: ANNOUNCEMENT,
        allowedMentions: {
          parse: ["everyone"]
        }
      });
      sent++;
    } catch (err) {
      console.log("Send Error:", ch.name, err.message);
    }
    await sleep(350);
  }

  await message.channel.send(
    `✅ اكتملت العملية!\n` +
    `📝 الرومات التي تغير اسمها: ${renamed}\n` +
    `📨 الرسائل المرسلة: ${sent}`
  );
});

client.login(process.env.DISCORD_TOKEN);

