import requests
import sys
import io
from datetime import datetime

class TrendsMyShopAPITester:
    def __init__(self, base_url="https://personalized-trends.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.session = requests.Session()

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, use_admin=False):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if headers:
            test_headers.update(headers)
            
        if use_admin and self.admin_token:
            test_headers['Authorization'] = f'Bearer {self.admin_token}'
        elif self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = self.session.get(url, headers=test_headers)
            elif method == 'POST':
                response = self.session.post(url, json=data, headers=test_headers)
            elif method == 'PUT':
                response = self.session.put(url, json=data, headers=test_headers)
            elif method == 'DELETE':
                response = self.session.delete(url, headers=test_headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.content else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_admin_login(self):
        """Test admin login"""
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": "admin@trendsmyshop.com", "password": "Admin@123"}
        )
        if success and 'id' in response:
            # Note: Backend uses httpOnly cookies, so we won't get a token in response
            # But we can check if login was successful
            return True
        return False

    def test_user_registration(self):
        """Test user registration"""
        test_email = f"test_{datetime.now().strftime('%H%M%S')}@test.com"
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data={"name": "Test User", "email": test_email, "password": "test123"}
        )
        return success, response

    def test_user_login(self, email, password):
        """Test user login"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={"email": email, "password": password}
        )
        return success, response

    def test_get_products(self):
        """Test get all products"""
        return self.run_test("Get Products", "GET", "products", 200)

    def test_get_product_by_id(self, product_id="prod-001"):
        """Test get product by ID"""
        return self.run_test(f"Get Product {product_id}", "GET", f"products/{product_id}", 200)

    def test_get_categories(self):
        """Test get categories"""
        return self.run_test("Get Categories", "GET", "categories", 200)

    def test_search_products(self):
        """Test product search"""
        return self.run_test("Search Products", "GET", "products?search=smart", 200)

    def test_filter_products_by_category(self):
        """Test filter products by category"""
        return self.run_test("Filter by Category", "GET", "products?category=Wearables", 200)

    def test_get_featured_products(self):
        """Test get featured products"""
        return self.run_test("Get Featured Products", "GET", "products?featured=true", 200)

    def test_auth_me_with_login(self):
        """Test /auth/me with authentication"""
        return self.run_test("Auth Me (Authenticated)", "GET", "auth/me", 200)

    def test_create_order_with_auth(self):
        """Test creating order with authentication"""
        return self.run_test(
            "Create Order (Authenticated)",
            "POST",
            "orders",
            200,
            data={
                "items": [{"product_id": "prod-001", "quantity": 1}],
                "shipping_address": {
                    "name": "Test User",
                    "phone": "1234567890",
                    "address": "Test Address",
                    "city": "Test City",
                    "state": "Test State",
                    "pincode": "123456"
                }
            }
        )

    def test_get_user_orders(self):
        """Test getting user orders"""
        return self.run_test("Get User Orders", "GET", "orders", 200)

    def test_logout(self):
        """Test user logout"""
        return self.run_test("User Logout", "POST", "auth/logout", 200)

    def test_admin_stats_without_auth(self):
        """Test admin stats without authentication"""
        return self.run_test("Admin Stats (No Auth)", "GET", "admin/stats", 401)

    def test_create_product_without_auth(self):
        """Test creating product without authentication"""
        return self.run_test(
            "Create Product (No Auth)",
            "POST",
            "products",
            401,
            data={
                "name": "Test Product",
                "description": "Test Description",
                "price": 1000,
                "category": "Test",
                "image_url": "https://example.com/image.jpg"
            }
        )

    def test_upload_image_without_auth(self):
        """Test image upload without authentication"""
        url = f"{self.base_url}/api/upload/image"
        
        # Create a simple test image (1x1 pixel PNG)
        test_image_data = b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\tpHYs\x00\x00\x0b\x13\x00\x00\x0b\x13\x01\x00\x9a\x9c\x18\x00\x00\x00\x0cIDATx\x9cc```\x00\x00\x00\x04\x00\x01\xdd\x8d\xb4\x1c\x00\x00\x00\x00IEND\xaeB`\x82'
        
        files = {'file': ('test.png', io.BytesIO(test_image_data), 'image/png')}
        
        self.tests_run += 1
        print(f"\n🔍 Testing Image Upload (No Auth)...")
        print(f"   URL: {url}")
        
        try:
            response = self.session.post(url, files=files)
            success = response.status_code == 401
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                return True, {}
            else:
                print(f"❌ Failed - Expected 401, got {response.status_code}")
                return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_upload_image_with_admin_auth(self):
        """Test image upload with admin authentication"""
        url = f"{self.base_url}/api/upload/image"
        
        # Create a simple test image (1x1 pixel PNG)
        test_image_data = b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\tpHYs\x00\x00\x0b\x13\x00\x00\x0b\x13\x01\x00\x9a\x9c\x18\x00\x00\x00\x0cIDATx\x9cc```\x00\x00\x00\x04\x00\x01\xdd\x8d\xb4\x1c\x00\x00\x00\x00IEND\xaeB`\x82'
        
        files = {'file': ('test.png', io.BytesIO(test_image_data), 'image/png')}
        
        self.tests_run += 1
        print(f"\n🔍 Testing Image Upload (Admin Auth)...")
        print(f"   URL: {url}")
        
        try:
            # First login as admin to get session cookies
            login_response = self.session.post(
                f"{self.base_url}/api/auth/login",
                json={"email": "admin@trendsmyshop.com", "password": "Admin@123"}
            )
            
            if login_response.status_code != 200:
                print(f"❌ Failed - Admin login failed: {login_response.status_code}")
                return False, {}
            
            # Now try to upload image with session cookies
            response = self.session.post(url, files=files)
            success = response.status_code == 200
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    result = response.json()
                    print(f"   Image URL: {result.get('image_url', 'N/A')}")
                    return True, result
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected 200, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text[:200]}")
                return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_serve_uploaded_file(self, file_path):
        """Test serving uploaded file"""
        if not file_path:
            print("❌ Skipping file serve test - no file path provided")
            return False, {}
            
        url = f"{self.base_url}/api/files/{file_path}"
        
        self.tests_run += 1
        print(f"\n🔍 Testing File Serve...")
        print(f"   URL: {url}")
        
        try:
            response = self.session.get(url)
            success = response.status_code == 200
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                print(f"   Content-Type: {response.headers.get('Content-Type', 'N/A')}")
                print(f"   Content-Length: {len(response.content)} bytes")
                return True, {}
            else:
                print(f"❌ Failed - Expected 200, got {response.status_code}")
                return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_upload_invalid_file_type(self):
        """Test uploading invalid file type"""
        url = f"{self.base_url}/api/upload/image"
        
        # Create a text file instead of image
        test_file_data = b'This is not an image file'
        files = {'file': ('test.txt', io.BytesIO(test_file_data), 'text/plain')}
        
        self.tests_run += 1
        print(f"\n🔍 Testing Invalid File Type Upload...")
        print(f"   URL: {url}")
        
        try:
            # Login as admin first
            login_response = self.session.post(
                f"{self.base_url}/api/auth/login",
                json={"email": "admin@trendsmyshop.com", "password": "Admin@123"}
            )
            
            if login_response.status_code != 200:
                print(f"❌ Failed - Admin login failed: {login_response.status_code}")
                return False, {}
            
            response = self.session.post(url, files=files)
            success = response.status_code == 400
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                return True, {}
            else:
                print(f"❌ Failed - Expected 400, got {response.status_code}")
                return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_create_product_with_uploaded_image(self, image_url):
        """Test creating product with uploaded image"""
        if not image_url:
            print("❌ Skipping product creation test - no image URL provided")
            return False, {}
            
        return self.run_test(
            "Create Product with Uploaded Image",
            "POST",
            "products",
            200,
            data={
                "name": "Test Product with Uploaded Image",
                "description": "Test product created with uploaded image",
                "price": 1500,
                "category": "Test",
                "image_url": image_url,
                "stock": 10,
                "featured": False
            }
        )

def main():
    print("🚀 Starting TrendsMyShop API Tests")
    print("=" * 50)
    
    tester = TrendsMyShopAPITester()
    
    # Test basic endpoints
    print("\n📋 Testing Basic Endpoints...")
    tester.test_root_endpoint()
    tester.test_get_products()
    tester.test_get_product_by_id()
    tester.test_get_categories()
    tester.test_search_products()
    tester.test_filter_products_by_category()
    tester.test_get_featured_products()
    
    # Test authentication endpoints
    print("\n🔐 Testing Authentication...")
    tester.test_admin_login()
    
    # Test user registration and login
    reg_success, reg_response = tester.test_user_registration()
    if reg_success:
        test_email = reg_response.get('email')
        if test_email:
            tester.test_user_login(test_email, "test123")
            
            # Test authenticated endpoints
            print("\n🔓 Testing Authenticated Endpoints...")
            tester.test_auth_me_with_login()
            tester.test_create_order_with_auth()
            tester.test_get_user_orders()
            tester.test_logout()
    
    # Test unauthorized access (after logout)
    print("\n🚫 Testing Unauthorized Access (After Logout)...")
    tester.test_admin_stats_without_auth()
    tester.test_create_product_without_auth()
    
    # Test image upload functionality
    print("\n📸 Testing Image Upload Functionality...")
    tester.test_upload_image_without_auth()
    
    # Test image upload with admin auth
    upload_success, upload_response = tester.test_upload_image_with_admin_auth()
    uploaded_image_url = None
    uploaded_file_path = None
    
    if upload_success and upload_response:
        uploaded_image_url = upload_response.get('image_url')
        uploaded_file_path = upload_response.get('storage_path')
        
        # Test serving the uploaded file
        if uploaded_file_path:
            tester.test_serve_uploaded_file(uploaded_file_path)
        
        # Test creating product with uploaded image
        if uploaded_image_url:
            tester.test_create_product_with_uploaded_image(uploaded_image_url)
    
    # Test invalid file type upload
    tester.test_upload_invalid_file_type()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} passed")
    success_rate = (tester.tests_passed / tester.tests_run) * 100 if tester.tests_run > 0 else 0
    print(f"📈 Success Rate: {success_rate:.1f}%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())