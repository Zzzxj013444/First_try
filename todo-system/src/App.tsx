import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ConfigProvider } from 'tdesign-react'
import AppLayout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Tasks from './pages/Tasks'
import CreateTask from './pages/CreateTask'
import Tags from './pages/Tags'
import Membership from './pages/Membership'
import Achievements from './pages/Achievements'
import Settings from './pages/Settings'
import TagDetail from './pages/TagDetail'

function App() {
  console.log('App组件已加载')
  return (
    <BrowserRouter future={{ v7_relativeSplatPath: true }}>
      <ConfigProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<AppLayout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="tasks" element={<Tasks />} />
            <Route path="tasks/create" element={<CreateTask />} />
            <Route path="tasks/edit/:id" element={<CreateTask />} />
            <Route path="tags" element={<Tags />} />
            <Route path="tags/:id" element={<TagDetail />} />
            <Route path="membership" element={<Membership />} />
            <Route path="achievements" element={<Achievements />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </ConfigProvider>
    </BrowserRouter>
  )
}

export default App
