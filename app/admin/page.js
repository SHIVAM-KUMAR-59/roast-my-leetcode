'use client'
import Admin from '@/components/Admin'
import Verification from '@/components/Verification'
import React, { useState } from 'react'

const Page = () => {
  const [email, setEmail] = useState('')
  const [isVerified, setIsVerified] = useState(false)
  const submitForm = () => {
    if (!email || email === '') {
      alert('Please enter your email')
    }
    if (email === process.env.NEXT_PUBLIC_ADMIN_EMAIL) {
      setIsVerified(true)
      alert('Email verified')
    } else {
      alert('Invalid email')
    }
  }
  return (
    <>
      {isVerified ? (
        <Admin />
      ) : (
        <Verification setEmail={setEmail} submitForm={submitForm} />
      )}
    </>
  )
}

export default Page
