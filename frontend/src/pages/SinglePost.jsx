import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import ProfileImage from "../components/ProfileImage"
import { useSelector } from "react-redux"
import axios from "axios"
import TimeAgo from "react-timeago"
import {FaRegCommentDots} from "react-icons/fa"
import {IoMdShare} from "react-icons/io"
import {IoMdSend} from "react-icons/io"
import LikeDislikePost from "../components/LikeDislikePost"
import BookmakrsPost from "../components/BookmarksPost"
import PostComment from "../components/PostComment"

const SinglePost = () => {
  let { id } = useParams()
  const [post, setPost] = useState({})
  console.log(post)
  const [comments, setComments] = useState([])
  const [comment, setComment] = useState("")
  const token = useSelector(state => state?.user?.currentUser?.token)

  // GEt Post from db 
  const getPost = async () => {
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/posts/${id}`,
        { withCredentials: true, headers: { Authorization: `Bearer ${token}` } },
      )
      setPost(response?.data)
    } catch (error) {
      console.log(error)
    }
  }

  // Function to delete comment 
  const deleteComment = async(commentId)=>{
    try {
      const response = await axios.delete(`${import.meta.env.VITE_API_URL}/comments/${commentId}`,
        {withCredentials : true, headers : {Authorization : `Bearer ${token}`}})
        console.log(response?.data)
        setComments(comments?.filter(c => c?._id != commentId))
    } catch (error) {
      console.log(error)
      
    }
  }

  // function to create post
  const createComment = async()=>{
    try {
      const response = await axios.post(`${import.meta.env.VITE_API_URL}/comments/${id}`,
        {comment}, {withCredentials : true, headers : {Authorization : `Bearer ${token}`}}
      )
      const newComment = response?.data;
      setComments([newComment, ...comments])
    } catch (error) {
      console.log(error)
    }
  } 
  useEffect(() => {
    if (id) getPost();
  }, [id]);
  return (
    <section className="singlePost">
      <header className="feed__header">
        <ProfileImage image={post?.creator?.profilePhoto} />
        <div className="feed__header-details">
          <h4>{post?.creator?.fullName}</h4>
          <small><TimeAgo date={post?.createdAt} /></small>
        </div>
      </header>
      <div className="feed__body">
        <p>{post?.body}</p>
        <div className="feed__images">
          <img src={post?.image} alt="" />
        </div>
      </div>
      <footer className="feed__footer">
        <div>
          {post?.likes && <LikeDislikePost post={post} />}
          <button className="feed__footer-comments"><FaRegCommentDots /></button>
          <button className="feed__footer-share"><IoMdShare /></button>
        </div>
        <BookmakrsPost post={post}/>
      </footer>
      <ul className="singlePost__comments">
        <form className="singlePost__comments-form" onClick={createComment}>
          <textarea placeholder="Enter your comment....." value={comment} onChange={e => setComment(e.target.value)}/>
        <button type="submit" className="singlePost__comments-btn"><IoMdSend /></button>
        </form>
        {
          post?.comments?.map(comment => <PostComment key={comment?._id} 
          comment={comment} onDeleteComment={deleteComment}/>)
        }
      </ul>
    </section>
  )
}

export default SinglePost