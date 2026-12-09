import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('The Aastha Times render error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary" role="alert">
          <h1 className="error-boundary-title">The Aastha Times</h1>
          <p className="error-boundary-message">
            Something went wrong while rendering this page.
          </p>
          <pre className="error-boundary-detail">{String(this.state.error?.message || this.state.error)}</pre>
          <button
            type="button"
            className="btn-refresh"
            onClick={() => this.setState({ hasError: false, error: null })}
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}