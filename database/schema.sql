CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    image_url TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO products (name, description, price, stock, image_url) VALUES
    (
        'Mechanical Keyboard',
        'Compact 75% wireless mechanical keyboard with tactile switches and RGB backlight.',
        89.99,
        12,
        'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=600&q=80'
    ),
    (
        'Noise-Cancelling Headphones',
        'Over-ear studio wireless headphones with 30-hour battery life.',
        149.50,
        7,
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80'
    ),
    (
        'USB-C Docking Station',
        '8-in-1 aluminum hub with 4K HDMI, 100W PD charging, and Gigabit Ethernet.',
        54.00,
        15,
        'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=600&q=80'
    ),
    (
        'Ergonomic Desk Lamp',
        'Adjustable LED task lamp with warm-to-cool color temperature controls.',
        34.99,
        0,
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80'
    );
