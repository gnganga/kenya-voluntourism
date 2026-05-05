import { Link } from 'react-router-dom'
import { PageSeo } from '../components/PageSeo'

export function NotFoundPage() {
  return (
    <>
      <PageSeo title="Page not found" description="This page does not exist." />
      <div className="layout-container">
      <section className="page prose text-center">
        <h1>404</h1>
        <p>We could not find that page.</p>
        <Link to="/">Home</Link>
      </section>
      </div>
    </>
  )
}
