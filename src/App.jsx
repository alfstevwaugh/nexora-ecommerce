import { useState, useEffect } from 'react';
import { supabase } from './supabase';
import './App.css';

const products = [
  {
    id: 1,
    name: 'Wireless Headphones',
    category: 'Electronics',
    price: 2499,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500'
  },
  {
    id: 2,
    name: 'Classic Sneakers',
    category: 'Fashion',
    price: 1999,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500'
  },
  {
    id: 3,
    name: 'Smart Watch',
    category: 'Electronics',
    price: 3499,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500'
  },
  {
    id: 4,
    name: 'Modern Backpack',
    category: 'Accessories',
    price: 1499,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500'
  }
];

function App() {
  
  console.log('Supabase connection:', supabase);
  const [search, setSearch] = useState('');
  const [dbProducts, setDbProducts] = useState([]);

const fetchProducts = async () => {
  const { data, error } = await supabase
    .from('products')
    .select('*');

  if (error) {
    console.error('Error fetching products:', error.message);
    return;
  }

  setDbProducts(data);
};
useEffect(() => {
  fetchProducts();
}, []);
const [category, setCategory] = useState('All');
const [cart, setCart] = useState([]);
const [wishlist, setWishlist] = useState([]);
const [showCart, setShowCart] = useState(false);
const [showWishlist, setShowWishlist] = useState(false);
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [user, setUser] = useState(null);
const [showAuth, setShowAuth] = useState(false);
const handleSignUp = async () => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    alert(error.message);
    return;
  }

  setUser(data.user);
  alert('Account created successfully!');
  setShowAuth(false);
};

