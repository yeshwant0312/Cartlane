import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";

const initialProduct = {
  name: "",
  brand: "",
  description: "",
  price: "",
  category: "",
  stockQuantity: "",
  releaseDate: "",
  productAvailable: true,
};

const AddProduct = () => {
  const [product, setProduct] = useState(initialProduct);
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const { refreshData } = useContext(AppContext);

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setProduct((current) => ({ ...current, [name]: value }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] || null;
    setImage(file);
    setImagePreview(file ? URL.createObjectURL(file) : "");
  };

  const submitHandler = async (event) => {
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
      await axios.post("/product", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshData();
      navigate("/");
    } catch (error) {
      setMessage(error.response?.data || "The product could not be added.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="cartlane-management-page">
      <form className="cartlane-management-form" onSubmit={submitHandler}>
        <div className="cartlane-form-heading">
          <div>
            <span>Catalogue</span>
            <h1>Add product</h1>
          </div>
          <button type="button" className="cartlane-button cartlane-button-secondary" onClick={() => navigate("/")}>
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
                <input required name="name" value={product.name} onChange={handleInputChange} placeholder="Enter product name" />
              </label>
              <label>
                <span>Brand</span>
                <input required name="brand" value={product.brand} onChange={handleInputChange} placeholder="Enter brand" />
              </label>
              <label>
                <span>Category</span>
                <select required name="category" value={product.category} onChange={handleInputChange}>
                  <option value="">Select category</option>
                  {["Laptop", "Headphone", "Mobile", "Electronics", "Toys", "Fashion"].map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </label>
              <label>
                <span>Price (INR)</span>
                <input required min="0" step="0.01" type="number" name="price" value={product.price} onChange={handleInputChange} placeholder="0.00" />
              </label>
              <label>
                <span>Stock quantity</span>
                <input required min="0" type="number" name="stockQuantity" value={product.stockQuantity} onChange={handleInputChange} placeholder="0" />
              </label>
              <label>
                <span>Release date</span>
                <input required type="date" name="releaseDate" value={product.releaseDate} onChange={handleInputChange} />
              </label>
              <label className="cartlane-form-full">
                <span>Description</span>
                <textarea required name="description" value={product.description} onChange={handleInputChange} rows="5" placeholder="Describe the product" />
              </label>
            </div>
          </section>

          <aside className="cartlane-form-panel cartlane-image-panel">
            <h2>Product image</h2>
            <label className="cartlane-upload-box">
              {imagePreview ? (
                <img src={imagePreview} alt="Product preview" />
              ) : (
                <div>
                  <i className="bi bi-image"></i>
                  <strong>Select an image</strong>
                  <span>PNG or JPG</span>
                </div>
              )}
              <input required type="file" accept="image/*" onChange={handleImageChange} />
            </label>
            <label className="cartlane-toggle">
              <input
                type="checkbox"
                checked={product.productAvailable}
                onChange={(event) => setProduct((current) => ({ ...current, productAvailable: event.target.checked }))}
              />
              <span>Product available</span>
            </label>
          </aside>
        </div>

        <div className="cartlane-form-actions">
          <button type="submit" className="cartlane-button cartlane-button-primary" disabled={submitting}>
            {submitting ? "Adding product..." : "Add product"}
          </button>
        </div>
      </form>
    </main>
  );
};

export default AddProduct;
