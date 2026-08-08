import { Link } from 'react-router-dom'

export function ThankYouPage() {
  return (
    <div className="thank-you-page">
      <h1>Request Received</h1>
      <p>We'll text you shortly to confirm a time.</p>
      <Link to="/">Back to home</Link>
    </div>
  )
}
