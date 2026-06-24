import { useState } from 'react'
import ReceiptMonthSelector from './ReceiptMonthSelector'
import './App.css'

type ReceiptItem = {
  store: string
  date: string
  total: number
  item_name: string
  price: number
  child_related: boolean
}

type ReceiptResponse = {
  success: boolean
  receipt_url: string
  items: ReceiptItem[]
}

type UploadStatus = 'idle' | 'converting' | 'uploading'

function App() {
  const currentDate = new Date()
  const currentYear = currentDate.getFullYear()
  const currentMonth = String(currentDate.getMonth() + 1).padStart(2, '0')

  const [file, setFile] = useState<File | null>(null)
  const [selectedYear, setSelectedYear] = useState(String(currentYear))
  const [selectedMonth, setSelectedMonth] = useState(currentMonth)
  const [loading, setLoading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle')
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<ReceiptResponse | null>(null)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const selectedCount =
    result?.items.filter((item) => item.child_related).length ?? 0

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount)

  const isHeicFile = (selectedFile: File) => {
    const fileName = selectedFile.name.toLowerCase()
    const fileType = selectedFile.type.toLowerCase()

    return (
      fileType === 'image/heic' ||
      fileType === 'image/heif' ||
      fileType === 'image/heic-sequence' ||
      fileType === 'image/heif-sequence' ||
      fileName.endsWith('.heic') ||
      fileName.endsWith('.heif')
    )
  }

  const convertHeicToJpg = async (selectedFile: File) => {
    const { default: heic2any } = await import('heic2any')
    const convertedBlob = await heic2any({
      blob: selectedFile,
      toType: 'image/jpeg',
      quality: 0.9,
    })
    const jpgBlob = Array.isArray(convertedBlob)
      ? convertedBlob[0]
      : convertedBlob
    const jpgName = selectedFile.name.replace(/\.(heic|heif)$/i, '.jpg')

    return new File([jpgBlob], jpgName, { type: 'image/jpeg' })
  }

  const toggleChildRelated = (index: number) => {
    setResult((prev) => {
      if (!prev) return prev

      return {
        ...prev,
        items: prev.items.map((item, i) =>
          i === index
            ? { ...item, child_related: !item.child_related }
            : item,
        ),
      }
    })
  }

  const handleSave = async () => {
    if (!result) return

    setSaving(true)
    setError('')

    try {
      const response = await fetch('http://192.168.1.91:5678/webhook/save-receipt-items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          result.items.map((item) => ({
            ...item,
            receipt_url: result.receipt_url,
            child_related: item.child_related === true,
          })),
        ),
      })

      if (!response.ok) {
        throw new Error('Save failed')
      }

      setSaved(true)
      setResult(null)
      setFile(null)
    } catch (error) {
      console.error(error)
      setError('Could not save these items. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleUpload = async () => {
    if (!file) return

    setSaved(false)
    setLoading(true)
    setUploadStatus('uploading')
    setError('')

    try {
      let uploadFile = file

      if (isHeicFile(file)) {
        setUploadStatus('converting')
        uploadFile = await convertHeicToJpg(file)
      }

      setUploadStatus('uploading')

      const formData = new FormData()
      formData.append('data', uploadFile)
      formData.append('year', selectedYear)
      formData.append('month', selectedMonth)

      const response = await fetch(
        'http://192.168.1.91:5678/webhook/receipt-parser',
        {
          method: 'POST',
          body: formData,
        },
      )

      const responseText = await response.text()
      alert(responseText.slice(0, 500))

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      // const data = await response.json()
      // setResult({
      //   ...data,
      //   items: data.items.map((item: ReceiptItem) => ({
      //     ...item,
      //     child_related: Boolean(item.child_related),
      //   })),
      // })
      const data = JSON.parse(responseText)
      const receiptData = Array.isArray(data) ? data[0] : data
      setResult({
        ...receiptData,
        items: receiptData.items.map((item: ReceiptItem) => ({
          ...item,
          child_related: Boolean(item.child_related),
        })),
      })
      // console.log(data)
    } catch (error) {
      console.error(error)
      // setError('Upload failed. Check the receipt image and try again.')
      setError(error instanceof Error ? error.message : 'Upload failed')
    } finally {
      setLoading(false)
      setUploadStatus('idle')
    }
  }

  return (
    <main className="app-shell">
      <section className="tracker-card" aria-labelledby="page-title">
        <div className="card-header">
          <p className="eyebrow">Receipt review</p>
          <h1 id="page-title">AI Receipt Tracker</h1>
          <p className="intro">
            Upload a receipt, review the extracted items, and mark the
            child-related expenses before saving.
          </p>
        </div>

        <div className="upload-panel">
          <div>
            <h2>Upload receipt</h2>
            <p>Use a clear photo or screenshot of one receipt.</p>
          </div>

          <ReceiptMonthSelector
            selectedYear={selectedYear}
            selectedMonth={selectedMonth}
            onYearChange={setSelectedYear}
            onMonthChange={setSelectedMonth}
            disabled={loading || saving}
          />

          <label className="file-drop">
            <input
              type="file"
              accept="image/*,.heic,.heif"
              onChange={(e) => {
                setFile(e.target.files?.[0] ?? null)
                setSaved(false)
                setError('')
              }}
              // onChange={(e) => {
              //   const selectedFile = e.target.files?.[0]

              //   if (selectedFile) {
              //     alert(
              //       `name: ${selectedFile.name}\ntype: ${selectedFile.type}`
              //     )
              //   }

              //   setFile(selectedFile ?? null)
              // }}
              disabled={loading || saving}
            />
            <span className="file-icon" aria-hidden="true">
              +
            </span>
            <span>
              <strong>Choose receipt image</strong>
              <small>JPG, PNG, HEIC, or another image file</small>
            </span>
          </label>

          <div className="file-summary" aria-live="polite">
            <span className="file-label">Selected file</span>
            <span className={file ? 'file-name' : 'file-name is-empty'}>
              {file ? file.name : 'No file selected'}
            </span>
          </div>

          <button
            className="primary-button"
            onClick={handleUpload}
            disabled={!file || loading || saving}
          >
            {uploadStatus === 'converting'
              ? 'Converting HEIC to JPG...'
              : loading
                ? 'Extracting receipt...'
                : 'Upload Receipt'}
          </button>
        </div>

        {uploadStatus === 'converting' && (
          <p className="status-message info">Converting HEIC image to JPG...</p>
        )}

        {error && <p className="status-message error">{error}</p>}

        {result && (
          <section className="items-section" aria-labelledby="items-title">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Review</p>
                <h2 id="items-title">Extracted items</h2>
              </div>
              <span className="item-count">
                {selectedCount} of {result.items.length} selected
              </span>
            </div>

            <div className="item-list">
              {result.items.map((item, index) => (
                <label className="item-row" key={`${item.item_name}-${index}`}>
                  <input
                    type="checkbox"
                    checked={item.child_related}
                    onChange={() => toggleChildRelated(index)}
                    disabled={saving}
                  />
                  <span className="item-copy">
                    <span className="item-name">{item.item_name}</span>
                    <span className="item-meta">
                      {item.store} {item.date ? `- ${item.date}` : ''}
                    </span>
                  </span>
                  <span className="item-price">
                    {formatCurrency(Number(item.price))}
                  </span>
                </label>
              ))}
            </div>

            <button
              className="primary-button save-button"
              onClick={handleSave}
              disabled={saving || loading}
            >
              {saving ? 'Saving items...' : 'Save Items'}
            </button>
          </section>
        )}

        {saved && (
          <section className="success-panel" aria-live="polite">
            <div className="success-icon" aria-hidden="true">
              ✓
            </div>
            <div>
              <h2>Receipt saved</h2>
              <p>Your reviewed receipt items were sent to Google Sheets.</p>
            </div>

            <a
              className="sheet-link"
              href="https://docs.google.com/spreadsheets/d/1mebTswUOpXOuHLNDSEc_v3J4YkYlZso-p65YOMHOxdk/edit?gid=0#gid=0"
              target="_blank"
              rel="noreferrer"
            >
              View Google Sheet
            </a>

            <button
              className="secondary-button"
              onClick={() => {
                setSaved(false)
                setError('')
              }}
            >
              Upload Another Receipt
            </button>
          </section>
        )}
      </section>
    </main>
  )
}

export default App
