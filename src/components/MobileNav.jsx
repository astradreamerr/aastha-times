import { useState } from 'react'

export default function MobileNav({ onNavigate, onSaved, onTheme }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className="mobile-nav-toggle" onClick={() => setOpen(true)} aria-label="Open menu">Menu</button>
      {open && (
        <div className="mobile-nav-drawer" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu">Close</button>
          <button type="button" onClick={() => { onNavigate('home'); setOpen(false) }}>Home</button>
          <button type="button" onClick={() => { onSaved(); setOpen(false) }}>Saved Articles</button>
          <button type="button" onClick={() => { onTheme(); setOpen(false) }}>Theme</button>
        </div>
      )}
    </>
  )
}
