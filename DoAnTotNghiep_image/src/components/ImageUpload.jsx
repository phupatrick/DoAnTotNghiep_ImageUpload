import { useState } from "react"
import axios from "axios"

function ImageUpload({ setResults }) {

  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [localResults, setLocalResults] = useState([])

  const handleChange = (e) => {
    const selectedFile = e.target.files[0]
    if (!selectedFile) return
    setFile(selectedFile)
    setPreview(URL.createObjectURL(selectedFile))
    setLocalResults([])
    setError(null)
  }

  const handleUpload = async () => {
    if (!file) return

    setLoading(true)
    setError(null)
    setLocalResults([])

    try {
      const formData = new FormData()
      formData.append("image", file)

      const res = await axios.post(
        "http://localhost:5000/api/search",
        formData
      )

      const { results, success, message } = res.data

      if (!success || !results || results.length === 0) {
        setError(message || "Không tìm thấy sản phẩm tương tự.")
        if (setResults) setResults([])
        return
      }

      setLocalResults(results)
      if (setResults) setResults(results)

    } catch (err) {
      setError("Lỗi kết nối server: " + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ padding: "16px" }}>
      <h2>Tìm kiếm bằng hình ảnh</h2>

      <input type="file" accept="image/*" onChange={handleChange} />
      <br /><br />

      {preview && (
        <img src={preview} width="200" alt="Ảnh xem trước" style={{ borderRadius: "8px", border: "1px solid #ddd" }} />
      )}

      <br /><br />

      <button
        onClick={handleUpload}
        disabled={!file || loading}
        style={{ padding: "8px 20px", cursor: loading ? "wait" : "pointer" }}
      >
        {loading ? "Đang tìm kiếm..." : "Tìm kiếm"}
      </button>

      {error && (
        <p style={{ color: "red", marginTop: "12px" }}>{error}</p>
      )}

      {localResults.length > 0 && (
        <div style={{ marginTop: "24px" }}>
          <h3>Sản phẩm tương tự:</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
            {localResults.map((product, idx) => (
              <div key={product._id || idx}
                style={{
                  border: "1px solid #eee",
                  borderRadius: "8px",
                  padding: "12px",
                  width: "160px",
                  textAlign: "center",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)"
                }}
              >
                <img
                  src={`http://localhost:5001${product.image}`}
                  alt={product.name}
                  style={{ width: "120px", height: "120px", objectFit: "cover", borderRadius: "4px" }}
                  onError={(e) => { e.target.src = "https://via.placeholder.com/120" }}
                />
                <p style={{ fontWeight: "bold", fontSize: "13px", marginTop: "8px" }}>{product.name}</p>
                <p style={{ color: "#888", fontSize: "12px" }}>{product.category}</p>
                <p style={{ color: "#e44", fontSize: "13px" }}>
                  {Number(product.price).toLocaleString("vi-VN")} đ
                </p>
                <p style={{ color: "#4a9", fontSize: "12px" }}>
                  Tương đồng: {product.similarity}%
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ImageUpload