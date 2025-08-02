// متغيرات عامة
let cart = [];

// وظائف التنبيهات
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastText = document.getElementById('toast-text');
    
    toastText.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

// وظائف السلة
function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id, name, price, quantity: 1 });
    }
    updateCartDisplay();
    showToast(`تم إضافة ${name} إلى سلة المشتريات.`);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartDisplay();
    showToast('تمت إزالة المنتج من السلة.');
}

function clearCart() {
    cart = [];
    updateCartDisplay();
    showToast('تم إفراغ سلة المشتريات.');
}

// تحديث عرض السلة
function updateCartDisplay() {
    const cartItems = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="cart-empty">سلة المشتريات فارغة.</p>';
        cartCount.textContent = '0';
        return;
    }

    let total = 0;
    let itemCount = 0;
    let cartHTML = '';

    cart.forEach(item => {
        total += item.price * item.quantity;
        itemCount += item.quantity;
        cartHTML += `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px; background-color: #f9fafb; border-radius: 8px; margin-bottom: 10px;">
                <div>
                    <h4 style="font-weight: bold; margin-bottom: 5px;">${item.name}</h4>
                    <p style="color: #6b7280;">الكمية: ${item.quantity} | السعر: ${item.price} د.ج</p>
                </div>
                <div style="text-align: left;">
                    <p style="font-weight: bold; font-size: 18px; color: #0d9488;">${item.price * item.quantity} د.ج</p>
                    <button onclick="removeFromCart(${item.id})" style="background-color: #ef4444; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; margin-top: 5px;">إزالة</button>
                </div>
            </div>
        `;
    });

    cartHTML += `
        <div style="border-top: 2px solid #e5e7eb; padding-top: 20px; margin-top: 20px;">
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 20px; font-weight: bold;">
                <span>الإجمالي:</span>
                <span style="color: #0d9488;">${total} د.ج</span>
            </div>
            <button onclick="showCheckoutModal()" class="checkout-btn">إتمام الشراء</button>
            <button onclick="clearCart()" style="width: 100%; background-color: #ef4444; color: white; border: none; padding: 15px; border-radius: 8px; cursor: pointer; font-size: 16px; margin-top: 15px;">إفراغ السلة</button>
        </div>
    `;

    cartItems.innerHTML = cartHTML;
    cartCount.textContent = itemCount;
}

// وظائف النوافذ المنبثقة
function showCheckoutModal() {
    if (cart.length === 0) {
        showToast('سلة المشتريات فارغة. يرجى إضافة منتجات أولاً.', 'error');
        return;
    }
    document.getElementById('checkout-modal').classList.add('show');
}

function hideCheckoutModal() {
    document.getElementById('checkout-modal').classList.remove('show');
    document.getElementById('checkout-form').reset();
}

// إنشاء رسالة الطلب
function createOrderMessage() {
    let message = '🛒 طلب جديد من متجر VARITEKS-ALG\n';
    message += '================================\n\n';
    
    // معلومات العميل
    message += '👤 معلومات العميل:\n';
    message += `الاسم: ${document.getElementById('fullName').value}\n`;
    message += `الهاتف: ${document.getElementById('phoneNumber').value}\n`;
    message += `الإيميل: ${document.getElementById('email').value || 'غير محدد'}\n`;
    message += `العنوان: ${document.getElementById('address').value}\n`;
    message += `المدينة: ${document.getElementById('city').value}\n`;
    
    const notes = document.getElementById('notes').value;
    if (notes) {
        message += `ملاحظات: ${notes}\n`;
    }
    
    message += '\n📦 تفاصيل الطلب:\n';
    message += '================================\n';
    
    let total = 0;
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        message += `${index + 1}. ${item.name}\n`;
        message += `   الكمية: ${item.quantity}\n`;
        message += `   السعر: ${item.price} د.ج\n`;
        message += `   الإجمالي: ${itemTotal} د.ج\n\n`;
    });
    
    message += '================================\n';
    message += `💰 الإجمالي الكلي: ${total} د.ج\n`;
    message += `📅 تاريخ الطلب: ${new Date().toLocaleString('ar-DZ')}\n`;
    message += `🔢 رقم الطلب: #${Date.now()}\n`;
    message += '================================\n\n';
    message += '⚡ يرجى التواصل مع العميل لتأكيد الطلب';
    
    return message;
}

// معالجة إرسال النموذج
document.addEventListener('DOMContentLoaded', function() {
    document.getElementById('checkout-form').addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const submitBtn = document.getElementById('submit-btn');
        const originalText = submitBtn.textContent;
        
        // تعطيل الزر وإظهار التحميل
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span> جاري الإرسال...';

        try {
            const orderMessage = createOrderMessage();
            
            // إرسال باستخدام Web3Forms
            const response = await fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    access_key: '62575d3f-f6e7-422f-bc64-d22b9f711bc3',
                    subject: 'طلب جديد من متجر VARITEKS-ALG',
                    message: orderMessage,
                    from_name: 'متجر VARITEKS-ALG',
                    to: 'draajiaddi@gmail.com'
                })
            });

            const result = await response.json();

            if (result.success) {
                showToast('✅ تم إرسال طلبك بنجاح! سنتواصل معك قريباً.', 'success');
                
                // إفراغ السلة وإخفاء النافذة
                cart = [];
                updateCartDisplay();
                hideCheckoutModal();
            } else {
                throw new Error(result.message || 'فشل في إرسال الطلب');
            }

        } catch (error) {
            console.error('خطأ في إرسال الطلب:', error);
            
            // كبديل، إنشاء رابط mailto
            const orderMessage = createOrderMessage();
            const mailtoUrl = `mailto:draajiaddi@gmail.com?subject=طلب جديد من متجر VARITEKS-ALG&body=${encodeURIComponent(orderMessage)}`;
            window.open(mailtoUrl, '_blank');
            
            showToast('تم فتح تطبيق البريد الإلكتروني. يرجى إرسال الرسالة.', 'success');
            
            // إفراغ السلة وإخفاء النافذة
            cart = [];
            updateCartDisplay();
            hideCheckoutModal();
        } finally {
            // إعادة تفعيل الزر
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });

    // تحديث العرض عند تحميل الصفحة
    updateCartDisplay();
});
