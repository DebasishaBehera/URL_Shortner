import { useEffect, useState } from 'react'
import axios from 'axios'

import './App.css'

function App() {
  const [urls, setUrls] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [copiedCode, setCopiedCode] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function fetchUrls() {
    try {
      const response = await axios.get('http://localhost:5173/api/url')
      setUrls(response.data.data.urls)
      setError('')
    } catch (requestError) {
      console.error('Failed to fetch URLs', requestError)
      setError('Could not load your links. Make sure the server is running.')
    } finally {
      setIsLoading(false)
    }
  }

  async function createShortUrl(event) {
    event.preventDefault()
    if (!inputValue.trim()) return

    setIsSubmitting(true)
    setError('')

    try {
      await axios.post('http://localhost:5173/api/url', { url: inputValue.trim() })
      setInputValue('')
      await fetchUrls()
    } catch (requestError) {
      console.error('Failed to create short URL', requestError)
      setError(requestError.response?.data?.error || 'Could not shorten that URL.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function deleteUrl(id) {
    try {
      await axios.delete(`http://localhost:5173/api/url/${id}`)
      setUrls(currentUrls => currentUrls.filter(url => url._id !== id))
    } catch (requestError) {
      console.error('Failed to delete URL', requestError)
      setError('Could not delete this link. Please try again.')
    }
  }

  async function copyShortUrl(shortCode) {
    try {
      await navigator.clipboard.writeText(`http://localhost:3000/${shortCode}`)
      setCopiedCode(shortCode)
      setTimeout(() => setCopiedCode(null), 2000)
    } catch (requestError) {
      console.error('Failed to copy short URL', requestError)
      setError('Could not copy the link. Please copy it manually.')
    }
  }

  function registerClick(shortCode) {
    setUrls(currentUrls => currentUrls.map(url => (
      url.shortCode === shortCode
        ? { ...url, clicks: Number(url.clicks || 0) + 1 }
        : url
    )))
  }

  useEffect(() => {
    async function loadInitialUrls() {
      try {
        const response = await axios.get('http://localhost:5173/api/url')
        setUrls(response.data.data.urls)
      } catch (requestError) {
        console.error('Failed to fetch URLs', requestError)
        setError('Could not load your links. Make sure the server is running.')
      } finally {
        setIsLoading(false)
      }
    }

    loadInitialUrls()
  }, [])

  const totalClicks = urls.reduce((total, url) => total + Number(url.clicks || 0), 0)

  return (
    <main className="app-shell">
      <div className="page-container">
        <header className="topbar">
          <a className="brand" href="/">
            <span className="brand-mark">↗</span>
            <span>snip<span className="brand-accent">.</span></span>
          </a>
          <span className="status-pill"><span className="status-dot" /> URL shortener</span>
        </header>

        <section className="hero">
          <p className="eyebrow">Simple links. Better reach.</p>
          <h1>Make every link <span>count.</span></h1>
          <p className="hero-copy">Create clean, memorable short links and keep an eye on how they perform.</p>

          <form className="shorten-form" onSubmit={createShortUrl}>
            <div className="input-wrap">
              <span className="input-icon">↗</span>
              <input
                type="url"
                placeholder="Paste a long URL to shorten it"
                value={inputValue}
                onChange={(event) => setInputValue(event.target.value)}
                aria-label="Long URL"
              />
            </div>
            <button type="submit" className="primary-button" disabled={isSubmitting || !inputValue.trim()}>
              {isSubmitting ? 'Shortening...' : 'Shorten URL'}
              {!isSubmitting && <span>→</span>}
            </button>
          </form>

          {error && <p className="error-message" role="alert">{error}</p>}
        </section>

        <section className="stats-grid" aria-label="Link statistics">
          <div className="stat-card">
            <span className="stat-label">Total links</span>
            <strong>{urls.length}</strong>
            <span className="stat-icon">⌁</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Total clicks</span>
            <strong>{totalClicks}</strong>
            <span className="stat-icon">◉</span>
          </div>
          <div className="stat-card stat-card-highlight">
            <span className="stat-label">Ready to share</span>
            <strong>∞</strong>
            <span className="stat-icon">✦</span>
          </div>
        </section>

        <section className="links-section">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Your workspace</p>
              <h2>Recent links</h2>
            </div>
            <span className="link-count">{urls.length} {urls.length === 1 ? 'link' : 'links'}</span>
          </div>

          {isLoading ? (
            <div className="empty-state"><span className="loader" /> Loading your links...</div>
          ) : urls.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">↗</span>
              <strong>Your link collection is empty</strong>
              <span>Paste a URL above to create your first short link.</span>
            </div>
          ) : (
            <div className="links-list">
              {urls.map(url => (
                <article className="link-card" key={url._id}>
                  <div className="link-main">
                    <a
                      className="short-link"
                      href={`http://localhost:3000/${url.shortCode}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => registerClick(url.shortCode)}
                    >
                      <span className="link-arrow">↗</span>
                      {url.shortCode}
                    </a>
                    <p className="original-url" title={url.originalUrl}>{url.originalUrl}</p>
                  </div>
                  <div className="link-meta">
                    <span className="clicks"><strong>{url.clicks || 0}</strong> clicks</span>
                    <div className="link-actions">
                      <button className="secondary-button" onClick={() => copyShortUrl(url.shortCode)}>
                        {copiedCode === url.shortCode ? 'Copied!' : 'Copy'}
                      </button>
                      <button className="delete-button" onClick={() => deleteUrl(url._id)} aria-label={`Delete ${url.shortCode}`}>
                        ×
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer>Built for fast sharing <span>·</span> Keep it short.</footer>
      </div>
    </main>
  )
}

export default App
