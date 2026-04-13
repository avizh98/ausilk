
import React from 'react'
import products from './products.json'

const formatLKR = (value) => {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return 'Contact for price'
  return new Intl.NumberFormat('en-LK', {
    style: 'currency',
    currency: 'LKR',
    maximumFractionDigits: 0,
  }).format(value)
}

const normalize = (value) => String(value ?? '').toLowerCase()

const getCurrentPrice = (product, mode) => {
  if (mode === 'catalog-max') return product.maxPrice
  if (mode === 'catalog-min') return product.minPrice
  if (mode === 'catalog-offer') return product.offerPrice
  if (mode === 'stock-original') return product.stockOriginalPrice ?? product.maxPrice
  return product.stockSellingPrice ?? product.offerPrice
}

const getStockBadge = (qty) => {
  if (!qty || qty <= 0) return { label: 'Out of stock', tone: 'danger' }
  if (qty <= 5) return { label: 'Low stock', tone: 'warn' }
  return { label: 'In stock', tone: 'ok' }
}

export default function App() {
  const [query, setQuery] = React.useState('')
  const [showInStockOnly, setShowInStockOnly] = React.useState(false)
  const [sortBy, setSortBy] = React.useState('name')
  const [priceMode, setPriceMode] = React.useState('stock-selling')
  const [maxBudget, setMaxBudget] = React.useState('')
  const [groupPrefix, setGroupPrefix] = React.useState('all')

  const groups = React.useMemo(() => {
    const set = new Set(products.map((item) => (item.code || '').slice(0, 1)).filter(Boolean))
    return ['all', ...Array.from(set).sort()]
  }, [])

  const filtered = React.useMemo(() => {
    const list = products.filter((product) => {
      const hay = normalize(`${product.code} ${product.name}`)
      const matchQuery = hay.includes(normalize(query))
      const matchStock = showInStockOnly ? product.quantity > 0 : true
      const matchGroup = groupPrefix === 'all' ? true : (product.code || '').startsWith(groupPrefix)
      const price = getCurrentPrice(product, priceMode)
      const matchBudget = maxBudget ? (typeof price === 'number' && price <= Number(maxBudget)) : true
      return matchQuery && matchStock && matchGroup && matchBudget
    })

    list.sort((a, b) => {
      if (sortBy === 'qty-high') return (b.quantity || 0) - (a.quantity || 0)
      if (sortBy === 'price-low') return (getCurrentPrice(a, priceMode) ?? Number.MAX_SAFE_INTEGER) - (getCurrentPrice(b, priceMode) ?? Number.MAX_SAFE_INTEGER)
      if (sortBy === 'price-high') return (getCurrentPrice(b, priceMode) ?? 0) - (getCurrentPrice(a, priceMode) ?? 0)
      return String(a.name).localeCompare(String(b.name))
    })

    return list
  }, [query, showInStockOnly, sortBy, priceMode, maxBudget, groupPrefix])

  const stats = React.useMemo(() => {
    const inStock = products.filter((item) => item.quantity > 0)
    const totalUnits = inStock.reduce((sum, item) => sum + (item.quantity || 0), 0)
    const visibleUnits = filtered.reduce((sum, item) => sum + (item.quantity || 0), 0)
    return {
      allProducts: products.length,
      inStockProducts: inStock.length,
      totalUnits,
      visibleUnits,
    }
  }, [filtered])

  return (
    <div style={{ minHeight: '100vh', padding: '24px' }}>
      <div style={{ maxWidth: 1320, margin: '0 auto' }}>
        <section style={heroWrap}>
          <div style={{ display: 'grid', gap: 24, gridTemplateColumns: '1.5fr 1fr' }} className="hero-grid">
            <div>
              <div style={pill}>AUSI.LK live stock catalog</div>
              <h1 style={{ fontSize: 'clamp(2rem, 5vw, 4rem)', lineHeight: 1.02, margin: '12px 0 14px', letterSpacing: '-0.04em' }}>
                Prices and quantities, ready while the customer is still typing
              </h1>
              <p style={{ color: 'var(--muted)', fontSize: 16, lineHeight: 1.7, maxWidth: 760 }}>
                Search the product, see the current selling price, and check available quantity in one glance. This version merges your master catalog with the current in-stock sheet.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 18 }}>
                <span style={chip}>Current stock quantities</span>
                <span style={chip}>Stock-only filter</span>
                <span style={chip}>Catalog and stock prices</span>
                <span style={chip}>Mobile-friendly sales view</span>
              </div>
            </div>

            <div style={sidePanel}>
              <div>
                <div style={kicker}>Products in catalog</div>
                <div style={bigNum}>{stats.allProducts}</div>
              </div>
              <div style={statGrid}>
                <div style={statCard}>
                  <div style={kicker}>In-stock products</div>
                  <div style={smallNum}>{stats.inStockProducts}</div>
                </div>
                <div style={statCard}>
                  <div style={kicker}>Units on hand</div>
                  <div style={smallNum}>{stats.totalUnits}</div>
                </div>
              </div>
              <div style={{ ...noteBox, borderColor: 'rgba(52,211,153,0.25)', background: 'rgba(52,211,153,0.08)' }}>
                Sales move: keep this page open during chats. Search by code or name and reply with the exact current price plus quantity.
              </div>
            </div>
          </div>
        </section>

        <section style={filterWrap}>
          <div style={field}>
            <label style={label}>Search product or code</label>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try C002, tuna, fish oil..."
              style={input}
            />
          </div>

          <div style={field}>
            <label style={label}>Price view</label>
            <select value={priceMode} onChange={(e) => setPriceMode(e.target.value)} style={input}>
              <option value="stock-selling">Current selling price</option>
              <option value="stock-original">Stock original price</option>
              <option value="catalog-offer">Catalog offer price</option>
              <option value="catalog-max">Catalog max price</option>
              <option value="catalog-min">Catalog minimum price</option>
            </select>
          </div>

          <div style={field}>
            <label style={label}>Sort</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={input}>
              <option value="name">Name A-Z</option>
              <option value="qty-high">Highest quantity</option>
              <option value="price-low">Price low to high</option>
              <option value="price-high">Price high to low</option>
            </select>
          </div>

          <div style={field}>
            <label style={label}>Code group</label>
            <select value={groupPrefix} onChange={(e) => setGroupPrefix(e.target.value)} style={input}>
              {groups.map((group) => (
                <option key={group} value={group}>{group === 'all' ? 'All groups' : `${group} group`}</option>
              ))}
            </select>
          </div>

          <div style={field}>
            <label style={label}>Max budget (LKR)</label>
            <input
              value={maxBudget}
              onChange={(e) => setMaxBudget(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder="5000"
              style={input}
            />
          </div>

          <div style={{ ...field, justifyContent: 'flex-end' }}>
            <label style={{ ...toggleWrap, marginTop: 24 }}>
              <input
                type="checkbox"
                checked={showInStockOnly}
                onChange={(e) => setShowInStockOnly(e.target.checked)}
              />
              <span>Show in-stock items only</span>
            </label>
          </div>
        </section>

        <section style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '10px 0 18px', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ color: 'var(--muted)' }}>
            Showing <strong style={{ color: 'white' }}>{filtered.length}</strong> products and <strong style={{ color: 'white' }}>{stats.visibleUnits}</strong> visible units
          </div>
        </section>

        <section style={grid}>
          {filtered.map((product) => {
            const badge = getStockBadge(product.quantity)
            const current = getCurrentPrice(product, priceMode)
            return (
              <article key={`${product.code}-${product.name}`} style={card}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 14, alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ color: '#6ee7b7', fontSize: 12, letterSpacing: '0.24em', textTransform: 'uppercase' }}>
                      {product.code}
                    </div>
                    <h2 style={{ margin: '10px 0 0', fontSize: 20, lineHeight: 1.35 }}>
                      {product.name}
                    </h2>
                  </div>
                  <div style={{ ...badgeBase, ...(badge.tone === 'ok' ? badgeOk : badge.tone === 'warn' ? badgeWarn : badgeDanger) }}>
                    {badge.label}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginTop: 18 }}>
                  <div style={priceBox}>
                    <div style={miniLabel}>Current</div>
                    <div style={priceValue}>{formatLKR(current)}</div>
                  </div>
                  <div style={priceBox}>
                    <div style={miniLabel}>Original</div>
                    <div style={priceValue}>{formatLKR(product.stockOriginalPrice ?? product.maxPrice)}</div>
                  </div>
                  <div style={priceBox}>
                    <div style={miniLabel}>Offer</div>
                    <div style={priceValue}>{formatLKR(product.stockSellingPrice ?? product.offerPrice)}</div>
                  </div>
                </div>

                <div style={qtyPanel}>
                  <div>
                    <div style={miniLabel}>Available quantity</div>
                    <div style={{ fontSize: 30, fontWeight: 700, marginTop: 4 }}>{product.quantity || 0}</div>
                  </div>
                  <div style={{ textAlign: 'right', color: 'var(--muted)', fontSize: 13, lineHeight: 1.6 }}>
                    {product.quantity > 0 ? 'Ready to quote and sell' : 'Not in the current stock sheet'}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 14 }}>
                  <span style={subChip}>Max {formatLKR(product.maxPrice)}</span>
                  <span style={subChip}>Min {formatLKR(product.minPrice)}</span>
                  {typeof product.audCost === 'number' ? <span style={subChip}>AUD {product.audCost}</span> : null}
                </div>
              </article>
            )
          })}
        </section>

        {filtered.length === 0 && (
          <div style={emptyState}>
            No products matched that filter. Try a simpler keyword or switch off the stock-only view.
          </div>
        )}
      </div>

      <style>{responsiveCss}</style>
    </div>
  )
}

