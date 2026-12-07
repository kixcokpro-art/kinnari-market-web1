const http = require('http');
const TelegramBot = require('node-telegram-bot-api');

// HTTP Keep-Alive Server for Render Web Service
const PORT = process.env.PORT || 3000;
http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Kinnari Market Bot Server is Live & Healthy!');
}).listen(PORT, () => {
    console.log(`HTTP Keep-Alive Server running on port ${PORT}`);
});

// Bot Token from Environment Variable or Fallback
const BOT_TOKEN = process.env.BOT_TOKEN || '9147083613:AAHQmGq61OhTUBVwtycZde_y0wqpbRfrOWI';
const bot = new TelegramBot(BOT_TOKEN, { polling: true });

// Authorized Staff Chat IDs (Owner & Admin)
const AUTHORIZED_STAFF_IDS = [
    '2006437268', // Owner: @LaPa_PaBu
    '7957640470'  // Admin: @CEO_ALINA
];

// Handle Admin Inline Keyboard Buttons
bot.on('callback_query', async (query) => {
    const adminId = String(query.from.id);
    const data = query.data || '';

    if (!AUTHORIZED_STAFF_IDS.includes(adminId)) {
        return bot.answerCallbackQuery(query.id, {
            text: "❌ သင်သည် Admin မဟုတ်ပါ။",
            show_alert: true
        });
    }

    if (!data.startsWith('reply_')) return;

    const parts = data.split('_');
    const action = parts[1];
    const customerChatId = parts.slice(2).join('_');

    if (!customerChatId || customerChatId === 'unknown') {
        return bot.answerCallbackQuery(query.id, {
            text: "⚠️ Customer Telegram ID ရှာမတွေ့ပါ။",
            show_alert: true
        });
    }

    let messageToCustomer = "";
    let alertNoticeText = "";

    if (action === 'wait') {
        messageToCustomer = "ခနစောင့်ပေးပါ။ ပို့ထားသည့် ပြေစာကို စစ်‌‌ပေးပါမယ်။⏳";
        alertNoticeText = "Customer ထံ 'စောင့်ပါ' စာပို့ပြီးပါပြီ။";
    } else if (action === 'received') {
        messageToCustomer = "ငွေရောက်ရှိပါသည်။ ဝယ်ယူထားသည့် items ကိုဖြည့်သွင်းပေးပါမယ်။💰";
        alertNoticeText = "Customer ထံ 'ရရှိပါသည်' စာပို့ပြီးပါပြီ။";
        } else if (action === 'done') {
        messageToCustomer = `ဝယ်ယူထားသော Items ဖြည့်သွင်းပြီးပါပြီ။✅\nဝယ်ယူအားပေးမှုအတွက်ကျေးဇူးတင်ပါသည်။❤️`;
        alertNoticeText = "Customer ထံ 'ထည့်ပြီး' စာပို့ပြီးပါပြီ။";
    } else if (action === 'nopay') {
        messageToCustomer = "ပြေစာမှားယွင်းနေပါသည် ( သို့မဟုတ် ) ငွေမရောက်ပါ။";
        alertNoticeText = "Customer ထံ 'ငွေမရောက်ပါ' စာပို့ပြီးပါပြီ။";
    } else if (action === 'wrongamt') {
        messageToCustomer = `ဝယ်ယူထားသော ငွေ amount မှာ လုံလောက်မှုမရှိပါ\nပြန်လည် ဝယ်ယူပေးပါ`;
        alertNoticeText = "Customer ထံ 'ငွေ amount မှားယွင်းနေပါသည်။' စာပို့ပြီးပါပြီ။";
    } else {
        return;
    }

    try {
        await bot.sendMessage(customerChatId, messageToCustomer);
        await bot.answerCallbackQuery(query.id, {
            text: alertNoticeText,
            show_alert: false
        });
    } catch (err) {
        console.error("Error sending response to customer:", err);
        await bot.answerCallbackQuery(query.id, {
            text: "❌ Customer ထံ စာပို့မရပါ (Customer မှ Bot ကို /start မနှိပ်ထားပါ သို့မဟုတ် Block ထားပါသည်)",
            show_alert: true
        });
    }
});

// Relay Direct Messages from Customers to Owner & Admin
// Auto reply when customer sends /start
bot.onText(/^\/start/, async (msg) => {
    const chatId = msg.chat.id;
    if (AUTHORIZED_STAFF_IDS.includes(String(chatId))) return;

    const startText =
        `မင်္ဂလာပါ Kinnari Market Bot မှာကြိုဆိုပါတယ်ဗျာ့ ♥️\n` +
        `ဈေးနှုန်းများကို "ဝယ်ယူမည်" ကိုနှိပ်၍ ကြည့်နိုင်ပါတယ်ဗျာ့`;

    try {
        await bot.sendMessage(chatId, startText);
    } catch (err) {
        console.error("Error sending /start message:", err);
    }
});
bot.on('message', (msg) => {
    const chatId = String(msg.chat.id);

    if (AUTHORIZED_STAFF_IDS.includes(chatId)) return;

    const senderName = (msg.from?.first_name || '') + (msg.from?.last_name ? " " + msg.from.last_name : "");
    const usernameTag = msg.from?.username ? `@${msg.from.username}` : "No Username";

    const notifyText =
        `💬 Customer စာရောက်လာပါသည်\n\n` +
        `👤 Name: ${senderName || 'Customer'} (${usernameTag})\n` +
        `🆔 ID: ${chatId}\n` +
        `📝 Message:\n${msg.text || '[Attachment/Media]'}`;

    AUTHORIZED_STAFF_IDS.forEach((staffId) => {
        bot.sendMessage(staffId, notifyText);
    });
});

bot.on('polling_error', (err) => {
    console.error("Polling Error:", err.message);
});

console.log("Kinnari Market Bot Server Running Successfully!");