const handleLogin = async () => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    alert(error.message);
    return;
  }

  setUser(data.user);
  alert('Login successful!');
  setShowAuth(false);
};
const handleLogout = async () => {
  const { error } = await supabase.auth.signOut();

  if (error) {
    alert(error.message);
    return;
  }

  setUser(null);
  alert('Logged out successfully!');
  useEffect(() => {
  const getSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUser(session?.user ?? null);
  };

  getSession();

  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (_event, session) => {
      setUser(session?.user ?? null);
    }
  );

  return () => subscription.unsubscribe();
}, []); 
};



  const filteredProducts = (dbProducts.length > 0 ? dbProducts : products).filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'All' || product.category === category;

    return matchesSearch && matchesCategory;
  });
  const addToCart = (product) => {
  setCart((prev) => {
    const existing = prev.find((item) => item.id === product.id);

    if (existing) {
      return prev.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [...prev, { ...product, quantity: 1 }];
  });
};

const toggleWishlist = (product) => {
  setWishlist((prev) =>
    prev.some((item) => item.id === product.id)
      ? prev.filter((item) => item.id !== product.id)
      : [...prev, product]
  );
};
const removeFromCart = (productId) => {
  setCart((prev) => prev.filter((item) => item.id !== productId));
};
const updateQuantity = (productId, change) => {
  setCart((prev) =>
    prev
      .map((item) =>
        item.id === productId
          ? { ...item, quantity: item.quantity + change }
          : item
      )
      .filter((item) => item.quantity > 0)
  );
};
const authModal = showAuth && (
  <div className="auth-modal">
    <div className="auth-box">
      <h2>Welcome to NEXORA</h2>
      <p>Login or create your account</p>

      <input
        type="email"
        placeholder="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={handleLogin}>Login</button>
      <button onClick={handleSignUp}>Create Account</button>

      <button onClick={() => setShowAuth(false)}>Close</button>
    </div>
  </div>
);

  return (
    <div className="app">
      {authModal}

      <nav className="navbar">
        <h2 className="logo">NEXORA<span>.</span></h2>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="#products">Shop</a>
          <a href="#categories">Categories</a>
        </div>
        <div className="auth-buttons">
  {user ? (
    <button onClick={handleLogout}>Logout</button>
  ) : (
    <button onClick={() => setShowAuth(true)}>Login / Sign Up</button>
  )}
</div>

        <div className="nav-actions">
  <button onClick={() => {
    setShowWishlist(!showWishlist);
    setShowCart(false);
  }}>
    ♡ Wishlist ({wishlist.length})
  </button>

  <button onClick={() => {
    setShowCart(!showCart);
    setShowWishlist(false);
  }}>
    🛒 Cart ({cart.reduce((total, item) => total + item.quantity, 0)})
  </button>

  <button className="login-btn">Login</button>
</div>
      </nav>
      {showCart && (
  <div className="shopping-panel">
    <h2>Your Shopping Cart</h2>

    {cart.length === 0 ? (
      <p>Your cart is empty.</p>
    ) : (
      <>
        {cart.map((item) => (
          <div className="cart-item" key={item.id}>
            <img src={item.image} alt={item.name} />

            <div>
              <h3>{item.name}</h3>
              <p>₹{item.price.toLocaleString('en-IN')}</p>
              <div className="quantity-controls">
  <button onClick={() => updateQuantity(item.id, -1)}>−</button>
  <span>{item.quantity}</span>
  <button onClick={() => updateQuantity(item.id, 1)}>+</button>
</div>

              <button onClick={() => removeFromCart(item.id)}>
                Remove
              </button>
            </div>
          </div>
        ))}

        <h3>
          Total: ₹{cart.reduce(
            (total, item) => total + item.price * item.quantity, 0
          ).toLocaleString('en-IN')}
        </h3>
      </>
    )}
  </div>
)}
{showWishlist && (
  <div className="shopping-panel">
    <h2>Your Wishlist ♡</h2>

    {wishlist.length === 0 ? (
      <p>Your wishlist is empty.</p>
    ) : (
      wishlist.map((item) => (
        <div className="cart-item" key={item.id}>
          <img src={item.image} alt={item.name} />

          <div>
            <h3>{item.name}</h3>
            <p>₹{item.price.toLocaleString('en-IN')}</p>

            <button onClick={() => toggleWishlist(item)}>
              Remove
            </button>
          </div>
        </div>
      ))
    )}
  </div>
)}

      <section className="hero">
        <div className="hero-content">
          <p className="tagline">YOUR EVERYDAY MARKETPLACE</p>

          <h1>
            Everything you need.
            <span> All in one place.</span>
          </h1>

          <p>
            Discover quality products, explore new collections
            and enjoy a smarter shopping experience.
          </p>

          <button
            className="shop-btn"
            onClick={() => document.getElementById('products').scrollIntoView({ behavior: 'smooth' })}
          >
            Explore Products →
          </button>
        </div>

        <div className="hero-image">
          <div className="hero-card">
            <span>NEW COLLECTION</span>
            <h2>Shop Smarter.</h2>
            <p>Discover something extraordinary.</p>
          </div>
        </div>
      </section>

      <section className="categories" id="categories">
        <h2>Explore Categories</h2>
        <p>Find something you'll love.</p>

        <div className="category-grid">
          <div>📱<h3>Electronics</h3></div>
          <div>👕<h3>Fashion</h3></div>
          <div>🏠<h3>Home & Living</h3></div>
          <div>⌚<h3>Accessories</h3></div>
        </div>
      </section>

      <section className="products" id="products">
        <h2>Featured Products</h2>
        <p>Discover our handpicked collection.</p>

        <input
          className="search-box"
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="filter-buttons">
          {['All', 'Electronics', 'Fashion', 'Accessories'].map((item) => (
            <button
              key={item}
              className={category === item ? 'active-filter' : ''}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="product-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <div className="product-card" key={product.id}>
                <img
  src={product.image || "https://placehold.co/400x300?text=Product"}
  alt={product.name}
/>

                <div className="product-info">
                  <span>{product.category}</span>
                  <h3>{product.name}</h3>
                  <h4>₹{product.price.toLocaleString('en-IN')}</h4>
                  <button onClick={() => addToCart(product)}>
  Add to Cart
</button>

<button
  className="wishlist-btn"
  onClick={() => toggleWishlist(product)}
>
  {wishlist.some((item) => item.id === product.id)
    ? '♥ Wishlisted'
    : '♡ Add to Wishlist'}
</button>
                </div>
              </div>
            ))
          ) : (
            <p>No products found.</p>
          )}
        </div>
      </section>

    </div>
  );
}

export default App;