const heroWrap = {
  background: 'linear-gradient(180deg, rgba(255,255,255,0.06), rgba(255,255,255,0.03))',
  border: '1px solid var(--line)',
  borderRadius: 30,
  padding: 28,
  boxShadow: '0 20px 60px rgba(0,0,0,0.28)',
  backdropFilter: 'blur(14px)',
}

const pill = {
  display: 'inline-flex',
  alignItems: 'center',
  borderRadius: 999,
  border: '1px solid rgba(52,211,153,0.25)',
  background: 'rgba(52,211,153,0.08)',
  color: '#a7f3d0',
  padding: '8px 12px',
  fontSize: 13,
}

const chip = {
  borderRadius: 999,
  border: '1px solid var(--line)',
  padding: '10px 14px',
  color: 'var(--text)',
  background: 'rgba(2,6,23,0.4)',
  fontSize: 14,
}

const subChip = {
  borderRadius: 999,
  border: '1px solid var(--line)',
  padding: '8px 12px',
  color: 'var(--muted)',
  background: 'rgba(2,6,23,0.55)',
  fontSize: 13,
}

const sidePanel = {
  borderRadius: 26,
  border: '1px solid var(--line)',
  padding: 20,
  background: 'rgba(2,6,23,0.58)',
  display: 'grid',
  gap: 16,
  alignContent: 'start',
}

