import React from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import ProfileImage from './ProfileImage'
import TrimText from '../helpers/TrimText'
import TimeAgo from "react-timeago"

const MessageListItem = ({conversation}) => {
    const onlineUser = useSelector(state => state?.user?.onlineUser)
  return (
    <Link to={`/message/${conversation?.participants[0]?._id}`} className='messageList__item'>
        <ProfileImage image={conversation?.participants[0]?.profilePhoto} className={onlineUser?.includes(conversation?.participants[0]?._id) ? "active" : ""}/>
        <div className="messageList__item-details">
            <h5>{conversation?.participants[0]?.fullName}</h5>
            <p><TrimText item={conversation?.lastMessage?.text} maxLength={16}/></p>
            <small><TimeAgo date={conversation?.createdAt}/></small>
        </div>
    </Link>
  )
}

export default MessageListItem
