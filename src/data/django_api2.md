I actually think this is a **great teaching approach**.

I usually teach this progression:

1. **Static React data** (what you've just done)
2. **Plain Django JSON API** (using only `JsonResponse`)
3. **React + fetch/axios**
4. **CORS**
5. **Authentication**
6. **Django REST Framework (DRF)**

Students understand what DRF is doing much better after they've written a few APIs manually.

---

# Project Structure

I would create a separate `api.py` (or `api_views.py`) instead of mixing API views with your HTML views.

```
bank/
    views.py          # HTML pages
    api.py            # JSON APIs
    models.py
    urls.py
```

This separation is cleaner and is how many projects are organized.

---

# Step 1 Install CORS

First install django-cors-headers.

```bash
pip install django-cors-headers
```

Add it to **INSTALLED_APPS**

```python
INSTALLED_APPS = [
    ...

    "corsheaders",

]
```

Then add the middleware **at the top**.

```python
MIDDLEWARE = [

    "corsheaders.middleware.CorsMiddleware",

    "django.middleware.common.CommonMiddleware",

    ...
]
```

---

During development allow React.

```python
CORS_ALLOWED_ORIGINS = [

    "http://localhost:5173",   # Vite
    'http://localhost:3000',

]
```

or if using CRA

```python
CORS_ALLOWED_ORIGINS = [

    "http://localhost:3000",

]
```

For classroom demos you can even do

```python
CORS_ALLOW_ALL_ORIGINS = True
```

Then explain this should never be done in production.

---

# Step 2 Create api.py

Example:

```python
from django.http import JsonResponse
from .models import Customer, Transaction
```

---

# Step 3 Customer Serializer

Since we're not using DRF we manually convert models to dictionaries.

Example:

```python
def customer_to_json(customer):

    return {

        "id": customer.id,

        "account_number": customer.account_number,

        "balance": float(customer.account_balance),

        "phone_number": customer.phone_number,

        "bvn": customer.bvn,

        "gender": customer.gender,

        "first_name": customer.user.first_name,

        "last_name": customer.user.last_name,

        "email": customer.user.email,

    }
```

Notice

```
Decimal
```

becomes

```python
float(...)
```

because JsonResponse cannot serialize Decimal.

---

# Step 4 Transactions Serializer

```python
def transaction_to_json(transaction):

    return {

        "id": transaction.id,

        "sender": transaction.sender.account_number,

        "receiver": transaction.receiver.account_number if transaction.receiver else None,

        "amount": float(transaction.amount),

        "transaction_type": transaction.transaction_type,

        "status": transaction.status,

        "description": transaction.description,

        "reference": transaction.reference,

        "timestamp": transaction.timestamp.isoformat(),

    }
```

---

# Step 5 Customers API

```python
def customers(request):

    customers = Customer.objects.select_related("user")

    data = [

        customer_to_json(customer)

        for customer in customers

    ]

    return JsonResponse(data, safe=False)
```

Visit

```
http://127.0.0.1:8000/api/customers/
```

You'll get

```json
[
    {
        "id":1,
        "account_number":"5912345678",
        "balance":250000,
        "phone_number":"08034567890",
        "first_name":"John",
        "last_name":"Doe",
        "email":"john@gmail.com"
    },

    ...
]
```

---

# Step 6 Transactions API

```python
def transactions(request):

    transactions = Transaction.objects.select_related(
        "sender",
        "receiver"
    )

    data = [

        transaction_to_json(transaction)

        for transaction in transactions

    ]

    return JsonResponse(data, safe=False)
```

---

# Step 7 Single Customer

```python
def customer(request, id):

    customer = Customer.objects.select_related(
        "user"
    ).get(id=id)

    return JsonResponse(customer_to_json(customer))
```

Example

```
GET

/api/customer/2/
```

returns

```json
{
    "id":2,
    "account_number":"5934534532",
    "balance":120000
}
```

---

# Step 8 Dashboard API

This one is very useful because it returns everything React needs with **one request**.

```python
def dashboard(request, customer_id):

    customer = Customer.objects.select_related(
        "user"
    ).get(id=customer_id)

    transactions = Transaction.objects.filter(
        sender=customer
    ) | Transaction.objects.filter(
        receiver=customer
    )

    data = {

        "customer": customer_to_json(customer),

        "transactions":[

            transaction_to_json(t)

            for t in transactions.order_by("-timestamp")

        ]

    }

    return JsonResponse(data)
```

React makes **one request**

```
GET

/api/dashboard/1/
```

and gets

```json
{

    "customer": {...},

    "transactions":[...]

}
```

Exactly what your Dashboard needs.

---

# Step 9 urls.py

```python
from . import api

urlpatterns = [

    path("api/customers/", api.customers),

    path("api/customer/<int:id>/", api.customer),

    path("api/transactions/", api.transactions),

    path("api/dashboard/<int:customer_id>/", api.dashboard),

]
```

---

# Step 10 React

React can simply do

```javascript
useEffect(() => {

    fetch("http://127.0.0.1:8000/api/dashboard/1/")
        .then(res => res.json())
        .then(data => {

            console.log(data);

            setCustomer(data.customer);

            setTransactions(data.transactions);

        });

}, []);
```

No DRF required.

---

# Step 11 Later Add Login API

Once the students understand GET requests, the next lesson can be creating endpoints such as:

* `POST /api/login/`
* `POST /api/signup/`
* `POST /api/transfer/`
* `POST /api/deposit/`
* `POST /api/withdraw/`

using `request.body`, `json.loads(request.body)`, and `JsonResponse`. This lets students learn how JSON requests and responses work under the hood before introducing Django REST Framework.

## Teaching Recommendation

Since this is a fintech prototype, I would **avoid exposing raw database tables** (like `/api/customers/` and `/api/transactions/`) as the primary endpoints. Instead, design the API around the screens in your React app:

* `/api/login/`
* `/api/signup/`
* `/api/dashboard/`
* `/api/profile/`
* `/api/transactions/`
* `/api/transfer/`
* `/api/deposit/`
* `/api/withdraw/`
* `/api/validate-account/`

This mirrors how real-world APIs are often structured and makes the later transition to Django REST Framework almost seamless, since you'll mostly be changing the implementation rather than the frontend code.
