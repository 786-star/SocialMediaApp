const HttpError = require("../models/errorModel");
const ConversationModel = require("../models/ConversationModel");
const MessageModel = require("../models/MessageModel");
const { getReceiverSocketId, io } = require("../socket/socket");


// CREATE MESSAGE 
// POST : api/messages/:receiverId 
// PROTECTED 
const createMessage = async (req, res, next) => {
    try {
        const { receiverId } = req.params;
        const { messageBody } = req.body;
        //    check if there's already a conversation between current user and receiver 
        let conversation = await ConversationModel.findOne({ participants: { $all: [req.user.id, receiverId] } })
        // create a new conversation if none was found 
        if (!conversation) {
            conversation = await ConversationModel.create({
                participants: [req.user.id,
                    receiverId], lastMessage: { text: messageBody, senderId: req.user.id }
            })
        }
        // create a new message 
        const newMessage = await MessageModel.create({
            conversation: conversation._id,
            senderId: req.user.id, text: messageBody
        })
        await conversation.updateOne({ lastMessage: { text: messageBody, senderId: req.user.id } })

        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
            io.to(receiverSocketId).emit("newMessage", newMessage)
        }

        res.json(newMessage)
    } catch (error) {
        return next(new HttpError(error))
    }
}


// GET MESSAGE 
// GET : api/messages/:receiverId 
// PROTECTED 
const getMessage = async (req, res, next) => {
    try {
        const { receiverId } = req.params;
        const conversation = await ConversationModel.findOne({ participants: { $all: [req.user.id, receiverId] } })
        if (!conversation) {
            return next(new HttpError("YOu have no conversation with this person", 404))
        }
        const messages = await MessageModel.find({ conversation: conversation._id }).sort({ createdAt: 1 })
        res.json(messages)
    } catch (error) {
        return next(new HttpError(error))
    }
}


// GET CONVERSATION 
// GET : api/conversation
// PROTECTED 
const getConversation = async (req, res, next) => {
    try {
        let conversation = await ConversationModel.find({ participants: req.user.id }).populate({ path: "participants", select: "fullName profilePhoto" }).sort({ createdAt: -1 });
        // remove logged in user from the participants array 

        conversation.forEach((conversation) => {
            conversation.participants = conversation.participants.filter(
                (participants) => participants._id !== req.user.id
            );
        })
        res.json(conversation)
    } catch (error) {
        return next(new HttpError(error))
    }
}

module.exports = {
    createMessage, getMessage, getConversation
}