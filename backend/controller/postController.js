const HttpError = require("../models/errorModel");
const PostModel = require("../models/postModel");
const UserModel = require("../models/userModel");
const { v4: uuid } = require("uuid")
const cloudinary = require("../utils/cloudinary");
const fs = require('fs')
const path = require('path')


// create post
// POST: api/posts
// Protected 
const createPost = async (req, res, next) => {
    try {
        const { body } = req.body;
        if (!body) {
            return next(new HttpError("Fill in text fields and choose Image", 422))
        }
        if (!req.files.image) {
            return next(new HttpError("Please Choose an image", 422))
        } else {
            const { image } = req.files;
            if (image.size > 10000000) {
                return next(new HttpError("Profile picture to big. Should be less than 500kb"), 422)
            }
            // rename image  
            let fileName = image.name;
            fileName = fileName.split(".");
            fileName = fileName[0] + uuid() + "." + fileName[fileName.length - 1]
            await image.mv(path.join(__dirname, "..", "uploads", fileName), async (err) => {
                if (err) {
                    return next(new HttpError(err))
                }
                // store image on cloudinary 
                const result = await cloudinary.uploader.upload(path.join(__dirname, "..", "uploads",
                    fileName), { resource_type: "image" })
                if (!result.secure_url) {
                    return next(new HttpError("Couldn't upload image to cloudinary", 422))
                }
                // save post to db 
                const newPost = await PostModel.create({ creator: req.user.id, body, image: result.secure_url })
                await UserModel.findByIdAndUpdate(newPost?.creator, { $push: { posts: newPost?._id } })
                res.json(newPost)
            })
        }
    } catch (error) {
        return next(new HttpError(error))
    }
}

// GET post
// GET: api/posts/:id
// Protected 
const getPost = async (req, res, next) => {
    try {
        const { id } = req.params;
         const post = await PostModel.findById(id).populate("creator")
         .populate({path : "comments", options : {createdAt : -1}})
         console.log("Post createdAt:", post.createdAt);
        res.json(post)
    } catch (error) {
        return next(new HttpError(error))
    }
}

// get posts
// GET: api/posts
// Protected 
const getPosts = async (req, res, next) => {
    try {
        const posts = await PostModel.find().sort({ createdAt: -1 })
        res.json(posts)
    } catch (error) {
        return next(new HttpError(error))
    }
}

// Update post
// PATCH: api/posts/:id
// Protected 
const updatePost = async (req, res, next) => {
    try {
        const postId = req.params.id;
        const { body } = req.body;
        const post = await PostModel.findById(postId);
        if (post?.creator != req.user.id) {
            return next(new HttpError("You can't updae this post since you are not the creator", 403))
        }
        const updatedPost = await PostModel.findByIdAndUpdate(postId, { body }, { new: true })
        res.status(200).json(updatedPost);

    } catch (error) {
        return next(new HttpError(error))
    }
}

// delete post
// DELETE: api/posts/:id
// Protected 
const deletePost = async (req, res, next) => {
    try {
        const postId = req.params.id;
        const post = await PostModel.findById(postId);
        if (post?.creator != req.user.id) {
            return next(new HttpError("You can't delete this post since you are not the creator", 403))
        }
        const deletePost = await PostModel.findByIdAndDelete(postId);
        await UserModel.findByIdAndUpdate(post?.creator, { $pull: { posts: post?._id } })
        res.json(deletePost)
    } catch (error) {
        return next(new HttpError(error))
    }
}

// Get Following post
// GET: api/posts/following
// Protected 
const getFollowingPosts = async (req, res, next) => {
    try {
        const user = await UserModel.findById(req.params.id);
        const posts = await PostModel.find({ creator: { $in: user?.following } })
        res.json(posts)
    } catch (error) {
        return next(new HttpError(error))
    }
}


// Like Dislike post
// GET: api/posts/:id/like
// Protected 
const likeDislikePost = async (req, res, next) => {
    try {
        const { id } = req.params;
        const post = await PostModel.findById(id);
        let updatedPost;
        if (post?.likes.includes(req.user.id)) {
            updatedPost = await PostModel.findByIdAndUpdate(id, { $pull: { likes: req.user.id } }, { new: true })
        } else {
            updatedPost = await PostModel.findByIdAndUpdate(id, { $push: { likes: req.user.id } }, { new: true })
        }
        res.json(updatedPost)
    } catch (error) {
        return next(new HttpError(error))
    }
}


// Get User post
// GET: api/users/:id/posts
// Protected 
const getUserPosts = async (req, res, next) => {
    try {
        const userId = req.params.id;
        const posts = await UserModel.findById(userId).populate({ path: "posts", options: { sort: { createdAt: -1 } } })
        res.json(posts)
    } catch (error) {
        return next(new HttpError(error))
    }
}




// Create Bookmark
// POST: api/posts/:id/bookmark
// Protected 
const createBookMark = async (req, res, next) => {
    try {
        const { id } = req.params;
        console.log(id)
        const user = await UserModel.findById(req.user.id);
        const postIsBookmarked = user?.bookMarks?.includes(id);
        if (postIsBookmarked) {
            const userBookmarks = await UserModel.findByIdAndUpdate(req.user.id, { $pull: { bookMarks: id } },
                { new: true })
            res.json(userBookmarks)
        } else {
            const userBookmarks = await UserModel.findByIdAndUpdate(req.user.id, { $push: { bookMarks: id } },
                { new: true })
            res.json(userBookmarks)
        }
    } catch (error) {
        return next(new HttpError(error))
    }
}




// Get BookMark
// GET: api/bookmarks
// Protected 
const getUserBookmarks = async (req, res, next) => {
    try {
        const userBookmarks = await UserModel.findById(req.user.id).populate({path : "bookMarks", options : {sort : {createdAt : -1}}})
        res.json(userBookmarks)
    } catch (error) {
        return next(new HttpError(error))
    }
}



module.exports = {
    createPost,
    getPosts,
    getPost,
    updatePost,
    deletePost,
    getUserPosts,
    getUserBookmarks,
    createBookMark,
    getFollowingPosts,
    likeDislikePost
}