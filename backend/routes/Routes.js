const express = require("express");
const router = express.Router();
const { registerUser, loginUser, getUser, getUsers, editUser, followunfollowUser, changeUserAvatar } = require("../controller/userController");
const { getUserPosts, getUserBookmarks, createPost,
    getPosts,
    getPost,
    updatePost,
    deletePost,
    createBookMark,
    getFollowingPosts,
    likeDislikePost } = require("../controller/postController");
const { createComment, getPostComments, deleteComment } = require("../controller/commentController");
const { createMessage, getMessage, getConversation } = require("../controller/messageControllers");

const authMiddleware = require("../middleware/authMiddleware");

// USER Routes 
router.post('/users/register', registerUser);
router.post('/users/login', loginUser);
router.get('/users/bookmarks',authMiddleware, getUserBookmarks);
router.get('/users/:id', authMiddleware, getUser);
router.get('/users', authMiddleware, getUsers);
router.patch('/users/:id', authMiddleware, editUser);
router.get('/users/:id/follow-unfollow', authMiddleware, followunfollowUser);
router.post('/users/avatar', authMiddleware, changeUserAvatar);
router.get('/users/:id/posts',authMiddleware, getUserPosts);


// POST Routes 
router.post('/posts',authMiddleware, createPost);
router.get('/posts/following',authMiddleware, getFollowingPosts)
router.get('/posts/:id',authMiddleware, getPost)
router.get('/posts',authMiddleware, getPosts)
router.patch('/posts/:id',authMiddleware, updatePost)
router.delete('/posts/:id',authMiddleware, deletePost)
router.get('/posts/:id/like',authMiddleware, likeDislikePost)
router.get('/posts/:id/bookmark',authMiddleware, createBookMark)



// COMMENT Routes 
router.post('/comments/:postId',authMiddleware, createComment)
router.get('/comments/:postId',authMiddleware, getPostComments)
router.delete('/comments/:commentId',authMiddleware, deleteComment)



// MESSAGE ROUTES 
router.post('/messages/:receiverId',authMiddleware, createMessage)
router.get('/messages/:receiverId',authMiddleware, getMessage)
router.get('/conversations',authMiddleware, getConversation)

module.exports = router;