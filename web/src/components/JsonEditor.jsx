import React from 'react'
import Editor from '@monaco-editor/react'

export default function JsonEditor({ jsonText, onChange }) {
  return (
    <Editor
      height="300px"
      defaultLanguage="json"
      value={jsonText}
      onChange={(v)=>onChange?.(v ?? '')}
      options={{ minimap:{enabled:false}, fontSize:14, wordWrap:'on' }}
    />
  )
}
