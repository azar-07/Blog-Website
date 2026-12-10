import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './login.jsx'
import Signup from './signup.jsx'
import AddBlog from './addfile.jsx'
import Home from './home.jsx'
import BlogDetail from './detail.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/signup" replace />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login />} />
        <Route path="/home" element={<Home/>}/>
        <Route path="/blogs" element={<AddBlog/>}/>
        <Route path="/blogs/:id" element={<AddBlog/>}/>
        <Route path="/blog/:id" element={<BlogDetail/>}/>
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
