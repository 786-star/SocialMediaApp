import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux';
import axios from 'axios';
import Feed from "../components/Feed"
import FeedSkeleton from '../components/FeedSkeleton';
import HeaderInfo from '../components/HeaderInfo';


const Bookmarks = () => {
  const [bookMarks, setBookMarks] = useState([]);
  const [isLoading, setIsLoading] = useState(false)
  const token = useSelector(state => state?.user?.currentUser?.token)

  //  get bookmarks of logged in user 
  const getBookmarks = async () => {
    setIsLoading(true);
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/users/bookmarks`,
        { withCredentials: true, headers: { Authorization: `Bearer ${token}` } })
      setBookMarks(response?.data?.bookMarks || [])
    } catch (error) {
      console.log(error)
    }
    setIsLoading(false);

  }
  console.log(bookMarks)
  useEffect(() => {
    getBookmarks()
  }, [])
  return (
    <section>
      <HeaderInfo text="My BookMarks"/>
      {isLoading ? <FeedSkeleton /> :
      bookMarks?.length < 1 ? <p className='center'>No Posts Bookmarked</p> :
        bookMarks?.map(bookmark => <Feed key={bookmark?._id} post={bookmark} />)}
    </section>
  )
}

export default Bookmarks
