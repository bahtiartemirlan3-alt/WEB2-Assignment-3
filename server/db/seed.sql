INSERT INTO cars (vin, brand, model, daily_rate, status)
VALUES
  ('VIN-CAR-0001', 'Toyota', 'Camry', 65.00, 'available'),
  ('VIN-CAR-0002', 'Hyundai', 'Elantra', 48.00, 'available'),
  ('VIN-CAR-0003', 'Kia', 'Sportage', 75.00, 'available'),
  ('VIN-CAR-0004', 'BMW', 'X5', 140.00, 'maintenance')
ON CONFLICT (vin) DO NOTHING;

INSERT INTO bookings (car_id, customer_name, customer_email, rental_days, total_price)
VALUES
  (1, 'Almas Serikov', 'almas@example.com', 3, 195.00),
  (2, 'Dana Nurlan', 'dana@example.com', 5, 240.00)
ON CONFLICT DO NOTHING;

INSERT INTO car_reviews (car_id, author_name, rating, comment)
VALUES
  (1, 'Almas Serikov', 5, 'Clean interior and smooth drive.'),
  (2, 'Dana Nurlan', 4, 'Fuel efficient and easy pickup.')
ON CONFLICT DO NOTHING;
