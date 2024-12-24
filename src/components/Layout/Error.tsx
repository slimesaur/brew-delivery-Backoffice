import { useRouteError } from 'react-router-dom'

export function Error() {
  const error = useRouteError() as any

  return (
    <div id="error-page">
      <h1>Oops!</h1>
      <p>Desculpa, um erro ocorreu.</p>
      <p>
        <i>{error.statusText || error.message}</i>
      </p>
    </div>
  )
}
