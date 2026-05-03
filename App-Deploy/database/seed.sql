INSERT INTO companies (id, name, document)
VALUES (1, 'Cliente Demonstração', '00.000.000/0001-00')
ON CONFLICT DO NOTHING;

INSERT INTO vehicles (company_id, traccar_device_id, name, plate, model)
VALUES
  (1, 1, 'Civic Comercial', 'ABC-1D23', 'Honda Civic'),
  (1, 2, 'Van Operacional', 'XYZ-9A87', 'Mercedes Sprinter'),
  (1, 3, 'Pickup Suporte', 'FTS-2026', 'Toyota Hilux')
ON CONFLICT (traccar_device_id) DO NOTHING;
