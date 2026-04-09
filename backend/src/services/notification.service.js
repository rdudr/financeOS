const { Expo } = require("expo-server-sdk");
const PushToken = require("../models/PushToken");

let expo = new Expo();

exports.saveToken = async (userId, token, deviceType = "unknown") => {
  if (!Expo.isExpoPushToken(token)) {
    throw new Error(`Push token ${token} is not a valid Expo push token`);
  }

  // Upsert token
  return await PushToken.findOneAndUpdate(
    { token },
    { userId, deviceType, token },
    { upsert: true, new: true }
  );
};

exports.sendPush = async (userId, title, body, data = {}) => {
  const tokens = await PushToken.find({ userId });
  if (!tokens || tokens.length === 0) return;

  const messages = [];
  for (let pushToken of tokens) {
    if (!Expo.isExpoPushToken(pushToken.token)) continue;
    messages.push({
      to: pushToken.token,
      sound: "default",
      title,
      body,
      data,
    });
  }

  const chunks = expo.chunkPushNotifications(messages);
  const tickets = [];

  for (let chunk of chunks) {
    try {
      let ticketChunk = await expo.sendPushNotificationsAsync(chunk);
      tickets.push(...ticketChunk);
    } catch (error) {
      console.error("Error sending push notifications chunk", error);
    }
  }

  return tickets;
};
