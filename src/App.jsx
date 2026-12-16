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
  const [showProductForm, setShowProductForm] = useState(false);
const [editingProduct, setEditingProduct] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);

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
const handleProductSubmit = async (e) => {
  e.preventDefault();

  const productData = {
    name: e.target.name.value,
    category: e.target.category.value,
    price: Number(e.target.price.value),
    image: e.target.image.value,
    description: e.target.description.value
  };

  let result;

  if (editingProduct) {
    result = await supabase
      .from('products')
      .update(productData)
      .eq('id', editingProduct.id);
  } else {
    result = await supabase
      .from('products')
      .insert([productData]);
  }

  if (result.error) {
    alert(result.error.message);
    return;
  }

  alert(editingProduct ? 'Product updated!' : 'Product added!');

  setShowProductForm(false);
  setEditingProduct(null);
  fetchProducts();
};
useEffect(() => {
  fetchProducts();
}, []);
const [category, setCategory] = useState('All');
const [cart, setCart] = useState([]);
const [showCheckout, setShowCheckout] = useState(false);
const [orders, setOrders] = useState([]);
const [showOrders, setShowOrders] = useState(false);
const [shippingAddress, setShippingAddress] = useState('');
const [wishlist, setWishlist] = useState([]);
const [showCart, setShowCart] = useState(false);
const [showWishlist, setShowWishlist] = useState(false);
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [user, setUser] = useState(null);
const [isAdmin, setIsAdmin] = useState(false);
const [showAdmin, setShowAdmin] = useState(false);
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
};
const handleCheckout = async () => {
  if (!user) {
    alert("Please login before placing an order.");
    setShowAuth(true);
    return;
  }

  if (!shippingAddress.trim()) {
    alert("Please enter your shipping address.");
    return;
  }

  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + Number(item.price) * (item.quantity || 1),
    0
  );

  const { error } = await supabase.from('orders').insert([
    {
      user_id: user.id,
      shipping_address: shippingAddress,
      items: cart,
      total: total
    }
  ]);

  if (error) {
    alert(error.message);
    return;
  }

  alert("Order placed successfully!");
  setCart([]);
  setShippingAddress('');
  setShowCheckout(false);
}; 
const fetchOrders = async () => {
  if (!user) return;

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    alert(error.message);
    return;
  }

  setOrders(data);
};
const checkAdmin = async (currentUser) => {
  if (!currentUser) {
    setIsAdmin(false);
    return;
  }

  const { data, error } = await supabase
    .from('admins')
    .select('*')
    .eq('id', currentUser.id)
    .maybeSingle();

  if (error) {
    console.error('Admin check failed:', error.message);
    setIsAdmin(false);
    return;
  }

  setIsAdmin(!!data);
};
useEffect(() => {
  const getSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setUser(session?.user ?? null);
  };

  getSession();

  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    (_event, session) => {
  setUser(session?.user ?? null);
  if (session?.user) {
  checkAdmin(session.user);
} else {
  setIsAdmin(false);
}

  if (session?.user) {
    fetchOrders();
  }
}
  );

  return () => subscription.unsubscribe();
}, []); 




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
const productDetailsModal = selectedProduct && (
  <div className="auth-modal">
    <div className="auth-box">
      <h2>{selectedProduct.name}</h2>

      <img
        src={selectedProduct.image || "https://placehold.co/400x300?text=Product"}
        alt={selectedProduct.name}
        style={{ width: "100%", borderRadius: "10px" }}
      />

      <p>Category: {selectedProduct.category}</p>

      <h3>₹{Number(selectedProduct.price).toLocaleString('en-IN')}</h3>

      <p>{selectedProduct.description || "No description available."}</p>

      <button onClick={() => setSelectedProduct(null)}>
        Close
      </button>
    </div>
  </div>
);

  return (
    <div className="app">
      {authModal}
      {productDetailsModal}

      <nav className="navbar">
        <h2 className="logo">NEXORA<span>.</span></h2>

        <div className="nav-links">
          <a href="/">Home</a>
          <a href="#products">Shop</a>
          <a href="#categories">Categories</a>
        </div>
        <div className="auth-buttons">
  {user ? (
  <>
    <span className="user-email">{user.email}</span>
    <button onClick={handleLogout}>Logout</button>
  </>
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

<button onClick={() => {
  if (!user) {
    alert("Please login first.");
    setShowAuth(true);
    return;
  }

  fetchOrders();
  setShowOrders(true);
}}>
  My Orders
</button>
{isAdmin && (
  <button onClick={() => setShowAdmin(!showAdmin)}>
    Admin Dashboard
  </button>
)}

</div>
<button
  className="wishlist-nav"
  onClick={() => setShowWishlist(!showWishlist)}
>
  Wishlist ({wishlist.length})
</button>
       </nav>
    {showAdmin && isAdmin && (
  <div className="shopping-panel">
    <h2>NEXORA Admin Dashboard</h2>

    <h3>Total Orders: {orders.length}</h3>

    <h3>
      Total Sales: ₹
      {orders.reduce(
        (sum, order) => sum + Number(order.total), 0
      ).toLocaleString('en-IN')}
    </h3>
    <button onClick={() => {
  setEditingProduct(null);
  setShowProductForm(true);
}}>
  + Add New Product
</button>

    <h3>Customer Orders</h3>

    {orders.map((order) => (
      <div className="cart-item" key={order.id}>
        <p>Order ID: #{order.id}</p>
        <p>Customer ID: {order.user_id}</p>
        <p>
          Total: ₹{Number(order.total).toLocaleString('en-IN')}
        </p>

        <p>Status: {order.status}</p>

        <select
          value={order.status}
          onChange={async (e) => {
            const newStatus = e.target.value;

            const { error } = await supabase
              .from('orders')
              .update({ status: newStatus })
              .eq('id', order.id);

            if (error) {
              alert(error.message);
              return;
            }

            setOrders((prev) =>
              prev.map((item) =>
                item.id === order.id
                  ? { ...item, status: newStatus }
                  : item
              )
            );

            alert('Order status updated!');
          }}
        >
          <option value="Pending">Pending</option>
          <option value="Processing">Processing</option>
          <option value="Shipped">Shipped</option>
          <option value="Delivered">Delivered</option>
        </select>
      </div>
    ))}
    <h3>Manage Products</h3>

{dbProducts.map((product) => (
  <div className="cart-item" key={product.id}>
    <img src={product.image} alt={product.name} />

    <div>
      <h4>{product.name}</h4>
      <p>Category: {product.category}</p>
      <p>Price: ₹{product.price}</p>

      <button onClick={() => {
        setEditingProduct(product);
        setShowProductForm(true);
      }}>
        Edit
      </button>

      <button onClick={async () => {
        const confirmed = window.confirm(
          `Delete ${product.name}?`
        );

        if (!confirmed) return;

        const { error } = await supabase
          .from('products')
          .delete()
          .eq('id', product.id);

        if (error) {
          alert(error.message);
          return;
        }

        setDbProducts((prev) =>
          prev.filter((item) => item.id !== product.id)
        );

        alert('Product deleted!');
      }}>
        Delete
      </button>
    </div>
  </div>
))}

    <button onClick={() => setShowAdmin(false)}>
      Close Dashboard
    </button>
  </div>
)}
{showProductForm && (
  <div className="auth-modal">
    <div className="auth-box">
      <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>

      <form onSubmit={handleProductSubmit}>
        <input
          name="name"
          placeholder="Product Name"
          defaultValue={editingProduct?.name || ""}
          required
        />

        <input
          name="category"
          placeholder="Category"
          defaultValue={editingProduct?.category || ""}
          required
        />

        <input
          name="price"
          type="number"
          placeholder="Price"
          defaultValue={editingProduct?.price || ""}
          required
        />

        <input
          name="image"
          placeholder="Image URL"
          defaultValue={editingProduct?.image || ""}
          required
        />

        <textarea
          name="description"
          placeholder="Product Description"
          defaultValue={editingProduct?.description || ""}
          required
        />

        <button type="submit">
          {editingProduct ? "Update Product" : "Add Product"}
        </button>
      </form>

      <button onClick={() => {
        setShowProductForm(false);
        setEditingProduct(null);
      }}>
        Cancel
      </button>
    </div>
  </div>
)}
     {showOrders && (
  <div className="shopping-panel">
    <h2>My Orders</h2>

    {orders.length === 0 ? (
      <p>No orders found.</p>
    ) : (
      orders.map((order) => (
        <div className="cart-item" key={order.id}>
          <h3>Order #{order.id}</h3>
          <p>Total: ₹{Number(order.total).toLocaleString('en-IN')}</p>
          <p>Status: {order.status}</p>
          <p>Address: {order.shipping_address}</p>
        </div>
      ))
    )}

    <button onClick={() => setShowOrders(false)}>
      Close Orders
    </button>
  </div>
)}
      {showWishlist && (
  <div className="shopping-panel">
    <h2>Your Wishlist</h2>

    {wishlist.length === 0 ? (
      <p>Your wishlist is empty.</p>
    ) : (
      wishlist.map((item) => (
        <div className="cart-item" key={item.id}>
          <img src={item.image || "https://placehold.co/100x100"} alt={item.name} />
          <div>
            <h3>{item.name}</h3>
            <p>₹{Number(item.price).toLocaleString('en-IN')}</p>
            <button onClick={() => setWishlist((prev) => prev.filter((product) => product.id !== item.id))}>
              Remove
            </button>
          </div>
        </div>
      ))
    )}

    <button onClick={() => setShowWishlist(false)}>Close Wishlist</button>
  </div>
)}
{showCheckout && (
  <div className="auth-modal">
    <div className="auth-box">
      <h2>Checkout</h2>

      <p>Enter your shipping address</p>

      <textarea
        placeholder="Enter your full delivery address"
        value={shippingAddress}
        onChange={(e) => setShippingAddress(e.target.value)}
        rows="4"
      />

      <button onClick={handleCheckout}>
        Place Order
      </button>

      <button onClick={() => setShowCheckout(false)}>
        Cancel
      </button>
    </div>
  </div>
)}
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
        <button onClick={() => setShowCheckout(true)}>
  Proceed to Checkout
</button>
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
                  <button onClick={() => setSelectedProduct(product)}>
  View Details
</button>
                  <button onClick={() => addToCart(product)}>
  Add to Cart
</button>
<button onClick={() => {
  setWishlist((prev) =>
    prev.some((item) => item.id === product.id)
      ? prev.filter((item) => item.id !== product.id)
      : [...prev, product]
  );
}}>
  {wishlist.some((item) => item.id === product.id)
    ? "Remove from Wishlist"
    : "Add to Wishlist"}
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