const kicker = {
  color: 'var(--muted)',
  fontSize: 11,
  textTransform: 'uppercase',
  letterSpacing: '0.22em',
}

const bigNum = {
  fontSize: 40,
  fontWeight: 800,
  marginTop: 8,
}

const smallNum = {
  fontSize: 24,
  fontWeight: 700,
  marginTop: 8,
}

const statGrid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0,1fr))',
  gap: 12,
}

const statCard = {
  borderRadius: 20,
  border: '1px solid var(--line)',
  background: 'rgba(255,255,255,0.04)',
  padding: 16,
}

const noteBox = {
  borderRadius: 20,
  border: '1px solid var(--line)',
  padding: 16,
  color: 'var(--text)',
  fontSize: 14,
  lineHeight: 1.7,
}

const filterWrap = {
  display: 'grid',
  gridTemplateColumns: 'repeat(6, minmax(0,1fr))',
  gap: 14,
  marginTop: 20,
  marginBottom: 18,
  border: '1px solid var(--line)',
  background: 'rgba(255,255,255,0.04)',
  borderRadius: 26,
  padding: 18,
}

const field = {
  display: 'grid',
  gap: 8,
}

const label = {
  fontSize: 13,
  color: 'var(--muted)',
}

const input = {
  width: '100%',
  borderRadius: 18,
  border: '1px solid var(--line)',
  background: 'rgba(2,6,23,0.7)',
  color: 'white',
  padding: '14px 16px',
  fontSize: 14,
  outline: 'none',
}

