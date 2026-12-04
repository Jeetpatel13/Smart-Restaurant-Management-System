CREATE DATABASE IF NOT EXISTS restaurant_db;
USE restaurant_db;

CREATE TABLE users (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('customer','admin') DEFAULT 'customer',
  PRIMARY KEY (id),
  UNIQUE KEY email (email)
);

CREATE TABLE menu_items (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL,
  description TEXT,
  ingredients TEXT,
  price DECIMAL(6,2) NOT NULL,
  dietary VARCHAR(50) DEFAULT 'none',
  image VARCHAR(255) DEFAULT NULL,
  available TINYINT(1) DEFAULT 1,
  PRIMARY KEY (id)
);

CREATE TABLE orders (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  type ENUM('Pickup','Delivery') NOT NULL,
  total DECIMAL(8,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'Preparing',
  total_items INT NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE order_items (
  id INT NOT NULL AUTO_INCREMENT,
  order_id INT NOT NULL,
  menu_item_id INT NOT NULL,
  quantity INT NOT NULL,
  PRIMARY KEY (id),
  FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items (id)
);

CREATE TABLE reservations (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  table_number INT NOT NULL,
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  guests INT NOT NULL,
  type VARCHAR(50) DEFAULT 'Regular',
  status VARCHAR(20) DEFAULT 'Pending',
  PRIMARY KEY (id),
  FOREIGN KEY (user_id) REFERENCES users (id)
);

CREATE TABLE events (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  event_type VARCHAR(50) NOT NULL,
  event_date DATE NOT NULL,
  event_time TIME NOT NULL,
  guests INT NOT NULL,
  requirements TEXT,
  status VARCHAR(20) DEFAULT 'Pending',
  PRIMARY KEY (id),
  FOREIGN KEY (user_id) REFERENCES users (id)
);


INSERT INTO menu_items (name, category, description, ingredients, price, dietary, image) VALUES
('Garden Salad', 'Starters', 'Fresh greens with tomato and cucumber.', 'lettuce, tomato, cucumber', 8.99, 'vegetarian', 'src/images/Garden_Salad.jpg'),
('Chicken Alfredo', 'Main', 'Fettuccine in creamy parmesan sauce.', 'pasta, chicken, cream, parmesan', 18.99, 'none', 'src/images/Chicken_Alfredo.jpeg'),
('Margherita Pizza', 'Main', 'Tomato, mozzarella and basil.', 'dough, tomato, mozzarella, basil', 15.99, 'vegetarian', 'src/images/Margherita_pizza.jpg'),
('Chocolate Lava Cake', 'Desserts', 'Warm cake with a molten center.', 'chocolate, flour, eggs', 7.99, 'vegetarian', 'src/images/Chocolate_Lava_Cakes.jpg'),
('Fresh Lemonade', 'Drinks', 'House-made lemonade.', 'lemon, sugar, water', 3.99, 'vegan', 'src/images/Lemonade.jpg'),
('Vegetable Pasta', 'Main', 'Penne with seasonal vegetables.', 'penne, zucchini, peppers', 14.99, 'vegetarian', 'src/images/Vegetable_Pasta.jpg'),
('Garlic Bread', 'Starters', 'Toasted bread with garlic butter.', 'bread, garlic, butter', 5.99, 'vegetarian', 'src/images/Garlic_Bread.jpg'),
('Tiramisu', 'Desserts', 'Coffee-soaked layers with mascarpone.', 'ladyfingers, mascarpone, coffee, cocoa', 8.49, 'vegetarian', 'src/images/Tiramisu.jpg'),
('Iced Tea', 'Drinks', 'Chilled black tea with lemon.', 'tea, lemon, sugar', 3.49, 'vegan', 'src/images/Iced_Tea.jpg'),
('Caesar Salad', 'Starters', 'Romaine with parmesan and croutons.', 'romaine, parmesan, croutons, dressing', 9.49, 'none', 'src/images/Caesar_Salad.jpg'),
('Grilled Salmon', 'Main', 'Salmon fillet with lemon and herbs.', 'salmon, lemon, herbs', 21.99, 'none', 'src/images/Grilled_Salmon.jpg'),
('Cheesecake', 'Desserts', 'Creamy cheesecake with a biscuit base.', 'cream cheese, biscuit, sugar', 7.49, 'vegetarian', 'src/images/Cheesecake.jpg');
