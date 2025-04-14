import { Component, ReactNode } from 'react'
import { MapError } from './MapError'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class MapErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(_: Error): State {
    console.log(_)

    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Erro no Map:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return <MapError />
    }

    return this.props.children
  }
}
