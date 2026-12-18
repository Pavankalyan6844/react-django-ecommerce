from django.contrib import admin
from .models import Product, Order, OrderItems,UserProfile

admin.site.register(UserProfile)


class OrderItemInline(admin.TabularInline):
    model = OrderItems
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
      list_display = ('order_number', 'customer_name', 'total_amount', 'payment_method', 'status', 'created_at')
inlines = [OrderItemInline]


admin.site.register(Product)