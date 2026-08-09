import { Link } from 'react-router-dom'

export function ThankYouPage() {
  return (
    <div className="thank-you-page">
      <div className="thank-you-card">
        <div className="thank-you-badge">✓</div>
        <h1 className="form-title">Request Received</h1>
        <p>We'll text you shortly to confirm a time.</p>
        <p style={{ marginTop: '20px' }}>
          <Link to="/">Back to home</Link>
        </p>
      </div>
    </div>
  )
}
