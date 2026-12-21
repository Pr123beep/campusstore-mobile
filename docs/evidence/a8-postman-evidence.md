# A8 — Postman/newman run against the Data API (guest key)

Ran `newman run campusstore-data-api.postman_collection.json` with the project URL and the **publishable** key passed as variables.
The key and project ref are redacted below. Each request sent only the `apikey` header (plus `Content-Type`/`Prefer` on writes); there was no `Authorization` header and no secret key.

## 1. GET all categories
```http
GET https://<project-ref>.supabase.co/rest/v1/category?select=id,name,image&order=id.asc
apikey: <publishable-key>
```
**Response:** `200 OK`
```json
[{"id": 1, "name": "Stationery", "image": "https://images.unsplash.com/photo-1654931800100-2ecf6eee7c64?w=300&h=300&fit=crop&q=80"}, {"id": 2, "name": "Snacks & Drinks", "image": "https://images.unsplash.com/photo-1621939514649-280e2ee25f60?w=300&h=300&fit=crop&q=80"}, {"id": 3, "name": "Study Gear", "image": "https://images.unsplash.com/photo-1764096534662-a194a348c4a0?w=300&h=300&fit=crop&q=80"}, {"id": 4, "name": "Bottles & Flasks", "image": "https://images.unsplash.com/photo-1625708458528-802ec79b1ed8?w=300&h=300&fit=crop&q=80"}, {"id": 5, "name": "Room Essentials", "image": "https://images.unsplash.com/photo-1632119289059-793dd347950f?w=300&h=300&fit=crop&q=80"}]
```
Assertions: ✅ 200 OK, ✅ 5 campus categories, ✅ Stationery is listed

## 2. GET all products
```http
GET https://<project-ref>.supabase.co/rest/v1/products?select=id,name,quantity,price,category_id&order=id.asc
apikey: <publishable-key>
```
**Response:** `200 OK`
```json
[{"id": 1, "name": "Spiral Notebook", "quantity": "A4 · 172 pages, ruled", "price": 85.0, "category_id": 1}, {"id": 2, "name": "Gel Pens", "quantity": "Pack of 10 · assorted colours", "price": 99.0, "category_id": 1}, {"id": 3, "name": "Neon Highlighters", "quantity": "Set of 5", "price": 120.0, "category_id": 1}, {"id": 4, "name": "Sticky Notes", "quantity": "3 × 3 in · 100 sheets", "price": 45.0, "category_id": 1}, {"id": 5, "name": "Geometry Set", "quantity": "Ruler, set square & protractor", "price": 150.0, "category_id": 1}, {"id": 6, "name": "Colour Pencils", "quantity": "Pack of 12", "price": 60.0, "category_id": 1}, … 17 more rows]
```
Assertions: ✅ 200 OK, ✅ all 23 available products, ✅ every row has a category_id

## 3. GET products in category 4 (Bottles & Flasks)
```http
GET https://<project-ref>.supabase.co/rest/v1/products?select=id,name,price,category_id&category_id=eq.4&order=name.asc
apikey: <publishable-key>
```
**Response:** `200 OK`
```json
[{"id": 18, "name": "Aluminium Sports Bottle", "price": 249.0, "category_id": 4}, {"id": 17, "name": "Insulated Flask", "price": 649.0, "category_id": 4}, {"id": 16, "name": "Steel Water Bottle", "price": 399.0, "category_id": 4}]
```
Assertions: ✅ 200 OK, ✅ 3 products (odd count), ✅ only category 4

## 4. GET products under ₹100, cheapest first
```http
GET https://<project-ref>.supabase.co/rest/v1/products?select=id,name,price&price=lt.100&order=price.asc,name.asc
apikey: <publishable-key>
```
**Response:** `200 OK`
```json
[{"id": 7, "name": "Salted Potato Chips", "price": 20.0}, {"id": 10, "name": "Choco Chip Cookies", "price": 40.0}, {"id": 11, "name": "Iced Cold Coffee", "price": 45.0}, {"id": 4, "name": "Sticky Notes", "price": 45.0}, {"id": 8, "name": "Masala Instant Noodles", "price": 56.0}, {"id": 6, "name": "Colour Pencils", "price": 60.0}, … 4 more rows]
```
Assertions: ✅ 200 OK, ✅ every price < 100, ✅ sorted ascending

## 5. GET product 16 price before the write test
```http
GET https://<project-ref>.supabase.co/rest/v1/products?select=id,name,price&id=eq.16
apikey: <publishable-key>
```
**Response:** `200 OK`
```json
[{"id": 16, "name": "Steel Water Bottle", "price": 399.0}]
```
Assertions: ✅ 200 OK, ✅ price recorded

## 6. PATCH product 16 price as a guest (no-op value) — must be denied
```http
PATCH https://<project-ref>.supabase.co/rest/v1/products?id=eq.16
apikey: <publishable-key>
Content-Type: application/json
Prefer: return=representation

{ "price": 399 }
```
**Response:** `401 Unauthorized`
```json
{"code": "42501", "details": null, "hint": "Grant the required privileges to the current role with: GRANT UPDATE ON public.products TO anon;", "message": "permission denied for table products"}
```
Assertions: ✅ write denied (401/403), ✅ Postgres permission error 42501

## 7. POST a new product as a guest — must be denied
```http
POST https://<project-ref>.supabase.co/rest/v1/products
apikey: <publishable-key>
Content-Type: application/json

{ "name": "Free Pen", "image": "https://example.com/pen.png", "quantity": "1 pen", "price": 0, "category_id": 1 }
```
**Response:** `401 Unauthorized`
```json
{"code": "42501", "details": null, "hint": "Grant the required privileges to the current role with: GRANT INSERT ON public.products TO anon;", "message": "permission denied for table products"}
```
Assertions: ✅ insert denied (401/403)

## 8. GET product 16 again — price unchanged
```http
GET https://<project-ref>.supabase.co/rest/v1/products?select=id,name,price&id=eq.16
apikey: <publishable-key>
```
**Response:** `200 OK`
```json
[{"id": 16, "name": "Steel Water Bottle", "price": 399.0}]
```
Assertions: ✅ 200 OK, ✅ price unchanged

**Totals:** 8 requests, 19 assertions, 0 failed.
