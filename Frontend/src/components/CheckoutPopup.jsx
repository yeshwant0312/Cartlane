/* eslint-disable react/prop-types */
import { Modal } from "react-bootstrap";

const formatPrice = (price) => new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
}).format(Number(price) || 0);

const CheckoutPopup = ({
  show,
  handleClose,
  cartItems,
  totalPrice,
  handleCheckout,
  submitting,
}) => (
  <Modal show={show} onHide={handleClose} centered contentClassName="cartlane-checkout-modal">
    <Modal.Header closeButton>
      <Modal.Title>Review checkout</Modal.Title>
    </Modal.Header>
    <Modal.Body>
      <div className="cartlane-checkout-list">
        {cartItems.map((item) => (
          <div className="cartlane-checkout-item" key={item.id}>
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} />
            ) : (
              <i className="bi bi-image"></i>
            )}
            <div>
              <strong>{item.name}</strong>
              <span>Quantity: {item.quantity}</span>
            </div>
            <b>{formatPrice(Number(item.price) * item.quantity)}</b>
          </div>
        ))}
      </div>
      <div className="cartlane-checkout-total">
        <span>Total</span>
        <strong>{formatPrice(totalPrice)}</strong>
      </div>
    </Modal.Body>
    <Modal.Footer>
      <button type="button" className="cartlane-button cartlane-button-secondary" onClick={handleClose} disabled={submitting}>
        Close
      </button>
      <button type="button" className="cartlane-button cartlane-button-primary" onClick={handleCheckout} disabled={submitting}>
        {submitting ? "Processing..." : "Confirm checkout"}
      </button>
    </Modal.Footer>
  </Modal>
);

export default CheckoutPopup;
