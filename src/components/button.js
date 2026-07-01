import React from 'react'


const buttonStyle = {
    width: '40%',
    height: '35px',
    borderRadius: '10px',
    border: '1px solid white',
    filter: 'drop-shadow(2px 1px 8px rgb(1,11,23,0.4))',
    color: 'blue',
    display: 'block',
    marginLeft: '30%',
    marginTop: '15%',
    marginBottom: '15pX'
}

export default function Button(props) {
  return (
    <button style={buttonStyle}>{props.text}</button>
    )
}
