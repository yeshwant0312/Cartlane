import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";

const UpdateProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { refreshData } = useContext(AppContext);
  const [product, setProduct] = useState(null);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    const fetchProduct = async () => {
      try {
        const response = await axios.get(`/products/${id}`);
        if (cancelled) return;
        setProduct(response.data);

        const imageResponse = await axios.get(`/products/${id}/image`, { responseType: "blob" });
        if (cancelled) return;
        const file = new File([imageResponse.data], response.data.imageName || "product-image", {
          type: imageResponse.data.type || response.data.imageType || "image/jpeg",
        });
        setImage(file);
        setImagePreview(URL.createObjectURL(imageResponse.data));
      } catch (error) {
        if (!cancelled) setMessage("The product could not be loaded.");
      }
    };
    fetchProduct();
    return () => { cancelled = true; };
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setProduct((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setImage(file);
    setImagePreview(file ? URL.createObjectURL(file) : "");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!image) {
      setMessage("Please select a product image.");
      return;
    }

    setSubmitting(true);
    setMessage("");
    const formData = new FormData();
    formData.append("imageFile", image);
    formData.append(
      "product",
      new Blob([JSON.stringify({
        ...product,
        price: Number(product.price),
        stockQuantity: Number(product.stockQuantity),
      })], { type: "application/json" })
    );

    try {
      await axios.put(`/product/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshData();
      navigate(`/product/${id}`);
    } catch (error) {
      setMessage(error.response?.data || "The product could not be updated.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!product) {
    return (
      <main className="cartlane-state-page">
        <h1>{message || "Loading product..."}</h1>
      </main>
    );
  }

  return (
    <main className="cartlane-management-page">
      <form className="cartlane-management-form" onSubmit={handleSubmit}>
        <div className="cartlane-form-heading">
          <div>
            <span>Catalogue</span>
            <h1>Update product</h1>
          </div>
          <button type="button" className="cartlane-button cartlane-button-secondary" onClick={() => navigate(`/product/${id}`)}>
            Cancel
          </button>
        </div>

        {message && <div className="cartlane-form-message" role="alert">{message}</div>}

        <div className="cartlane-form-layout">
          <section className="cartlane-form-panel">
            <h2>Product information</h2>
            <div className="cartlane-form-grid">
              <label>
                <span>Product name</span>
                <input required name="name" value={product.name || ""} onChange={handleChange} />
              </label>
              <label>
                <span>Brand</span>
                <input required name="brand" value={product.brand || ""} onChange={handleChange} />
              </label>
              <label>
                <span>Category</span>
                <select required name="category" value={product.category || ""} onChange={handleChange}>
                  <option value="">Select category</option>
                  {["Laptop", "Headphone", "Mobile", "Electronics", "Toys", "Fashion"].map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Price (INR)</span>
                <input required min="0" step="0.01" type="number" name="price" value={product.price ?? ""} onChange={handleChange} />
              </label>
              <label>
                <span>Stock quantity</span>
                <input required min="0" type="number" name="stockQuantity" value={product.stockQuantity ?? ""} onChange={handleChange} />
              </label>
              <label>
                <span>Release date</span>
                <input
                  required
                  type="date"
                  name="releaseDate"
                  value={product.releaseDate ? String(product.releaseDate).slice(0, 10) : ""}
                  onChange={handleChange}
                />
              </label>
              <label className="cartlane-form-full">
                <span>Description</span>
                <textarea required name="description" value={product.description || ""} onChange={handleChange} rows="5" />
              </label>
            </div>
          </section>

          <aside className="cartlane-form-panel cartlane-image-panel">
            <h2>Product image</h2>
            <label className="cartlane-upload-box">
              {imagePreview ? (
                <img src={imagePreview} alt="Product preview" />
              ) : (
                <div><i className="bi bi-image"></i><strong>Select an image</strong></div>
              )}
              <input type="file" accept="image/*" onChange={handleImageChange} />
            </label>
            <label className="cartlane-toggle">
              <input
                type="checkbox"
                checked={Boolean(product.productAvailable)}
                onChange={(event) => setProduct((current) => ({ ...current, productAvailable: event.target.checked }))}
              />
              <span>Product available</span>
            </label>
          </aside>
        </div>

        <div className="cartlane-form-actions">
          <button type="submit" className="cartlane-button cartlane-button-primary" disabled={submitting}>
            {submitting ? "Saving changes..." : "Save changes"}
          </button>
        </div>
      </form>
    </main>
  );
};

export default UpdateProduct;
