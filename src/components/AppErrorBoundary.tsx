import * as Sentry from '@sentry/react'
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { SITE_NAME } from '../lib/siteBrand'

type Props = { children: ReactNode }

type State = { hasError: boolean; message?: string }

/**
 * Catches render/lifecycle errors below this boundary (router errors still use RouteError).
 */
export class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    if (import.meta.env.VITE_SENTRY_DSN) {
      Sentry.captureException(error, {
        extra: { componentStack: errorInfo.componentStack },
      })
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="layout-container">
          <section className="page prose">
            <h1>Something went wrong</h1>
            <p>
              {SITE_NAME} hit an unexpected error. You can try again or return to the
              homepage.
            </p>
            {this.state.message ? (
              <p className="error-boundary-detail">
                <small>{this.state.message}</small>
              </p>
            ) : null}
            <p className="error-boundary-actions">
              <a href="/">Back home</a>
              {' · '}
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => window.location.reload()}
              >
                Reload
              </button>
            </p>
          </section>
        </div>
      )
    }

    return this.props.children
  }
}
