import { Component } from 'react'

// Catches render-phase errors from the Three.js tree (e.g. a future texture
// load failure) so a GPU/asset problem degrades to a static gradient instead
// of white-screening the whole site.
export class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Atmospheric canvas crashed, falling back to static sky:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          id="canvas-root"
          style={{
            background: 'linear-gradient(180deg, #1a3a6e 0%, #060c1f 70%)',
          }}
        />
      )
    }
    return this.props.children
  }
}
