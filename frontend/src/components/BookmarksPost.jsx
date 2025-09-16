import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { FaBookmark, FaRegBookmark } from 'react-icons/fa';

const BookmarksPost = ({ post }) => {
  const [user, setUser] = useState({ bookmarks: [] });
  const [postBookmarked, setPostBookmarked] = useState(false);
  const token = useSelector(state => state?.user?.currentUser?.token);
  const userId = useSelector(state => state?.user?.currentUser?._id);

  const getUser = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/users/${userId}`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res?.data);
      setPostBookmarked(res.data?.bookMarks?.includes(post?._id));
    } catch (err) {
      console.log('Get user failed', err);
    }
  };

  const createBookmark = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/posts/${post?._id}/bookmark`, {
        withCredentials: true,
        headers: { Authorization: `Bearer ${token}` },
      });
      setUser(res.data);
      setPostBookmarked(res.data?.bookMarks?.includes(post?._id));
    } catch (err) {
      console.log('Bookmark toggle failed', err);
    }
  };

  useEffect(() => {
    if (userId) getUser();
  }, [userId]);

  return (
    <button className="feed__footer-bookmark" onClick={createBookmark}>
      {postBookmarked ? <FaBookmark /> : <FaRegBookmark />}
    </button>
  );
};

export default BookmarksPost;
