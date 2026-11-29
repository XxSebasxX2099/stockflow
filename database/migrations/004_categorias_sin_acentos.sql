CREATE OR REPLACE FUNCTION normalize_es(value text) RETURNS text
LANGUAGE sql IMMUTABLE STRICT AS $$
  SELECT lower(translate(value, 'áéíóúüÁÉÍÓÚÜ', 'aeiouuAEIOUU'))
$$;

DROP INDEX IF EXISTS idx_categories_name_lower;

CREATE UNIQUE INDEX idx_categories_name_normalized ON categories (normalize_es(name));
