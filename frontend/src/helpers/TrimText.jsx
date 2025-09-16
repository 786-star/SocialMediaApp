
const TrimText = ({ item, maxLength }) => {
    return (
        <>
            {item?.legnth > maxLength ? item?.substring(0, maxLength) + "..." : item}
        </>
    )
}

export default TrimText;