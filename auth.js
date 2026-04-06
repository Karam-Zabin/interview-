// auth.js - الحل الكامل
const API_BASE = window.location.hostname === 'localhost'
    ? 'http://localhost:5000/api'
    : '/api';

document.addEventListener('DOMContentLoaded', function() {
    console.log('🔥 Auth System Connected!');
    
    // Tab Switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            this.classList.add('active');
            document.getElementById(this.dataset.form + 'Form').classList.add('active');
        });
    });

    // Forms
    document.getElementById('signInForm').addEventListener('submit', handleSignIn);
    document.getElementById('signUpForm').addEventListener('submit', handleSignUp);

    // Input animations
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('focus', function() {
            this.closest('.input-group').classList.add('focused');
        });
        input.addEventListener('blur', function() {
            if (!this.value) this.closest('.input-group').classList.remove('focused');
        });
    });

    // ❌ شيل هذا الجزء اللي بيسبب المشكلة
    // checkAuthStatus(); 
});

// 🔥 تسجيل حساب
async function handleSignUp(e) {
    e.preventDefault();
    
    const formData = {
        name: document.getElementById('nameUp').value.trim(),
        email: document.getElementById('emailUp').value.trim(),
        password: document.getElementById('passwordUp').value
    };

    if (!validateSignUp(formData)) return;

    const btn = e.target.querySelector('.submit-btn');
    showLoading(btn);

    try {
        const response = await fetch(`${API_BASE}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const data = await response.json();
        
        if (data.success) {
            showNotification('✅ تم إنشاء الحساب! سجّل دخولك الآن', 'success');
            document.querySelector('[data-form="signIn"]').click();
            // امسح localStorage عشان يعمل تسجيل دخول جديد
            localStorage.clear();
        } else {
            showNotification(data.error || 'فشل التسجيل', 'error');
        }
    } catch (error) {
        showNotification('❌ مشكلة في الاتصال', 'error');
        console.error('Register error:', error);
    } finally {
        hideLoading(btn);
        e.target.reset();
    }
}

// 🔥 تسجيل دخول
async function handleSignIn(e) {
    e.preventDefault();
    
    const formData = {
        email: document.getElementById('emailIn').value.trim(),
        password: document.getElementById('passwordIn').value
    };

    const btn = e.target.querySelector('.submit-btn');
    showLoading(btn);

    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        const data = await response.json();
        
        if (data.success) {
            // حفظ البيانات
            localStorage.setItem('token', data.token);
            localStorage.setItem('sessionId', data.sessionId);
            localStorage.setItem('user', JSON.stringify(data.user));
            
            showNotification(`🎉 مرحباً ${data.user.name}! جاهز للمقابلة`, 'success');
            
            // تأخير 1 ثانية عشان يشوف الرسالة
            setTimeout(() => {
                window.location.href = 'interview.html';
            }, 1000);
            
        } else {
            showNotification(data.error || 'فشل تسجيل الدخول', 'error');
        }
    } catch (error) {
        showNotification('❌ مشكلة في الاتصال', 'error');
        console.error('Login error:', error);
    } finally {
        hideLoading(btn);
    }
}

// التحقق من صحة البيانات
function validateSignUp(data) {
    if (!data.name || !data.email || !data.password) {
        showNotification('املأ كل الحقول', 'error');
        return false;
    }
    if (data.password.length < 6) {
        showNotification('كلمة السر 6 أحرف على الأقل', 'error');
        return false;
    }
    if (document.getElementById('passwordUp').value !== document.getElementById('confirmUp').value) {
        showNotification('كلمتي السر غير متطابقتين', 'error');
        return false;
    }
    if (!document.getElementById('terms').checked) {
        showNotification('وافق على الشروط', 'error');
        return false;
    }
    return true;
}

// ✅ شيل هذه الدالة تماماً لأنها السبب في المشكلة
/*
function checkAuthStatus() {
    const token = localStorage.getItem('token');
    if (token) {
        showNotification('Already logged in! Redirecting...', 'info');
        setTimeout(() => window.location.href = 'interview.html', 1500);
    }
}
*/

function showLoading(btn) {
    btn.disabled = true;
    btn.classList.add('loading');
}

function hideLoading(btn) {
    btn.disabled = false;
    btn.classList.remove('loading');
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle'}"></i>
        ${message}
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.classList.add('show'), 100);
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// دالة خروج
function logout() {
    localStorage.clear();
    window.location.href = 'auth.html';
}