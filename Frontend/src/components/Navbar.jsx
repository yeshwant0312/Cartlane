import { useContext, useState } from "react";
/* eslint-disable react/prop-types */
import { Link, NavLink, useNavigate } from "react-router-dom";
import axios from "../axios";
import AppContext from "../Context/Context";
import cartlaneLogo from "../assets/cartlane-logo.svg";

const Navbar = ({ onSelectCategory }) => {
  const { cart, data } = useContext(AppContext);
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [showSearchResults, setShowSearchResults] = useState(false);

  const handleChange = async (value) => {
    setInput(value);
    if (!value.trim()) {
      setShowSearchResults(false);
      setSearchResults([]);
      return;
    }

    setShowSearchResults(true);
    try {
      const response = await axios.get("/products/search", {
        params: { keyword: value.trim() },
      });
      setSearchResults(response.data);
    } catch (error) {
      setSearchResults([]);
    }
  };

  const selectCategory = (category) => {
    onSelectCategory(category);
    navigate("/");
  };

  const categories = [...new Set(data.map((product) => product.category).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <header className="cartlane-header">
      <nav className="navbar navbar-expand-lg">
        <div className="container cartlane-navbar">
          <Link className="cartlane-brand" to="/" aria-label="CARTLANE home">
            <img src={cartlaneLogo} alt="" className="cartlane-logo" />
            <span className="brand-copy">
              <strong>CARTLANE</strong>
              <small>Your way to smarter shopping.</small>
            </span>
          </Link>

          <button
            className="navbar-toggler cartlane-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#cartlaneNavigation"
            aria-controls="cartlaneNavigation"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="cartlaneNavigation">
            <ul className="navbar-nav cartlane-nav-links">
              <li className="nav-item">
                <NavLink className="nav-link" to="/">Home</NavLink>
              </li>
              <li className="nav-item">
                <NavLink className="nav-link" to="/add_product">Add Product</NavLink>
              </li>
              {categories.length > 0 && (
                <li className="nav-item dropdown">
                  <button className="nav-link dropdown-toggle" type="button" data-bs-toggle="dropdown">
                    Categories
                  </button>
                  <ul className="dropdown-menu cartlane-category-menu">
                    {categories.map((category) => (
                      <li key={category}>
                        <button className="dropdown-item" type="button" onClick={() => selectCategory(category)}>
                          {category}
                        </button>
                      </li>
                    ))}
                  </ul>
                </li>
              )}
            </ul>

            <div className="cartlane-actions">
              <div className="cartlane-search">
                <i className="bi bi-search" aria-hidden="true"></i>
                <input
                  type="search"
                  placeholder="Search products"
                  aria-label="Search products"
                  value={input}
                  onChange={(event) => handleChange(event.target.value)}
                />
                {showSearchResults && (
                  <div className="cartlane-search-results">
                    {searchResults.length > 0 ? searchResults.map((result) => (
                      <Link
                        key={result.id}
                        to={`/product/${result.id}`}
                        onClick={() => setShowSearchResults(false)}
                      >
                        <span>{result.name}</span>
                        <small>{result.brand}</small>
                      </Link>
                    )) : <p>No products found</p>}
                  </div>
                )}
              </div>

              <Link className="cartlane-cart" to="/cart" aria-label={`Cart with ${cartCount} items`}>
                <i className="bi bi-cart3"></i>
                <span>Cart</span>
                {cartCount > 0 && <b>{cartCount}</b>}
              </Link>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
