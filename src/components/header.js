import React from 'react'

export default function Header({title, sub_text}) {
  return (
    <div className='header-div'>
        <h2>{title}</h2>
        <p>{sub_text}</p>
    </div>
  )
}
