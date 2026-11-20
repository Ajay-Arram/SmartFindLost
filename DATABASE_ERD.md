# DATABASE ENTITY-RELATIONSHIP SCHEMA

The Smart Lost & Found Platform uses a normalized MySQL relational database schema.

```mermaid
erDiagram
    User ||--o{ LostItem : reports
    User ||--o{ FoundItem : reports
    User ||--o{ Notification : receives
    User ||--o{ ClaimRequest : submits
    User ||--o{ AdminAction : executes
    
    LostItem ||--o{ ItemImage : contains
    FoundItem ||--o{ ItemImage : contains
    
    LostItem ||--o{ MatchRecord : "candidate A"
    FoundItem ||--o{ MatchRecord : "candidate B"
    
    FoundItem ||--o{ ClaimRequest : "subject of claim"
    LostItem ||--o{ ClaimRequest : "referenced in claim"
    MatchRecord ||--o{ ClaimRequest : "derived from"

    User {
        uuid id PK
        string email UK
        string username UK
        string password
        string role "user | admin"
        string first_name
        string last_name
        string phone
        string city
        string profile_picture
        text bio
        boolean email_notifications
        datetime created_at
    }

    LostItem {
        uuid id PK
        uuid user_id FK
        string title
        string category
        text description
        string color
        date date_lost
        string location_name
        string city
        string area
        float latitude
        float longitude
        string contact_preference
        string status "active | matched | resolved | withdrawn"
        datetime created_at
    }

    FoundItem {
        uuid id PK
        uuid user_id FK
        string title
        string category
        text description
        string color
        date date_found
        string location_name
        string city
        string area
        float latitude
        float longitude
        string contact_preference
        string status "active | matched | resolved | withdrawn"
        datetime created_at
    }

    ItemImage {
        uuid id PK
        uuid lost_item_id FK "nullable"
        uuid found_item_id FK "nullable"
        string image
        boolean is_primary
        blob embedding "512-dim CLIP float vector"
        datetime created_at
    }

    MatchRecord {
        uuid id PK
        uuid lost_item_id FK
        uuid found_item_id FK
        float overall_score
        float image_score
        float category_score
        float color_score
        float description_score
        float location_score
        string status "pending | accepted | rejected | resolved"
        uuid responded_by FK "nullable"
        datetime responded_at
        datetime created_at
    }

    ClaimRequest {
        uuid id PK
        uuid claimant_id FK
        uuid found_item_id FK
        uuid lost_item_id FK "nullable"
        uuid match_id FK "nullable"
        text description_proof "Confidential"
        text additional_info
        string proof_image "Invoice/Receipt photo"
        string status "pending | under_review | approved | rejected | disputed"
        text admin_notes
        uuid reviewed_by FK "nullable"
        datetime reviewed_at
        datetime created_at
    }

    Notification {
        uuid id PK
        uuid user_id FK
        string type "match_found | claim_approved | claim_rejected"
        string title
        text message
        string link
        boolean is_read
        boolean email_sent
        datetime created_at
    }

    AdminAction {
        uuid id PK
        uuid admin_id FK
        string action_type
        text description
        uuid target_user_id FK "nullable"
        uuid claim_id FK "nullable"
        datetime created_at
    }
```
