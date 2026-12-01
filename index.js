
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

const NEW_NAME = "عائلة الفاين ومورقن الفايني بلمرصاد 🫵🏻";

const ANNOUNCEMENT = "نسور مورقــن الفـحـل، بلمرصاد 🫵🏻 @everyone";

client.once("ready", () => {
  console.log(`Bot Online: ${client.user.tag}`);
});

client.on("messageCreate", async message => {
  if (!message.guild || message.author.bot) return;
  if (message.content.trim() !== COMMAND) return;

  const guild = message.guild;
  const me = guild.members.me;

  if (!me.permissions.has(
    PermissionsBitField.Flags.ManageChannels
  )) {
    return message.reply("❌ البوت يحتاج صلاحية Manage Channels");
  }

  await message.reply("🚀 بدأت العملية بسرعة...");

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
    ) &&
    ch.permissionsFor(me)?.has(
      PermissionsBitField.Flags.MentionEveryone
    )
  );

  let renamed = 0;
  let sent = 0;
  let failed = 0;

  // تغيير أسماء الرومات بالتوازي
  const renameResults = await Promise.allSettled(
    renameTargets.map(ch => ch.setName(NEW_NAME))
  );

  renamed = renameResults.filter(
    r => r.status === "fulfilled"
  ).length;

  failed += renameResults.filter(
    r => r.status === "rejected"
  ).length;

  // إرسال الرسائل بالتوازي
  const sendResults = await Promise.allSettled(
    textTargets.map(ch =>
      ch.send({
        content: ANNOUNCEMENT,
        allowedMentions: {
          parse: ["everyone"]
        }
      })
    )
  );

  sent = sendResults.filter(
    r => r.status === "fulfilled"
  ).length;

  failed += sendResults.filter(
    r => r.status === "rejected"
  ).length;

  await message.channel.send(
    `✅ اكتملت العملية!\n\n` +
    `📝 الرومات المتغيرة: ${renamed}\n` +
    `📨 الرسائل المرسلة: ${sent}\n` +
    `❌ العمليات الفاشلة: ${failed}`
  );
});

client.login(process.env.DISCORD_TOKEN);
