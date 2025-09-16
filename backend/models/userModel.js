const { Schema, model } = require("mongoose")

const userSchema = new Schema({
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    profilePhoto: { type: String, default: "https://res.cloudinary.com/dv4i4zkvc/image/upload/v1743793806/default-profile_b3hy3.png" },
    bio: { type: String, default: "No Bio yet" },
    followers: [{ type: Schema.Types.ObjectId, ref: "User" }],
    following: [{ type: Schema.Types.ObjectId, ref: "User" }],
    bookMarks: [{ type: Schema.Types.ObjectId, ref: "Post" }],
    posts: [{ type: Schema.Types.ObjectId, ref: "Post" }],
}, { timestamps: true })

module.exports = model("User", userSchema)