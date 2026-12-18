from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Product, Order, OrderItems, UserProfile


@api_view(['POST'])
def register_user(request):
    data = request.data
    username = data.get('username', '').strip()
    password = data.get('password', '')
    full_name = data.get('full_name', '').strip()
    phone = data.get('phone', '').strip()
    address = data.get('address', '').strip()

    if not username or not password:
        return Response({"error": "Username and password are required"}, status=400)

    if User.objects.filter(username=username).exists():
        return Response({"error": "Username already taken"}, status=400)

    # Create user with hashed password + profile details
    user = User.objects.create_user(username=username, password=password)
    profile = UserProfile.objects.create(
        user=user,
        full_name=full_name,
        phone=phone,
        address=address,
    )

    return Response({
        "message": "Registration successful",
        "user": {
            "id": user.id,
            "username": user.username,
            "full_name": profile.full_name,
            "phone": profile.phone,
            "address": profile.address,
        }
    })


@api_view(['POST'])
def login_user(request):
    data = request.data
    username = data.get('username', '').strip()
    password = data.get('password', '')

    user = authenticate(username=username, password=password)
    if user is None:
        return Response({"error": "Invalid username or password"}, status=401)

    profile = getattr(user, 'profile', None)
    return Response({
        "message": "Login successful",
        "user": {
            "id": user.id,
            "username": user.username,
            "full_name": profile.full_name if profile else user.username,
            "phone": profile.phone if profile else '',
            "address": profile.address if profile else '',
        }
    })


@api_view(['GET'])
def list_products(request):
    products = Product.objects.all().values('id', 'name', 'price', 'image')
    return Response(list(products))


@api_view(['POST'])
def place_order(request):
    data = request.data
    payment_method = data.get('payment_method', 'UPI_QR')
    cart_items = data.get('items', [])
    user_id = data.get('user_id')

    order_status = 'CONFIRMED_COD' if payment_method == 'COD' else 'COMPLETED'

    order = Order.objects.create(
        user_id=user_id if user_id else None,
        customer_name=data.get('customer_name'),
        phone=data.get('phone'),
        address=data.get('address'),
        total_amount=data.get('total_amount'),
        payment_method=payment_method,
        utr_number=data.get('utr_number', ''),
        status=order_status,
    )

    saved_items = []
    for item in cart_items:
        order_item = OrderItems.objects.create(
            order=order,
            product_id=item.get('id'),
            product_name=item.get('name'),
            product_image=item.get('image', ''),   # Save image link with the order item
            price=item.get('price'),
            quantity=item.get('qty', 1),
        )
        saved_items.append({
            "name": order_item.product_name,
            "image": order_item.product_image,
            "price": str(order_item.price),
            "quantity": order_item.quantity,
        })

    return Response({
        "message": "Order placed successfully!",
        "order_id": order.order_number,
        "status": order.status,
        "payment_method": order.payment_method,
        "total_amount": str(order.total_amount),
        "items": saved_items,
    })


@api_view(['GET'])
def list_orders(request):
    user_id = request.GET.get('user_id')
    orders = Order.objects.prefetch_related('items').all().order_by('-created_at')
    if user_id:
        orders = orders.filter(user_id=user_id)

    result = []
    for order in orders:
        result.append({
            "id": order.id,
            "order_number": order.order_number,
            "customer_name": order.customer_name,
            "phone": order.phone,
            "address": order.address,
            "total_amount": str(order.total_amount),
            "payment_method": order.payment_method,
            "utr_number": order.utr_number,
            "status": order.status,
            "created_at": order.created_at.strftime("%d %b %Y, %I:%M %p"),
            "items": [
                {
                    "name": item.product_name,
                    "image": item.product_image,
                    "price": str(item.price),
                    "quantity": item.quantity,
                }
                for item in order.items.all()
            ]
        })
    return Response(result)