import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import AppContext from "../Context/Context";
import axios from "../axios";
import CheckoutPopup from "./CheckoutPopup";

const formatPrice = (price) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
}).format(Number(price) || 0);

const Cart = () => {
  const { cart, removeFromCart, updateCartQuantity, clearCart, refreshData } = useContext(AppContext);
  const [cartItems, setCartItems] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const syncCart = async () => {
      try {
        const response = await axios.get("/products");
        const backendProducts = new Map(response.data.map((product) => [product.id, product]));
        const availableItems = cart
          .filter((item) => backendProducts.has(item.id))
          .map((item) => ({ ...backendProducts.get(item.id), quantity: item.quantity }));

        const withImages = await Promise.all(availableItems.map(async (item) => {
          try {
            const imageResponse = await axios.get(`/products/${item.id}/image`, { responseType: "blob" });
            return { ...item, imageUrl: URL.createObjectURL(imageResponse.data) };
          } catch (error) {
            return { ...item, imageUrl: "" };
          }
        }));

        if (!cancelled) setCartItems(withImages);
      } catch (error) {
        if (!cancelled) setCartItems([]);
      }
    };

    syncCart();
    return () => { cancelled = true; };
  }, [cart]);

  const updateQuantity = (itemId, quantity) => {
    const item = cartItems.find((cartItem) => cartItem.id === itemId);
    if (!item) return;
    const nextQuantity = Math.min(Math.max(quantity, 1), item.stockQuantity);
    const updatedItems = cartItems.map((cartItem) =>
      cartItem.id === itemId ? { ...cartItem, quantity: nextQuantity } : cartItem
    );
    setCartItems(updatedItems);

    updateCartQuantity(itemId, nextQuantity);
  };

  const handleRemove = (itemId) => {
    removeFromCart(itemId);
    setCartItems((items) => items.filter((item) => item.id !== itemId));
  };

  const handleCheckout = async () => {
    setSubmitting(true);
    try {
      for (const item of cartItems) {
        const productResponse = await axios.get(`/products/${item.id}`);
        const product = productResponse.data;
        const nextStock = Math.max(product.stockQuantity - item.quantity, 0);
        const imageResponse = await axios.get(`/products/${item.id}/image`, { responseType: "blob" });
        const imageFile = new File(
          [imageResponse.data],
          product.imageName || `product-${item.id}`,
          { type: imageResponse.data.type || product.imageType || "image/jpeg" }
        );
        const formData = new FormData();
        formData.append("imageFile", imageFile);
        formData.append("product", new Blob([JSON.stringify({
          ...product,
          stockQuantity: nextStock,
          productAvailable: nextStock > 0 ? product.productAvailable : false,
        })], { type: "application/json" }));
        await axios.put(`/product/${item.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      clearCart();
      setCartItems([]);
      await refreshData();
      setShowModal(false);
    } catch (error) {
      console.error("Checkout could not update stock:", error);
      window.alert("Checkout could not be completed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const totalPrice = cartItems.reduce((total, item) => total + Number(item.price) * item.quantity, 0);

  if (cartItems.length === 0) {
    return (
      <main className="cartlane-cart-page">
        <section className="cartlane-empty-cart">
          <i className="bi bi-cart3"></i>
          <h1>Your cart is empty</h1>
          <p>Explore the catalogue and add products to your cart.</p>
          <Link className="cartlane-button cartlane-button-primary" to="/">Continue shopping</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="cartlane-cart-page">
      <div className="cartlane-cart-heading">
        <div>
          <span>Cart</span>
          <h1>Shopping basket</h1>
        </div>
        <p>{cartItems.reduce((total, item) => total + item.quantity, 0)} items</p>
      </div>

      <div className="cartlane-cart-layout">
        <section className="cartlane-cart-list">
          {cartItems.map((item) => (
            <article className="cartlane-cart-item" key={item.id}>
              <Link className="cartlane-cart-image" to={`/product/${item.id}`}>
                {item.imageUrl ? <img src={item.imageUrl} alt={item.name} /> : <i className="bi bi-image"></i>}
              </Link>
              <div className="cartlane-cart-details">
                <span>{item.brand}</span>
                <Link to={`/product/${item.id}`}>{item.name}</Link>
                <small>{item.category}</small>
              </div>
              <div className="cartlane-quantity" aria-label={`Quantity for ${item.name}`}>
                <button type="button" onClick={() => updateQuantity(item.id, item.quantity - 1)} disabled={item.quantity <= 1}>
                  <i className="bi bi-dash"></i>
                </button>
                <span>{item.quantity}</span>
                <button type="button" onClick={() => updateQuantity(item.id, item.quantity + 1)} disabled={item.quantity >= item.stockQuantity}>
                  <i className="bi bi-plus"></i>
                </button>
              </div>
              <strong className="cartlane-cart-line-price">{formatPrice(Number(item.price) * item.quantity)}</strong>
              <button type="button" className="cartlane-cart-remove" onClick={() => handleRemove(item.id)} aria-label={`Remove ${item.name}`}>
                <i className="bi bi-trash"></i>
              </button>
            </article>
          ))}
        </section>

        <aside className="cartlane-order-summary">
          <h2>Order summary</h2>
          <div><span>Items</span><strong>{cartItems.reduce((total, item) => total + item.quantity, 0)}</strong></div>
          <div className="cartlane-summary-total"><span>Total</span><strong>{formatPrice(totalPrice)}</strong></div>
          <button
            type="button"
            className="cartlane-button cartlane-button-yellow"
            onClick={() => setShowModal(true)}
            disabled={submitting}
          >
            Proceed to checkout
          </button>
          <Link className="cartlane-summary-link" to="/">Continue shopping</Link>
        </aside>
      </div>

      <CheckoutPopup
        show={showModal}
        handleClose={() => setShowModal(false)}
        cartItems={cartItems}
        totalPrice={totalPrice}
        handleCheckout={handleCheckout}
        submitting={submitting}
      />
    </main>
  );
};

export default Cart;
