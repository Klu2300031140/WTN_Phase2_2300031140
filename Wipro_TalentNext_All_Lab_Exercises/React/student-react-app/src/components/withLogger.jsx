import { useEffect } from 'react'
export default function withLogger(WrappedComponent) {
  return function LoggedComponent(props) {
    useEffect(() => { console.info(`${WrappedComponent.name || 'Component'} mounted`) }, [])
    return <WrappedComponent {...props} />
  }
}
