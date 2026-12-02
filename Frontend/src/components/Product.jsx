import { useContext, useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";

const formatPrice = (price) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
}).format(Number(price) || 0);

const Product = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, removeFromCart, refreshData } = useContext(AppContext);
  const [product, setProduct] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/products/${id}`);
        if (cancelled) return;
        setProduct(response.data);
        try {
          const imageResponse = await axios.get(`/products/${id}/image`, { responseType: "blob" });
          if (!cancelled) setImageUrl(URL.createObjectURL(imageResponse.data));
        } catch (error) {
          if (!cancelled) setImageUrl("");
        }
      } catch (error) {
        if (!cancelled) setMessage("Product not found.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchProduct();
    return () => { cancelled = true; };
  }, [id]);

  const deleteProduct = async () => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try {
      await axios.delete(`/product/${id}`);
      removeFromCart(Number(id));
      await refreshData();
      navigate("/");
    } catch (error) {
      setMessage("The product could not be deleted.");
    }
  };

  if (loading) {
    return <main className="cartlane-state-page"><h1>Loading product...</h1></main>;
  }

  if (!product) {
    return (
      <main className="cartlane-state-page">
        <i className="bi bi-box-seam" style={{ fontSize: 38, color: "#174ea6" }}></i>
        <h1>{message || "Product not found"}</h1>
        <Link className="cartlane-button cartlane-button-primary" to="/">Back to catalogue</Link>
      </main>
    );
  }

  const releaseDate = product.releaseDate
    ? new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" })
      .format(new Date(product.releaseDate))
    : "Not specified";

  return (
    <main className="cartlane-detail-page">
      {message && <div className="cartlane-form-message" role="alert">{message}</div>}
      <nav className="cartlane-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Catalogue</Link>
        <i className="bi bi-chevron-right"></i>
        <span>{product.category || "Product"}</span>
      </nav>

      <section className="cartlane-detail-card">
        <div className="cartlane-detail-image">
          {imageUrl ? (
            <img src={imageUrl} alt={product.name} />
          ) : (
            <div className="cartlane-image-placeholder">
              <i className="bi bi-image"></i>
              <span>Image unavailable</span>
            </div>
          )}
        </div>

        <div className="cartlane-detail-copy">
          <div className="cartlane-detail-meta">
            <span>{product.category || "General"}</span>
            <span className={product.productAvailable ? "available" : "unavailable"}>
              {product.productAvailable ? "Available" : "Unavailable"}
            </span>
          </div>
          <h1>{product.name}</h1>
          <p className="cartlane-detail-brand">{product.brand}</p>
          <div className="cartlane-detail-price">{formatPrice(product.price)}</div>

          <div className="cartlane-detail-description">
            <h2>Description</h2>
            <p>{product.description || "No description provided."}</p>
          </div>

          <dl className="cartlane-detail-specs">
            <div>
              <dt>Stock</dt>
              <dd>{product.stockQuantity} units</dd>
            </div>
            <div>
              <dt>Release date</dt>
              <dd>{releaseDate}</dd>
            </div>
          </dl>

          <div className="cartlane-detail-actions">
            <button
              type="button"
              className="cartlane-button cartlane-button-primary"
              onClick={() => addToCart(product)}
              disabled={!product.productAvailable || product.stockQuantity < 1}
            >
              <i className="bi bi-cart-plus"></i>
              {product.productAvailable ? "Add to cart" : "Out of stock"}
            </button>
            <button type="button" className="cartlane-button cartlane-button-secondary" onClick={() => navigate(`/product/update/${id}`)}>
              <i className="bi bi-pencil"></i>
              Update
            </button>
            <button type="button" className="cartlane-button cartlane-button-danger" onClick={deleteProduct}>
              <i className="bi bi-trash"></i>
              Delete
            </button>
          </div>
        </div>
      </section>
    </main>
  );
};

export default Product;
