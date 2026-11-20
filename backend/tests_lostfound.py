import os
import django
from datetime import date
from io import BytesIO
from PIL import Image

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from django.core.files.uploadedfile import SimpleUploadedFile
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from items.models import LostItem, FoundItem, ItemImage
from matching.models import MatchRecord
from claims.models import ClaimRequest
from notifications.models import Notification

User = get_user_model()


def create_dummy_image(name='test.jpg', color='blue'):
    file = BytesIO()
    image = Image.new('RGB', (100, 100), color=color)
    image.save(file, 'JPEG')
    file.seek(0)
    return SimpleUploadedFile(name, file.read(), content_type='image/jpeg')


def run_full_integration_test():
    print("==================================================")
    print("RUNNING SMART LOST & FOUND INTEGRATION TEST SUITE")
    print("==================================================")

    client = APIClient()

    # 1. Register User 1 (Lost item reporter)
    user1_email = 'user1@test.com'
    User.objects.filter(email=user1_email).delete()
    reg_res = client.post('/api/auth/register/', {
        'email': user1_email,
        'username': 'user1',
        'password': 'TestPassword123!',
        'password2': 'TestPassword123!',
        'first_name': 'Alice',
        'last_name': 'Smith',
        'city': 'Bangalore',
    })
    assert reg_res.status_code == 201, f"Registration failed: {reg_res.data}"
    user1_token = reg_res.data['tokens']['access']
    print("[PASS] User 1 Registered successfully with JWT tokens.")

    # 2. Register User 2 (Found item reporter)
    user2_email = 'user2@test.com'
    User.objects.filter(email=user2_email).delete()
    reg2_res = client.post('/api/auth/register/', {
        'email': user2_email,
        'username': 'user2',
        'password': 'TestPassword123!',
        'password2': 'TestPassword123!',
        'first_name': 'Bob',
        'last_name': 'Jones',
        'city': 'Bangalore',
    })
    assert reg2_res.status_code == 201, f"Registration 2 failed: {reg2_res.data}"
    user2_token = reg2_res.data['tokens']['access']
    print("[PASS] User 2 Registered successfully with JWT tokens.")

    # 3. User 1 reports a lost blue backpack
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {user1_token}')
    lost_img = create_dummy_image('backpack_lost.jpg', color='blue')
    lost_res = client.post('/api/lost-items/', {
        'title': 'Blue Dell Laptop Backpack',
        'category': 'bags',
        'color': 'blue',
        'description': 'Navy blue backpack with yellow zipper tag lost near cafe.',
        'date_lost': str(date.today()),
        'location_name': 'Central Library Cafe',
        'city': 'Bangalore',
        'area': 'Koramangala',
        'latitude': 12.9352,
        'longitude': 77.6245,
        'contact_preference': 'platform',
        'uploaded_images': [lost_img],
    }, format='multipart')
    assert lost_res.status_code == 201, f"Lost report failed: {lost_res.data}"
    lost_id = lost_res.data['id']
    print(f"[PASS] User 1 reported Lost Item ID: {lost_id}")

    # 4. User 2 reports a found blue backpack nearby
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {user2_token}')
    found_img = create_dummy_image('backpack_found.jpg', color='blue')
    found_res = client.post('/api/found-items/', {
        'title': 'Blue Backpack with charger',
        'category': 'bags',
        'color': 'blue',
        'description': 'Blue backpack found on bench outside coffee counter.',
        'date_found': str(date.today()),
        'location_name': 'Library bench outside',
        'city': 'Bangalore',
        'area': 'Koramangala',
        'latitude': 12.9355,
        'longitude': 77.6248,
        'contact_preference': 'platform',
        'uploaded_images': [found_img],
    }, format='multipart')
    assert found_res.status_code == 201, f"Found report failed: {found_res.data}"
    found_id = found_res.data['id']
    print(f"[PASS] User 2 reported Found Item ID: {found_id}")

    # 5. Test Haversine Nearby Endpoint
    client.credentials()  # Anonymous discovery
    nearby_res = client.get('/api/items/nearby/', {'lat': 12.9350, 'lon': 77.6240, 'radius': 5})
    assert nearby_res.status_code == 200, f"Nearby failed: {nearby_res.data}"
    assert len(nearby_res.data['results']) >= 2, "Expected items within 5km"
    print(f"[PASS] Nearby Haversine endpoint returned {len(nearby_res.data['results'])} items within 5km radius.")

    # 6. Test AI Matching Engine
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {user1_token}')
    match_gen_res = client.post('/api/matches/generate/', {'item_id': lost_id, 'item_type': 'lost'})
    assert match_gen_res.status_code == 200, f"Match generation failed: {match_gen_res.data}"
    print(f"[PASS] AI Matching Engine executed: {match_gen_res.data}")

    matches = MatchRecord.objects.filter(lost_item_id=lost_id, found_item_id=found_id)
    assert matches.exists(), "Expected match record to be created between lost and found items"
    match = matches.first()
    print(f"[PASS] Match record generated with Overall Score: {match.overall_score:.1%}, Image Score: {match.image_score:.1%}, Category: {match.category_score:.1%}")

    # 7. Test In-App Notification Delivery
    user1_notifs = Notification.objects.filter(user__email=user1_email)
    assert user1_notifs.exists(), "Notification should be delivered to User 1"
    print(f"[PASS] Match notification delivered to User 1: '{user1_notifs.first().title}'")

    # 8. User 1 submits an Ownership Claim
    proof_img = create_dummy_image('receipt.jpg', color='white')
    claim_res = client.post('/api/claims/', {
        'found_item': found_id,
        'lost_item': lost_id,
        'match': str(match.id),
        'description_proof': 'Inside the smaller front pocket there is a blue Kingston 32GB USB drive with my name sticker.',
        'additional_info': 'Lost around 2 PM while having lunch.',
        'proof_image': proof_img,
    }, format='multipart')
    assert claim_res.status_code == 201, f"Claim failed: {claim_res.data}"
    claim_id = claim_res.data['id']
    print(f"[PASS] Ownership Claim submitted ID: {claim_id} with confidential proof.")

    # 9. Admin Login & Claim Approval
    admin_login = client.post('/api/auth/login/', {'email': 'admin@lostfound.com', 'password': 'AdminPassword123!'})
    assert admin_login.status_code == 200, "Admin login failed"
    admin_token = admin_login.data['tokens']['access']

    client.credentials(HTTP_AUTHORIZATION=f'Bearer {admin_token}')
    # Check admin stats
    stats_res = client.get('/api/claims/admin/statistics/')
    assert stats_res.status_code == 200
    print(f"[PASS] Admin statistics verified: Total users={stats_res.data['total_users']}, Pending claims={stats_res.data['pending_claims']}")

    # Approve claim
    approve_res = client.patch(f'/api/claims/{claim_id}/status/', {
        'status': 'approved',
        'admin_notes': 'Verified USB drive description against finder notes.',
    })
    assert approve_res.status_code == 200, f"Approve failed: {approve_res.data}"
    print(f"[PASS] Admin verified and approved ownership claim.")

    # Verify items marked as resolved
    lost_item_refreshed = LostItem.objects.get(id=lost_id)
    found_item_refreshed = FoundItem.objects.get(id=found_id)
    assert lost_item_refreshed.status == 'resolved', "Lost item status should be 'resolved'"
    assert found_item_refreshed.status == 'resolved', "Found item status should be 'resolved'"
    print(f"[PASS] Lost and Found items successfully transitioned to 'resolved' status.")

    print("\n==================================================")
    print("ALL 9 INTEGRATION TEST STAGES COMPLETED WITH SUCCESS!")
    print("==================================================")


if __name__ == '__main__':
    run_full_integration_test()
