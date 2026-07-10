-- ============================================
-- CATALOGOYA - POLÍTICAS DE SEGURIDAD RLS
-- Ejecutar en: Supabase SQL Editor
-- Proyecto: ownrfvxxbzvkwbvxydea
-- ============================================

-- ============================================
-- HABILITAR RLS EN TODAS LAS TABLAS
-- ============================================

ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE catalogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- ============================================
-- POLÍTICAS PARA businesses
-- ============================================

-- El owner puede ver, actualizar y eliminar solo su negocio
-- usando check para garantizar que solo el owner puede crear/modificar
CREATE POLICY "owner_can_manage_business"
  ON businesses FOR ALL
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- El público puede ver negocios activos
CREATE POLICY "public_can_view_active_business"
  ON businesses FOR SELECT
  USING (is_active = true);

-- ============================================
-- POLÍTICAS PARA catalogs
-- ============================================

-- El owner puede gestionar catálogos de su negocio
CREATE POLICY "owner_can_manage_catalogs"
  ON catalogs FOR ALL
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  )
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  );

-- El público puede ver catálogos públicos
CREATE POLICY "public_can_view_public_catalogs"
  ON catalogs FOR SELECT
  USING (is_public = true);

-- ============================================
-- POLÍTICAS PARA categories
-- ============================================

-- El owner puede gestionar categorías de su negocio
CREATE POLICY "owner_can_manage_categories"
  ON categories FOR ALL
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  )
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  );

-- El público puede ver categorías (se filtra por negocio activo en la query)
CREATE POLICY "public_can_view_categories"
  ON categories FOR SELECT
  USING (true);

-- ============================================
-- POLÍTICAS PARA products
-- ============================================

-- El owner puede gestionar productos de su negocio
CREATE POLICY "owner_can_manage_products"
  ON products FOR ALL
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  )
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  );

-- El público solo ve productos activos (deben filtrar por negocio activo en la query)
CREATE POLICY "public_can_view_active_products"
  ON products FOR SELECT
  USING (is_active = true);

-- ============================================
-- POLÍTICAS PARA product_images
-- ============================================

-- El owner puede gestionar imágenes de productos de su negocio
CREATE POLICY "owner_can_manage_product_images"
  ON product_images FOR ALL
  USING (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  )
  WITH CHECK (
    business_id IN (
      SELECT id FROM businesses WHERE owner_id = auth.uid()
    )
  );

-- El público puede ver imágenes
CREATE POLICY "public_can_view_product_images"
  ON product_images FOR SELECT
  USING (true);

-- ============================================
-- POLÍTICAS DE STORAGE
-- ============================================

-- Para el bucket 'business-assets'
-- El público puede leer (logos y covers son públicos)
CREATE POLICY "public_can_read_business_assets"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'business-assets');

-- Solo el owner puede subir/modificar en su carpeta
CREATE POLICY "owner_can_upload_business_assets"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'business-assets'
    AND (storage.foldername(name))[1] = (
      SELECT id::text FROM businesses WHERE owner_id = auth.uid()
    )
  );

-- Solo el owner puede eliminar sus archivos
CREATE POLICY "owner_can_delete_business_assets"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'business-assets'
    AND (storage.foldername(name))[1] = (
      SELECT id::text FROM businesses WHERE owner_id = auth.uid()
    )
  );

-- Para el bucket 'product-images'
-- El público puede leer
CREATE POLICY "public_can_read_product_images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

-- Solo el owner puede subir imágenes de productos en su carpeta
CREATE POLICY "owner_can_upload_product_images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images'
    AND (storage.foldername(name))[1] = (
      SELECT id::text FROM businesses WHERE owner_id = auth.uid()
    )
  );

-- Solo el owner puede eliminar sus imágenes de productos
CREATE POLICY "owner_can_delete_product_images"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images'
    AND (storage.foldername(name))[1] = (
      SELECT id::text FROM businesses WHERE owner_id = auth.uid()
    )
  );

-- ============================================
-- FUNCIONES HELPER PARA AUDITORÍA
-- ============================================

-- Función para auditar cambios en el negocio (opcional)
CREATE OR REPLACE FUNCTION audit_business_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Aquí podrías insertar en una tabla de auditoría si la necesitas
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para actualizar updated_at automáticamente
CREATE TRIGGER update_business_timestamp
  BEFORE UPDATE ON businesses
  FOR EACH ROW
  EXECUTE FUNCTION audit_business_change();

CREATE TRIGGER update_catalog_timestamp
  BEFORE UPDATE ON catalogs
  FOR EACH ROW
  EXECUTE FUNCTION audit_business_change();

CREATE TRIGGER update_product_timestamp
  BEFORE UPDATE ON products
  FOR EACH ROW
  EXECUTE FUNCTION audit_business_change();

-- ============================================
-- ÍNDICES PARA PERFORMANCE Y SEGURIDAD
-- ============================================

-- Lookup por slug (único para URL pública)
CREATE UNIQUE INDEX IF NOT EXISTS idx_businesses_slug ON businesses(slug);

-- Lookup por owner
CREATE INDEX IF NOT EXISTS idx_businesses_owner ON businesses(owner_id);

-- Productos activos por catálogo
CREATE INDEX IF NOT EXISTS idx_products_catalog_active 
  ON products(catalog_id, is_active, sort_order);

-- Productos por categoría
CREATE INDEX IF NOT EXISTS idx_products_category 
  ON products(category_id, is_active);

-- Productos por negocio (para dashboard del owner)
CREATE INDEX IF NOT EXISTS idx_products_business 
  ON products(business_id, created_at DESC);

-- Categorías por catálogo ordenadas
CREATE INDEX IF NOT EXISTS idx_categories_catalog 
  ON categories(catalog_id, sort_order);

-- ============================================
-- NOTAS IMPORTANTES PARA EL DESARROLLADOR
-- ============================================

-- 1. El RLS de categorías público usa 'using (true)' porque el frontend
--    filtra por negocio activo al hacer las queries.
--    Asegúrate de que las queries del catálogo público:
--    - Filtre businesses por is_active = true
--    - Filtre products por is_active = true
--    - Use los business_id del negocio activo

-- 2. Las políticas de storage validan que el foldername coincida con el
--    business_id del owner. Esto previene que un owner suba archivos
--    a carpetas de otros negocios.

-- 3. Para agregar membresías de negocio (múltiples usuarios por negocio),
--    necesitarás crear una tabla 'business_members' con roles.

-- 4. Para agregar analytics, crea una tabla 'product_views' con business_id
--    y RLS la protegerá automáticamente.
