"use client"
import React from 'react'
import { useUserStore } from '../store/userStore'

export default function Test() {

  const {currentUser,} = useUserStore()

    //console.log("aasdasd123",currentUser)
  return (
    <div>testtt</div>
  )
}
