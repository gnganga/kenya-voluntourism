import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom'
import { PageSeo } from '../components/PageSeo'

export function RouteError() {
  const err = useRouteError()
  const status = isRouteErrorResponse(err) ? err.status : 500
  const message = isRouteErrorResponse(err)
    ? err.statusText || 'Error'
    : err instanceof Error
      ? err.message
      : 'Something went wrong'

  return (
    <>
      <PageSeo title="Error" description={message} path="" />
      <div className="layout-container">
      <section className="page prose">
        <h1>{status}</h1>
        <p>{message}</p>
        <p>
          <Link to="/">Back home</Link>
        </p>
      </section>
      </div>
    </>
  )
}
