import { useContext, useEffect, useMemo, useState } from "react";
/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";
import unplugged from "../assets/unplugged.png";

const formatPrice = (price) => {
  const value = Number(price);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
};

const Home = ({ selectedCategory, onSelectCategory }) => {
  const { data, isError, addToCart, refreshData } = useContext(AppContext);
  const [products, setProducts] = useState([]);
  const [loadingImages, setLoadingImages] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const fetchProductImages = async () => {
      setLoadingImages(true);
      const updatedProducts = await Promise.all(
        data.map(async (product) => {
          try {
            const response = await axios.get(`/products/${product.id}/image`, {
              responseType: "blob",
            });
            return { ...product, imageUrl: URL.createObjectURL(response.data) };
          } catch (error) {
            return { ...product, imageUrl: "" };
          }
        })
      );
      if (!cancelled) {
        setProducts(updatedProducts);
        setLoadingImages(false);
      }
    };

    if (data.length > 0) {
      fetchProductImages();
    } else {
      setProducts([]);
      setLoadingImages(false);
    }

    return () => {
      cancelled = true;
    };
  }, [data]);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b)),
    [products]
  );

  const filteredProducts = selectedCategory
    ? products.filter((product) => product.category === selectedCategory)
    : products;

  if (isError) {
    return (
      <main className="cartlane-state-page">
        <img src={unplugged} alt="" />
        <h1>We could not load the catalogue</h1>
        <p>Check that the Spring Boot backend is running on port 8080.</p>
        <button type="button" className="cartlane-button cartlane-button-primary" onClick={refreshData}>
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="cartlane-home">
      <section className="cartlane-hero">
        <div className="cartlane-hero-copy">
          <span className="cartlane-eyebrow">Smart picks, simply found</span>
          <h1>Your way to smarter shopping.</h1>
          <p>Explore products from the catalogue and find what fits your everyday needs.</p>
          <Link className="cartlane-button cartlane-button-yellow" to="/add_product">
            <i className="bi bi-plus-lg"></i>
            Add a product
          </Link>
        </div>
        <div className="cartlane-hero-mark" aria-hidden="true">
          <span>C</span>
          <span>L</span>
        </div>
      </section>

      {categories.length > 0 && (
        <section className="cartlane-category-strip" aria-label="Product categories">
          <button
            type="button"
            className={!selectedCategory ? "active" : ""}
            onClick={() => onSelectCategory("")}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              className={selectedCategory === category ? "active" : ""}
              onClick={() => onSelectCategory(category)}
            >
              {category}
            </button>
          ))}
        </section>
      )}

      <section className="cartlane-catalogue">
        <div className="cartlane-section-heading">
          <div>
            <span>{selectedCategory ? "Category" : "All products"}</span>
            <h2>{selectedCategory || "Explore the catalogue"}</h2>
          </div>
          <p>{filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}</p>
        </div>

        {loadingImages ? (
          <div className="cartlane-product-grid" aria-label="Loading products">
            {[1, 2, 3, 4].map((item) => (
              <div className="cartlane-product-skeleton" key={item}></div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="cartlane-empty-state">
            <i className="bi bi-box-seam"></i>
            <h3>{selectedCategory ? "No products in this category" : "No products available"}</h3>
            <p>{selectedCategory ? "Try another category or view the complete catalogue." : "Add your first product to get started."}</p>
            <Link className="cartlane-button cartlane-button-primary" to="/add_product">Add product</Link>
          </div>
        ) : (
          <div className="cartlane-product-grid">
            {filteredProducts.map((product) => (
              <article className="cartlane-product-card" key={product.id}>
                <Link className="cartlane-product-image" to={`/product/${product.id}`} aria-label={`View ${product.name}`}>
                  {product.imageUrl ? (
                    <img src={product.imageUrl} alt={product.name} />
                  ) : (
                    <div className="cartlane-image-placeholder">
                      <i className="bi bi-image"></i>
                      <span>Image unavailable</span>
                    </div>
                  )}
                  <span className={`availability-badge ${product.productAvailable ? "available" : "unavailable"}`}>
                    {product.productAvailable ? "In stock" : "Unavailable"}
                  </span>
                </Link>

                <div className="cartlane-product-info">
                  <div className="cartlane-product-meta">
                    <span>{product.brand || "CARTLANE"}</span>
                    {product.category && <span>{product.category}</span>}
                  </div>
                  <Link className="cartlane-product-name" to={`/product/${product.id}`}>{product.name}</Link>
                  <div className="cartlane-product-footer">
                    <strong>{formatPrice(product.price)}</strong>
                    {typeof product.stockQuantity === "number" && (
                      <small>{product.stockQuantity} in stock</small>
                    )}
                  </div>
                  <div className="cartlane-product-actions">
                    <Link className="cartlane-button cartlane-button-secondary" to={`/product/${product.id}`}>
                      View
                    </Link>
                    <button
                      type="button"
                      className="cartlane-button cartlane-button-primary"
                      onClick={() => addToCart(product)}
                      disabled={!product.productAvailable || product.stockQuantity < 1}
                    >
                      <i className="bi bi-cart-plus"></i>
                      {product.productAvailable ? "Add" : "Unavailable"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default Home;