const toggleWrap = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 10,
  color: 'var(--text)',
  fontSize: 14,
  background: 'rgba(2,6,23,0.7)',
  border: '1px solid var(--line)',
  borderRadius: 18,
  padding: '14px 16px',
}

const grid = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
  gap: 16,
}

const card = {
  borderRadius: 28,
  border: '1px solid var(--line)',
  background: 'linear-gradient(180deg, rgba(15,23,42,0.88), rgba(15,23,42,0.72))',
  padding: 20,
  boxShadow: '0 16px 42px rgba(0,0,0,0.24)',
}

const badgeBase = {
  borderRadius: 999,
  padding: '10px 12px',
  fontSize: 12,
  fontWeight: 700,
  whiteSpace: 'nowrap',
  border: '1px solid transparent',
}

const badgeOk = {
  background: 'rgba(34,197,94,0.12)',
  color: '#bbf7d0',
  borderColor: 'rgba(34,197,94,0.25)',
}

const badgeWarn = {
  background: 'rgba(245,158,11,0.12)',
  color: '#fde68a',
  borderColor: 'rgba(245,158,11,0.25)',
}

const badgeDanger = {
  background: 'rgba(239,68,68,0.12)',
  color: '#fecaca',
  borderColor: 'rgba(239,68,68,0.25)',
}

const priceBox = {
  borderRadius: 18,
  border: '1px solid var(--line)',
  background: 'rgba(255,255,255,0.04)',
  padding: 14,
}

const miniLabel = {
  color: 'var(--muted)',
  fontSize: 12,
  textTransform: 'uppercase',
  letterSpacing: '0.16em',
}

const priceValue = {
  marginTop: 8,
  fontSize: 18,
  fontWeight: 700,
  lineHeight: 1.3,
}

const qtyPanel = {
  display: 'flex',
  justifyContent: 'space-between',
  gap: 12,
  alignItems: 'flex-end',
  marginTop: 16,
  borderRadius: 22,
  border: '1px solid rgba(52,211,153,0.2)',
  background: 'rgba(52,211,153,0.08)',
  padding: 16,
}

const emptyState = {
  borderRadius: 28,
  border: '1px dashed var(--line)',
  padding: 34,
  textAlign: 'center',
  color: 'var(--muted)',
  marginTop: 16,
  background: 'rgba(255,255,255,0.03)',
}

const responsiveCss = `
  @media (max-width: 1180px) {
    .hero-grid { grid-template-columns: 1fr !important; }
  }

  @media (max-width: 1100px) {
    section[style*="repeat(6, minmax(0,1fr))"] { grid-template-columns: repeat(2, minmax(0,1fr)) !important; }
    section[style*="repeat(3, minmax(0, 1fr))"] { grid-template-columns: repeat(2, minmax(0,1fr)) !important; }
  }

  @media (max-width: 720px) {
    body { font-size: 14px; }
    section[style*="repeat(6, minmax(0,1fr))"] { grid-template-columns: 1fr !important; }
    section[style*="repeat(3, minmax(0, 1fr))"] { grid-template-columns: 1fr !important; }
  }
`
