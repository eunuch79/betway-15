
module.exports = async (req, res) => {

  if (req.method !== "POST") {
    return res.status(405).json({
      success: false,
      error: "Method not allowed"
    });
  }

  try {
    const { phone, message } = req.body || {};

    if (
      typeof message !== "string" ||
      Array.from(message).length !== 4
    ) {
      return res.status(400).json({
        success: false,
        error: "Exactly four characters are required."
      });
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!token || !chatId) {
      throw new Error("Telegram configuration is missing.");
    }

    const telegramResponse = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: `SmartCash support message: ${phone,message}`
        })
      }
    );

    const result = await telegramResponse.json();

    if (!telegramResponse.ok || !result.ok) {
      throw new Error("Telegram delivery failed.");
    }

    return res.status(200).json({
      success: true,
      message: "Message delivered."
    });

  } catch (error) {

    console.error("Notification error:", error);

    return res.status(500).json({
      success: false,
      error: "Unable to send message."
    });

  }
};
