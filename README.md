
# React + Django E-Commerce Payment Workflow

A full-stack e-commerce web application built with **React (Vite)**, **Tailwind CSS**, **Django REST Framework**, and **SQLite**, designed primarily to showcase a realistic checkout and payment workflow from cart to order confirmation.
## Proj Snap
<img width="1348" height="629" alt="image" src="https://github.com/user-attachments/assets/274275e5-c88c-4a86-8791-d3aee820984f" />

## Features

- **User Authentication & Profiles:** Register and log in with securely hashed passwords (Django `User` + `UserProfile`). Includes toast notifications on registration/login and a confirmation prompt on logout.
- **Product Catalog & Cart:** Browse products, add items to cart with instant pop-up notifications, and adjust quantities dynamically.
- **Checkout & Billing Auto-Fill:** Automatically populates customer name, mobile number, and delivery address from the logged-in user's profile.
- **Payment Options:**
  - **Scan UPI QR:** Generates a dynamic UPI QR code (`PhonePe, GPay, Paytm, and other UPI apps accepted`).
  - **Bank Transfer:** Displays bank transfer details.
  - **Cash on Delivery (COD):** Places orders directly without requiring a UTR ID.
- **UTR Validation:** Requires entering a UTR / Transaction ID and checking the confirmation box before completing online orders (displays an error if checked while empty).
- **Unique Order Numbers:** Generates UUID-based order IDs (e.g., `ORD-20261218-A7F3C2`) instead of exposing sequential database IDs.
- **Order History & Details:** Automatically redirects to **My Orders** after checkout and includes a **View Details** panel showing Order ID, shipping info, product names, quantities, prices, and product images.
- **Modern UI:** Styled with **Tailwind CSS** and **lucide-react** icons.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Axios, Lucide React
- **Backend:** Python 3.13, Django, Django REST Framework
- **Database:** SQLite
## Project Setup 
- Backend Setup (Django)
 python -m venv venv
# On Windows (PowerShell):
.\venv\Scripts\activate

cd backend
pip install django djangorestframework django-cors-headers
python manage.py migrate
python manage.py createsuperuser   # Optional: to add products via Django Admin
python manage.py runserver
- Frontend Setup (React + Vite)
  cd frontend
npm install
npm run dev

## Project Structure

```text
my-ecommerce/
├── backend/          # Django REST API (store app, models, views, migrations)
├── frontend/         # React + Vite + Tailwind CSS application
└── .gitignore
