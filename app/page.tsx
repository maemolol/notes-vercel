'use client'

import { useState, useEffect } from 'react'

// Types
interface Note {
  id: string
  title: string
  content: string
  updatedAt: number
}

// Constants
const STORAGE_KEY = 'notes-app-data'

export default function Home() {
  const [notes, setNotes] = useState<Note[]>([])
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)
  const [isLoaded, setIsLoaded] = useState(false)

  // Load notes from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setNotes(parsed)
        if (parsed.length > 0) {
          setSelectedNoteId(parsed[0].id)
        }
      } catch (error) {
        console.error('Error loading notes:', error)
      }
    }
    setIsLoaded(true)
  }, [])

  // Save notes to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes))
    }
  }, [notes, isLoaded])

  // Get the currently selected note
  const selectedNote = notes.find(note => note.id === selectedNoteId)

  // Create a new note
  const createNote = () => {
    const newNote: Note = {
      id: Date.now().toString(),
      title: 'Untitled Note',
      content: '',
      updatedAt: Date.now(),
    }
    setNotes(prev => [newNote, ...prev])
    setSelectedNoteId(newNote.id)
  }

  // Delete the currently selected note
  const deleteNote = () => {
    if (!selectedNoteId) return
    
    const index = notes.findIndex(note => note.id === selectedNoteId)
    const updatedNotes = notes.filter(note => note.id !== selectedNoteId)
    setNotes(updatedNotes)
    
    // Select the next note, or previous note, or none
    if (updatedNotes.length > 0) {
      if (index < updatedNotes.length) {
        setSelectedNoteId(updatedNotes[index].id)
      } else {
        setSelectedNoteId(updatedNotes[index - 1].id)
      }
    } else {
      setSelectedNoteId(null)
    }
  }

  // Update note content
  const updateNoteContent = (content: string) => {
    if (!selectedNoteId) return
    
    setNotes(prev =>
      prev.map(note =>
        note.id === selectedNoteId
          ? {
              ...note,
              content,
              title: content.split('\n')[0] || 'Untitled Note',
              updatedAt: Date.now(),
            }
          : note
      )
    )
  }

  // Format date for display
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60)
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit' 
      })
    } else if (diffInHours < 168) { // 7 days
      return date.toLocaleDateString('en-US', { 
        weekday: 'short' 
      })
    } else {
      return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric' 
      })
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      {/* Sidebar */}
      <div
        className={`${
          isSidebarOpen ? 'w-80' : 'w-0'
        } transition-all duration-300 ease-in-out border-r border-gray-200 bg-white flex flex-col overflow-hidden`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-gray-900">Notes</h1>
            <button
              onClick={() => setIsSidebarOpen(false)}
              className="lg:hidden text-gray-500 hover:text-gray-700"
            >
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
          <button
            onClick={createNote}
            className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            New Note
          </button>
        </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto">
          {notes.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <p>No notes yet</p>
              <p className="text-sm mt-1">Create your first note to get started</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notes.map(note => (
                <button
                  key={note.id}
                  onClick={() => setSelectedNoteId(note.id)}
                  className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                    selectedNoteId === note.id ? 'bg-blue-50 border-l-4 border-blue-600' : ''
                  }`}
                >
                  <h3 className="font-semibold text-gray-900 truncate">
                    {note.title}
                  </h3>
                  <div className="flex items-center justify-between mt-1">
                    <p className="text-sm text-gray-500 truncate flex-1">
                      {note.content.split('\n').slice(1).join(' ').substring(0, 50) || 'No additional text'}
                    </p>
                    <span className="text-xs text-gray-400 ml-2 whitespace-nowrap">
                      {formatDate(note.updatedAt)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Editor Header */}
        <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {!isSidebarOpen && (
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
            )}
            {selectedNote && (
              <h2 className="text-lg font-semibold text-gray-700 truncate max-w-md">
                {selectedNote.title}
              </h2>
            )}
          </div>
          {selectedNote && (
            <button
              onClick={deleteNote}
              className="text-red-600 hover:text-red-700 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors flex items-center gap-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              Delete
            </button>
          )}
        </div>

        {/* Editor */}
        <div className="flex-1 overflow-hidden bg-white">
          {selectedNote ? (
            <textarea
              value={selectedNote.content}
              onChange={(e) => updateNoteContent(e.target.value)}
              placeholder="Start typing your note..."
              className="w-full h-full p-6 resize-none focus:outline-none text-gray-900 font-mono text-base leading-relaxed"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <svg
                  className="w-16 h-16 mx-auto mb-4 text-gray-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <p className="text-lg">Select a note or create a new one</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
