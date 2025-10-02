'use client'
import Admin from '@/components/Admin'
import Verification from '@/components/Verification'
import React, { useState } from 'react'

const Page = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isVerified, setIsVerified] = useState(false)
  const submitForm = () => {
    if (!email || email === '') {
      alert('Please enter your email')
    }
    if (!password || password === '') {
      alert('Please enter your password')
    }
    if (
      email === process.env.NEXT_PUBLIC_ADMIN_EMAIL &&
      password === process.env.NEXT_PUBLIC_ADMIN_PASSWORD
    ) {
      setIsVerified(true)
      alert('Email verified')
    } else {
      alert('Invalid email or password')
    }
  }
  return (
    <>
      {isVerified ? (
        <Admin />
      ) : (
        <Verification
          setEmail={setEmail}
          setPassword={setPassword}
          submitForm={submitForm}
        />
      )}
    </>
  )
}

export default Page
