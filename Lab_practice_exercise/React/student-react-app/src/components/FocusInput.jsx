import { useRef } from 'react'
export default function FocusInput() {
  const inputRef = useRef(null)
  return <section className="card"><h3>useRef demo</h3><input ref={inputRef} placeholder="Click Focus me"/><button onClick={() => inputRef.current?.focus()}>Focus me</button></section>
}
