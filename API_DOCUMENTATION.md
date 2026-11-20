# SMART LOST & FOUND PLATFORM - REST API DOCUMENTATION

Base URL: `http://127.0.0.1:8000/api`  
Authentication: HTTP Bearer Header with JSON Web Token (`Authorization: Bearer <access_token>`)

---

## 1. Authentication & User Endpoints (`/api/auth/`)

### Register New User
- **Method:** `POST`
- **Endpoint:** `/api/auth/register/`
- **Auth Required:** No
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "username": "johndoe",
    "password": "Password123!",
    "password2": "Password123!",
    "first_name": "John",
    "last_name": "Doe",
    "phone": "+919876543210",
    "city": "Bangalore"
  }
  ```
- **Response (201 Created):**
  ```json
  {
    "user": { "id": "uuid", "email": "user@example.com", "role": "user" },
    "tokens": { "access": "jwt_access_string", "refresh": "jwt_refresh_string" }
  }
  ```

### Log In
- **Method:** `POST`
- **Endpoint:** `/api/auth/login/`
- **Auth Required:** No
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "Password123!"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "user": { "id": "uuid", "email": "user@example.com", "role": "user" },
    "tokens": { "access": "jwt_access_string", "refresh": "jwt_refresh_string" }
  }
  ```

### Token Refresh
- **Method:** `POST`
- **Endpoint:** `/api/auth/token/refresh/`
- **Request Body:** `{ "refresh": "jwt_refresh_string" }`
- **Response (200 OK):** `{ "access": "new_jwt_access_string" }`

### User Profile
- **Method:** `GET` / `PATCH`
- **Endpoint:** `/api/auth/profile/`
- **Auth Required:** Yes
- **Supports:** Multipart upload for `profile_picture`, bio, phone, city, notification preferences.

---

## 2. Lost Items Endpoints (`/api/lost-items/`)

### List Lost Items
- **Method:** `GET`
- **Endpoint:** `/api/lost-items/`
- **Query Parameters:** `search`, `category`, `city`, `color`, `date_from`, `date_to`, `my_items=true`
- **Response (200 OK):** Paginated array of lost item summary records.

### Create Lost Item Report
- **Method:** `POST`
- **Endpoint:** `/api/lost-items/`
- **Auth Required:** Yes
- **Content-Type:** `multipart/form-data`
- **Fields:**
  - `title` (string)
  - `category` (choice)
  - `description` (text)
  - `color` (choice)
  - `date_lost` (YYYY-MM-DD)
  - `location_name` (string)
  - `city` (string)
  - `area` (string, optional)
  - `latitude` (float, optional)
  - `longitude` (float, optional)
  - `contact_preference` (`platform`, `email`, `phone`, `both`)
  - `uploaded_images` (files, up to 5)

### Retrieve / Update / Delete
- `GET /api/lost-items/{id}/`
- `PATCH /api/lost-items/{id}/` (Owner only)
- `DELETE /api/lost-items/{id}/` (Owner only, marks as withdrawn)

---

## 3. Found Items Endpoints (`/api/found-items/`)

- `GET /api/found-items/` - Search and filter reported found items.
- `POST /api/found-items/` - Report found article with photos, location, and date.
- `GET /api/found-items/{id}/` - Detailed view of found item.
- `PATCH /api/found-items/{id}/` - Update details.
- `DELETE /api/found-items/{id}/` - Withdraw report.

---

## 4. Geospatial Proximity Discovery (`/api/items/nearby/`)

- **Method:** `GET`
- **Endpoint:** `/api/items/nearby/`
- **Auth Required:** No
- **Query Parameters:**
  - `lat` (float, latitude)
  - `lon` (float, longitude)
  - `radius` (float, kilometers, max 50)
  - `type` (`lost`, `found`, `all`)
- **Algorithm:** Mathematical Great-Circle Haversine Formula.
- **Response (200 OK):**
  ```json
  {
    "count": 4,
    "radius_km": 25.0,
    "results": [
      {
        "id": "uuid",
        "title": "Red Bag",
        "city": "Bangalore",
        "distance_km": 2.34,
        "item_type": "lost"
      }
    ]
  }
  ```

---

## 5. AI Vision Similarity Engine (`/api/matches/`)

### Trigger Neural Embedding Matching
- **Method:** `POST`
- **Endpoint:** `/api/matches/generate/`
- **Auth Required:** Yes
- **Request Body (Optional specific item scan):**
  ```json
  {
    "item_id": "uuid",
    "item_type": "lost"
  }
  ```
- **Response (200 OK):**
  ```json
  {
    "message": "2 new match(es) found.",
    "matches_created": 2
  }
  ```

### List Matches
- **Method:** `GET`
- **Endpoint:** `/api/matches/`
- **Auth Required:** Yes (Returns matches where user owns either lost or found item)

### Match Detail & Response
- `GET /api/matches/{id}/`
- `POST /api/matches/{id}/respond/`
  - Body: `{ "action": "accept" | "reject" }`

---

## 6. Notifications (`/api/notifications/`)

- `GET /api/notifications/` - List user notifications in descending order.
- `GET /api/notifications/unread-count/` - Fast unread counter.
- `PATCH /api/notifications/{id}/read/` - Mark single notification as read.
- `PATCH /api/notifications/mark-all-read/` - Mark all notifications as read.

---

## 7. Ownership Claims (`/api/claims/`)

### Submit Ownership Claim
- **Method:** `POST`
- **Endpoint:** `/api/claims/`
- **Auth Required:** Yes
- **Content-Type:** `multipart/form-data`
- **Fields:**
  - `found_item` (UUID of found item)
  - `lost_item` (UUID of lost item, optional)
  - `match` (UUID of match record, optional)
  - `description_proof` (Confidential proof of ownership)
  - `additional_info` (text, optional)
  - `proof_image` (Receipt / pre-loss photo, optional)

---

## 8. Admin Control Center (`/api/claims/admin/`)

- `GET /api/claims/admin/statistics/` - Aggregated platform counters.
- `GET /api/claims/admin/users/` - User directory with report counts.
- `PATCH /api/claims/admin/users/{user_id}/` - Promote / revoke admin role.
- `PATCH /api/claims/{claim_id}/status/` - Approve, reject, or dispute claim (`approved`, `rejected`, `under_review`).
- `GET /api/claims/admin/matches/` - Global match audit stream.
